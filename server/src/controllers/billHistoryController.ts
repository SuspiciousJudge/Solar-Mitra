import type { Request, Response } from 'express';
import { BillHistoryModel } from '../models/BillHistory';
import { generateBillEntryId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function addBillEntry(req: Request, res: Response) {
  const { phone, applicationId, state, discom, month, year, units, amountINR, source } = req.body;
  if (!phone || !state || !month || !year || units === undefined || amountINR === undefined) {
    return sendError(res, 'Missing required fields', 400);
  }

  const existing = await BillHistoryModel.findOne({ phone, year, month });
  if (existing) {
    existing.units = units;
    existing.amountINR = amountINR;
    existing.source = source ?? 'manual';
    await existing.save();
    return sendSuccess(res, existing);
  }

  const entry = await BillHistoryModel.create({
    entryId: generateBillEntryId(),
    phone,
    applicationId,
    state,
    discom,
    month,
    year,
    units,
    amountINR,
    source: source ?? 'manual',
  });

  return sendSuccess(res, entry, 201);
}

export async function getBillHistory(req: Request, res: Response) {
  const { phone } = req.params;
  const entries = await BillHistoryModel.find({ phone }).sort({ year: 1, month: 1 }).lean();
  return sendSuccess(res, entries);
}

export async function getBillAnalysis(req: Request, res: Response) {
  const { phone } = req.params;
  const entries = await BillHistoryModel.find({ phone }).sort({ year: 1, month: 1 }).lean();

  if (entries.length < 2) {
    return sendSuccess(res, { entries, analysis: null, message: 'Need at least 2 months of data for analysis' });
  }

  const totalUnits = entries.reduce((s, e) => s + e.units, 0);
  const totalAmount = entries.reduce((s, e) => s + e.amountINR, 0);
  const avgUnits = Math.round(totalUnits / entries.length);
  const avgAmount = Math.round(totalAmount / entries.length);
  const maxEntry = entries.reduce((max, e) => (e.units > max.units ? e : max), entries[0]);
  const minEntry = entries.reduce((min, e) => (e.units < min.units ? e : min), entries[0]);

  const monthlyChanges = entries.slice(1).map((e, i) => ({
    month: `${e.month} ${e.year}`,
    changeUnits: e.units - entries[i].units,
    changeAmount: e.amountINR - entries[i].amountINR,
    changePercent: entries[i].amountINR > 0 ? Math.round(((e.amountINR - entries[i].amountINR) / entries[i].amountINR) * 100) : 0,
  }));

  const yearOverYear = entries.length >= 12
    ? Math.round(((entries[entries.length - 1].amountINR - entries[0].amountINR) / entries[0].amountINR) * 100)
    : null;

  const avgRate = totalUnits > 0 ? Math.round((totalAmount / totalUnits) * 100) / 100 : 0;

  const summerMonths = ['Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const winterMonths = ['Nov', 'Dec', 'Jan', 'Feb'];
  const summerAvg = entries.filter((e) => summerMonths.includes(e.month)).reduce((s, e) => s + e.units, 0) / (entries.filter((e) => summerMonths.includes(e.month)).length || 1);
  const winterAvg = entries.filter((e) => winterMonths.includes(e.month)).reduce((s, e) => s + e.units, 0) / (entries.filter((e) => winterMonths.includes(e.month)).length || 1);

  return sendSuccess(res, {
    entries,
    analysis: {
      totalMonths: entries.length,
      avgUnits,
      avgAmount,
      avgRate,
      peakMonth: { month: `${maxEntry.month} ${maxEntry.year}`, units: maxEntry.units, amount: maxEntry.amountINR },
      lowMonth: { month: `${minEntry.month} ${minEntry.year}`, units: minEntry.units, amount: minEntry.amountINR },
      summerAvgUnits: Math.round(summerAvg),
      winterAvgUnits: Math.round(winterAvg),
      seasonalVariation: Math.round(summerAvg - winterAvg),
      yearOverYearChangePercent: yearOverYear,
      monthlyChanges,
      bestInstallMonth: maxEntry.month,
    },
  });
}
