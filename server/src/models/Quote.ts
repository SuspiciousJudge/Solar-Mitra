import { Schema, model } from 'mongoose';

export interface QuoteDoc {
  quoteId: string;
  applicationId: string;
  vendorId: string;
  systemKW: number;
  panelBrand: string;
  inverterBrand: string;
  panelWarrantyYears: number;
  inverterWarrantyYears: number;
  priceINR: number;
  installationDays: number;
  validUntil: string;
  note: string;
  status: 'pending' | 'submitted' | 'accepted' | 'rejected' | 'expired';
  createdAt: Date;
  updatedAt: Date;
}

const quoteSchema = new Schema<QuoteDoc>(
  {
    quoteId: { type: String, required: true, unique: true },
    applicationId: { type: String, required: true, index: true },
    vendorId: { type: String, required: true, index: true },
    systemKW: { type: Number, required: true },
    panelBrand: { type: String, default: '' },
    inverterBrand: { type: String, default: '' },
    panelWarrantyYears: { type: Number, default: 10 },
    inverterWarrantyYears: { type: Number, default: 5 },
    priceINR: { type: Number, default: 0 },
    installationDays: { type: Number, default: 7 },
    validUntil: { type: String, default: '' },
    note: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'submitted', 'accepted', 'rejected', 'expired'], default: 'pending' },
  },
  { timestamps: true },
);

export const QuoteModel = model<QuoteDoc>('Quote', quoteSchema);
