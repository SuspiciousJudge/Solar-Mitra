import { Schema, model } from 'mongoose';

export interface ReferralDoc {
  code: string;
  referrerPhone: string;
  referrerApplicationId: string;
  referrerName: string;
  refereePhone?: string;
  refereeApplicationId?: string;
  refereeName?: string;
  status: 'active' | 'used' | 'rewarded';
  rewardCredits: number;
  usedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const referralSchema = new Schema<ReferralDoc>(
  {
    code: { type: String, required: true, unique: true },
    referrerPhone: { type: String, required: true, index: true },
    referrerApplicationId: { type: String, required: true },
    referrerName: { type: String, required: true },
    refereePhone: { type: String },
    refereeApplicationId: { type: String },
    refereeName: { type: String },
    status: { type: String, enum: ['active', 'used', 'rewarded'], default: 'active' },
    rewardCredits: { type: Number, default: 0 },
    usedAt: { type: Date },
  },
  { timestamps: true },
);

export const ReferralModel = model<ReferralDoc>('Referral', referralSchema);
