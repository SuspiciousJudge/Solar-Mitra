import mongoose, { type Document, Schema } from 'mongoose';

export interface GroupMember {
  applicationId: string;
  joinedAt: Date;
}

export interface IGroup extends Document {
  code: string;
  name: string;
  pinCode: string;
  targetSize: number;
  members: GroupMember[];
  createdAt: Date;
  createdBy: string;
}

const GroupSchema = new Schema<IGroup>(
  {
    code: { type: String, required: true, unique: true, index: true, length: 6 },
    name: { type: String, required: true },
    pinCode: { type: String, required: true },
    targetSize: { type: Number, required: true, min: 5, max: 20 },
    members: [
      {
        applicationId: { type: String, required: true },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const GroupModel = mongoose.models.Group ?? mongoose.model<IGroup>('Group', GroupSchema);
