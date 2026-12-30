import type { Request, Response } from 'express';
import { ReferralModel } from '../models/Referral';
import { ApplicationModel } from '../models/Application';
import { generateReferralCode } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function createReferral(req: Request, res: Response) {
  const { phone, applicationId, name } = req.body;
  if (!phone || !applicationId || !name) return sendError(res, 'phone, applicationId, and name are required', 400);

  const existing = await ReferralModel.findOne({ referrerPhone: phone, referrerApplicationId: applicationId });
  if (existing) return sendSuccess(res, existing);

  let code = generateReferralCode();
  while (await ReferralModel.findOne({ code })) code = generateReferralCode();

  const referral = await ReferralModel.create({
    code,
    referrerPhone: phone,
    referrerApplicationId: applicationId,
    referrerName: name,
  });

  return sendSuccess(res, referral, 201);
}

export async function useReferral(req: Request, res: Response) {
  const { code, phone, applicationId, name } = req.body;
  if (!code || !phone || !applicationId) return sendError(res, 'code, phone, and applicationId are required', 400);

  const referral = await ReferralModel.findOne({ code, status: 'active' });
  if (!referral) return sendError(res, 'Invalid or already used referral code', 404);
  if (referral.referrerPhone === phone) return sendError(res, 'Cannot use your own referral code', 400);

  referral.refereePhone = phone;
  referral.refereeApplicationId = applicationId;
  referral.refereeName = name ?? '';
  referral.status = 'used';
  referral.usedAt = new Date();
  await referral.save();

  return sendSuccess(res, referral);
}

export async function getReferralStats(req: Request, res: Response) {
  const { phone } = req.params;
  const referrals = await ReferralModel.find({ referrerPhone: phone }).lean();
  const totalReferred = referrals.filter((r) => r.status !== 'active').length;
  const totalCredits = referrals.reduce((sum, r) => sum + r.rewardCredits, 0);
  const activeCode = referrals.find((r) => r.status === 'active')?.code;

  return sendSuccess(res, {
    activeCode,
    totalReferred,
    totalCredits,
    referrals: referrals.map((r) => ({
      code: r.code,
      status: r.status,
      refereeName: r.refereeName,
      rewardCredits: r.rewardCredits,
      usedAt: r.usedAt,
    })),
  });
}

export async function lookupReferral(req: Request, res: Response) {
  const { code } = req.params;
  const referral = await ReferralModel.findOne({ code }).lean();
  if (!referral) return sendError(res, 'Referral code not found', 404);

  const app = await ApplicationModel.findOne({ applicationId: referral.referrerApplicationId }).lean();
  return sendSuccess(res, {
    code: referral.code,
    referrerName: referral.referrerName.split(' ')[0],
    status: referral.status,
    referrerSavings: app?.estimatedMonthlySavings ?? 0,
    referrerSystemKW: app?.systemKW ?? 0,
  });
}
