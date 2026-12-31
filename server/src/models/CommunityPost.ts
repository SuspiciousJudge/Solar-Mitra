import { Schema, model } from 'mongoose';

export interface CommunityPostDoc {
  postId: string;
  applicationId: string;
  state: string;
  city: string;
  pinCode: string;
  systemKW: number;
  monthlySavingsINR: number;
  monthsSinceInstall: number;
  co2OffsetKg: number;
  verified: boolean;
  createdAt: Date;
}

const communityPostSchema = new Schema<CommunityPostDoc>(
  {
    postId: { type: String, required: true, unique: true },
    applicationId: { type: String, required: true, unique: true },
    state: { type: String, required: true, index: true },
    city: { type: String, required: true },
    pinCode: { type: String, required: true, index: true },
    systemKW: { type: Number, required: true },
    monthlySavingsINR: { type: Number, required: true },
    monthsSinceInstall: { type: Number, required: true },
    co2OffsetKg: { type: Number, required: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const CommunityPostModel = model<CommunityPostDoc>('CommunityPost', communityPostSchema);
