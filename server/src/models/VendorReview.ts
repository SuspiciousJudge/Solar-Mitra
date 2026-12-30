import { Schema, model } from 'mongoose';

export interface VendorReviewDoc {
  reviewId: string;
  vendorId: string;
  applicationId: string;
  phone: string;
  rating: number;
  qualityRating: number;
  timelinessRating: number;
  communicationRating: number;
  comment: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const vendorReviewSchema = new Schema<VendorReviewDoc>(
  {
    reviewId: { type: String, required: true, unique: true },
    vendorId: { type: String, required: true, index: true },
    applicationId: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    qualityRating: { type: Number, required: true, min: 1, max: 5 },
    timelinessRating: { type: Number, required: true, min: 1, max: 5 },
    communicationRating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 500 },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const VendorReviewModel = model<VendorReviewDoc>('VendorReview', vendorReviewSchema);
