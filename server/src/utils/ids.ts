import crypto from 'crypto';

export function generateApplicationId(existingIds: Set<string>, year = new Date().getFullYear()): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `SM-${year}-${crypto.randomInt(2000, 10000)}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `SM-${year}-${Date.now().toString().slice(-6)}`;
}

export function generateAuditId(): string {
  return `AUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateTransactionId(): string {
  return `TX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateProviderApplicationId(existingIds: Set<string>, year = new Date().getFullYear()): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `PRV-${year}-${crypto.randomInt(2000, 10000)}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `PRV-${year}-${Date.now().toString().slice(-6)}`;
}

export function generateDocumentId(): string {
  return `DOC-${crypto.randomBytes(5).toString('hex')}`;
}

export function generateUserId(prefix = 'U-PRV'): string {
  return `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function generateQuoteId(): string {
  return `QT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateVaultDocId(): string {
  return `VD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) code += chars[bytes[i] % chars.length];
  return code;
}

export function generateMaintenanceTaskId(): string {
  return `MT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateReviewId(): string {
  return `RV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateBillEntryId(): string {
  return `BL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateCommunityPostId(): string {
  return `CP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
