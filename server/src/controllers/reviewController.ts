import type { Request, Response } from 'express';
import { VendorReviewModel } from '../models/VendorReview';
import { VendorModel } from '../models/Vendor';
import { ApplicationModel } from '../models/Application';
import { generateReviewId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function submitReview(req: Request, res: Response) {
  const { applicationId, phone, vendorId, rating, qualityRating, timelinessRating, communicationRating, comment } = req.body;
  if (!applicationId || !phone || !vendorId || !rating) return sendError(res, 'Missing required fields', 400);

  const existing = await VendorReviewModel.findOne({ applicationId });
  if (existing) return sendError(res, 'Review already submitted for this application', 409);

  const app = await ApplicationModel.findOne({ applicationId }).lean();
  const verified = app?.status === 'Installed' || app?.status === 'Net Meter Commissioned' || app?.status === 'Completed';

  const review = await VendorReviewModel.create({
    reviewId: generateReviewId(),
    applicationId,
    phone,
    vendorId,
    rating: Math.min(5, Math.max(1, rating)),
    qualityRating: Math.min(5, Math.max(1, qualityRating ?? rating)),
    timelinessRating: Math.min(5, Math.max(1, timelinessRating ?? rating)),
    communicationRating: Math.min(5, Math.max(1, communicationRating ?? rating)),
    comment: comment ?? '',
    verified,
  });

  return sendSuccess(res, review, 201);
}

export async function getVendorReviews(req: Request, res: Response) {
  const { vendorId } = req.params;
  const reviews = await VendorReviewModel.find({ vendorId }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, reviews);
}

export async function getVendorTrustScore(req: Request, res: Response) {
  const { vendorId } = req.params;
  const reviews = await VendorReviewModel.find({ vendorId }).lean();
  const vendor = await VendorModel.findOne({ code: vendorId }).lean();

  if (reviews.length === 0) {
    return sendSuccess(res, {
      vendorId,
      vendorName: vendor?.name ?? '',
      trustScore: vendor?.rating ?? 0,
      totalReviews: 0,
      avgRating: 0,
      avgQuality: 0,
      avgTimeliness: 0,
      avgCommunication: 0,
      verifiedReviews: 0,
    });
  }

  const avg = (field: keyof typeof reviews[0]) =>
    reviews.reduce((sum, r) => sum + (r[field] as number), 0) / reviews.length;

  const avgRating = avg('rating');
  const avgQuality = avg('qualityRating');
  const avgTimeliness = avg('timelinessRating');
  const avgCommunication = avg('communicationRating');
  const verifiedReviews = reviews.filter((r) => r.verified).length;

  const installationBonus = Math.min(0.5, (vendor?.installations ?? 0) / 200);
  const verifiedBonus = reviews.length > 0 ? (verifiedReviews / reviews.length) * 0.3 : 0;
  const trustScore = Math.min(5, avgRating * 0.7 + installationBonus + verifiedBonus + (vendor?.yearsInBusiness ?? 0) * 0.02);

  return sendSuccess(res, {
    vendorId,
    vendorName: vendor?.name ?? '',
    trustScore: Math.round(trustScore * 10) / 10,
    totalReviews: reviews.length,
    avgRating: Math.round(avgRating * 10) / 10,
    avgQuality: Math.round(avgQuality * 10) / 10,
    avgTimeliness: Math.round(avgTimeliness * 10) / 10,
    avgCommunication: Math.round(avgCommunication * 10) / 10,
    verifiedReviews,
  });
}
