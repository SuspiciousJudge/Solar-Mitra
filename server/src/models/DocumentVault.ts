import { Schema, model } from 'mongoose';

export interface DocumentVaultDoc {
  docId: string;
  applicationId: string;
  phone: string;
  category: 'bill' | 'subsidy' | 'discom_approval' | 'net_metering' | 'vendor_invoice' | 'warranty' | 'panel_spec' | 'inverter_spec' | 'commissioning' | 'insurance' | 'other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  expiresAt?: string;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const documentVaultSchema = new Schema<DocumentVaultDoc>(
  {
    docId: { type: String, required: true, unique: true },
    applicationId: { type: String, required: true, index: true },
    phone: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['bill', 'subsidy', 'discom_approval', 'net_metering', 'vendor_invoice', 'warranty', 'panel_spec', 'inverter_spec', 'commissioning', 'insurance', 'other'],
      required: true,
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, default: 'application/octet-stream' },
    sizeBytes: { type: Number, default: 0 },
    expiresAt: { type: String },
    note: { type: String, default: '' },
  },
  { timestamps: true },
);

export const DocumentVaultModel = model<DocumentVaultDoc>('DocumentVault', documentVaultSchema);
