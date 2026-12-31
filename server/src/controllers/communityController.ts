import type { Request, Response } from 'express';
import { CommunityPostModel } from '../models/CommunityPost';
import { ApplicationModel } from '../models/Application';
import { generateCommunityPostId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function publishInstallation(req: Request, res: Response) {
  const { applicationId } = req.body;
  if (!applicationId) return sendError(res, 'applicationId is required', 400);

  const existing = await CommunityPostModel.findOne({ applicationId });
  if (existing) return sendSuccess(res, existing);

  const app = await ApplicationModel.findOne({ applicationId }).lean();
  if (!app) return sendError(res, 'Application not found', 404);

  const city = app.journey?.property?.city ?? app.location.split(',')[0].trim();
  const pinCode = app.journey?.property?.pinCode ?? '';
  const installDate = app.timeline.find((e) => e.status === 'Installed')?.at ?? app.updatedAt.toISOString();
  const monthsSince = Math.max(1, Math.round((Date.now() - new Date(installDate).getTime()) / (30 * 86400000)));
  const co2Kg = Math.round(app.systemKW * 1200 * 0.82 * (monthsSince / 12));

  const post = await CommunityPostModel.create({
    postId: generateCommunityPostId(),
    applicationId,
    state: app.state,
    city,
    pinCode,
    systemKW: app.systemKW,
    monthlySavingsINR: app.estimatedMonthlySavings || Math.round(app.systemKW * 120 * 7),
    monthsSinceInstall: monthsSince,
    co2OffsetKg: co2Kg,
    verified: true,
  });

  return sendSuccess(res, post, 201);
}

export async function getCommunityWall(req: Request, res: Response) {
  const { state, pinCode, limit } = req.query;
  const filter: Record<string, unknown> = { verified: true };
  if (state) filter.state = state;
  if (pinCode) filter.pinCode = pinCode;

  const posts = await CommunityPostModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 100))
    .lean();

  const totalInstallations = await CommunityPostModel.countDocuments(filter);
  const totalKW = posts.reduce((s, p) => s + p.systemKW, 0);
  const avgSavings = posts.length > 0 ? Math.round(posts.reduce((s, p) => s + p.monthlySavingsINR, 0) / posts.length) : 0;
  const totalCO2 = posts.reduce((s, p) => s + p.co2OffsetKg, 0);

  return sendSuccess(res, {
    totalInstallations,
    totalKW,
    avgMonthlySavingsINR: avgSavings,
    totalCO2OffsetKg: totalCO2,
    posts,
  });
}

export async function getNearbyStats(req: Request, res: Response) {
  const { pinCode } = req.params;
  const posts = await CommunityPostModel.find({ pinCode, verified: true }).lean();

  return sendSuccess(res, {
    pinCode,
    installationsNearby: posts.length,
    avgSystemKW: posts.length > 0 ? Math.round(posts.reduce((s, p) => s + p.systemKW, 0) / posts.length * 10) / 10 : 0,
    avgMonthlySavingsINR: posts.length > 0 ? Math.round(posts.reduce((s, p) => s + p.monthlySavingsINR, 0) / posts.length) : 0,
    totalCO2OffsetKg: posts.reduce((s, p) => s + p.co2OffsetKg, 0),
  });
}
