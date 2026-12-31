import { Schema, model } from 'mongoose';

export interface MaintenanceTaskDoc {
  taskId: string;
  applicationId: string;
  phone: string;
  type: 'cleaning' | 'inspection' | 'inverter_check' | 'warranty_expiry' | 'insurance_renewal' | 'tilt_adjustment';
  title: string;
  description: string;
  dueDate: string;
  completedAt?: string;
  recurrenceDays: number;
  status: 'upcoming' | 'due' | 'overdue' | 'completed' | 'skipped';
  createdAt: Date;
  updatedAt: Date;
}

const maintenanceTaskSchema = new Schema<MaintenanceTaskDoc>(
  {
    taskId: { type: String, required: true, unique: true },
    applicationId: { type: String, required: true, index: true },
    phone: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['cleaning', 'inspection', 'inverter_check', 'warranty_expiry', 'insurance_renewal', 'tilt_adjustment'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    dueDate: { type: String, required: true },
    completedAt: { type: String },
    recurrenceDays: { type: Number, default: 0 },
    status: { type: String, enum: ['upcoming', 'due', 'overdue', 'completed', 'skipped'], default: 'upcoming' },
  },
  { timestamps: true },
);

export const MaintenanceTaskModel = model<MaintenanceTaskDoc>('MaintenanceTask', maintenanceTaskSchema);
