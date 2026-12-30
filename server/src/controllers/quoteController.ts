import type { Request, Response } from 'express';
import { QuoteModel } from '../models/Quote';
import { VendorModel } from '../models/Vendor';
import { ApplicationModel } from '../models/Application';
import { generateQuoteId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function requestQuotes(req: Request, res: Response) {
  const { applicationId, systemKW, state } = req.body;
  if (!applicationId || !systemKW) return sendError(res, 'applicationId and systemKW are required', 400);

  const vendors = await VendorModel.find({ active: true, ...(state ? { $or: [{ state }, { serviceStates: state }] } : {}) })
    .sort({ rating: -1 })
    .limit(5)
    .lean();

  const quotes = await Promise.all(
    vendors.map((v) =>
      QuoteModel.create({
        quoteId: generateQuoteId(),
        applicationId,
        vendorId: v.code,
        systemKW,
        status: 'pending',
      }),
    ),
  );

  return sendSuccess(res, {
    applicationId,
    quotesRequested: quotes.length,
    quotes: quotes.map((q) => ({
      quoteId: q.quoteId,
      vendorId: q.vendorId,
      vendorName: vendors.find((v) => v.code === q.vendorId)?.name ?? '',
      status: q.status,
    })),
  });
}

export async function submitQuote(req: Request, res: Response) {
  const { quoteId } = req.params;
  const { priceINR, panelBrand, inverterBrand, panelWarrantyYears, inverterWarrantyYears, installationDays, validUntil, note } = req.body;

  const quote = await QuoteModel.findOneAndUpdate(
    { quoteId, status: 'pending' },
    {
      $set: {
        priceINR: priceINR ?? 0,
        panelBrand: panelBrand ?? '',
        inverterBrand: inverterBrand ?? '',
        panelWarrantyYears: panelWarrantyYears ?? 10,
        inverterWarrantyYears: inverterWarrantyYears ?? 5,
        installationDays: installationDays ?? 7,
        validUntil: validUntil ?? '',
        note: note ?? '',
        status: 'submitted',
      },
    },
    { new: true },
  );

  if (!quote) return sendError(res, 'Quote not found or already submitted', 404);
  return sendSuccess(res, quote);
}

export async function listQuotes(req: Request, res: Response) {
  const { applicationId } = req.params;
  const quotes = await QuoteModel.find({ applicationId }).sort({ priceINR: 1 }).lean();
  const vendorIds = [...new Set(quotes.map((q) => q.vendorId))];
  const vendors = await VendorModel.find({ code: { $in: vendorIds } }).lean();
  const vendorMap = new Map(vendors.map((v) => [v.code, v]));

  return sendSuccess(
    res,
    quotes.map((q) => {
      const v = vendorMap.get(q.vendorId);
      return {
        ...q,
        vendorName: v?.name ?? '',
        vendorRating: v?.rating ?? 0,
        vendorInstallations: v?.installations ?? 0,
      };
    }),
  );
}

export async function acceptQuote(req: Request, res: Response) {
  const { quoteId } = req.params;
  const quote = await QuoteModel.findOne({ quoteId });
  if (!quote) return sendError(res, 'Quote not found', 404);

  await QuoteModel.updateMany(
    { applicationId: quote.applicationId, quoteId: { $ne: quoteId } },
    { $set: { status: 'rejected' } },
  );
  quote.status = 'accepted';
  await quote.save();

  await ApplicationModel.updateOne(
    { applicationId: quote.applicationId },
    { $set: { vendorId: quote.vendorId, marketCost: quote.priceINR } },
  );

  return sendSuccess(res, quote);
}
