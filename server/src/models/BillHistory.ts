import { Schema, model } from 'mongoose';

export interface BillHistoryDoc {
  entryId: string;
  phone: string;
  applicationId?: string;
  state: string;
  discom?: string;
  month: string;
  year: number;
  units: number;
  amountINR: number;
  source: 'ocr' | 'manual';
  createdAt: Date;
}

const billHistorySchema = new Schema<BillHistoryDoc>(
  {
    entryId: { type: String, required: true, unique: true },
    phone: { type: String, required: true, index: true },
    applicationId: { type: String, index: true },
    state: { type: String, required: true },
    discom: { type: String },
    month: { type: String, required: true },
    year: { type: Number, required: true },
    units: { type: Number, required: true },
    amountINR: { type: Number, required: true },
    source: { type: String, enum: ['ocr', 'manual'], default: 'manual' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

billHistorySchema.index({ phone: 1, year: 1, month: 1 }, { unique: true });

export const BillHistoryModel = model<BillHistoryDoc>('BillHistory', billHistorySchema);
