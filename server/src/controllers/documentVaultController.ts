import type { Request, Response } from 'express';
import { DocumentVaultModel } from '../models/DocumentVault';
import { generateVaultDocId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

export async function addDocument(req: Request, res: Response) {
  const { applicationId, phone, category, fileName, mimeType, sizeBytes, expiresAt, note } = req.body;
  if (!applicationId || !phone || !category || !fileName) return sendError(res, 'Missing required fields', 400);

  const doc = await DocumentVaultModel.create({
    docId: generateVaultDocId(),
    applicationId,
    phone,
    category,
    fileName,
    mimeType: mimeType ?? 'application/octet-stream',
    sizeBytes: sizeBytes ?? 0,
    expiresAt,
    note: note ?? '',
  });

  return sendSuccess(res, doc, 201);
}

export async function listDocuments(req: Request, res: Response) {
  const { applicationId } = req.params;
  const docs = await DocumentVaultModel.find({ applicationId }).sort({ category: 1, createdAt: -1 }).lean();

  const now = new Date();
  const enriched = docs.map((d) => ({
    ...d,
    isExpired: d.expiresAt ? new Date(d.expiresAt) < now : false,
    isExpiringSoon: d.expiresAt ? new Date(d.expiresAt) < new Date(now.getTime() + 30 * 86400000) && new Date(d.expiresAt) >= now : false,
  }));

  return sendSuccess(res, enriched);
}

export async function deleteDocument(req: Request, res: Response) {
  const { docId } = req.params;
  const result = await DocumentVaultModel.deleteOne({ docId });
  if (result.deletedCount === 0) return sendError(res, 'Document not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function getExpiringDocuments(req: Request, res: Response) {
  const { applicationId } = req.params;
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 86400000).toISOString();
  const docs = await DocumentVaultModel.find({
    applicationId,
    expiresAt: { $exists: true, $ne: '', $lte: thirtyDaysFromNow },
  }).lean();
  return sendSuccess(res, docs);
}
