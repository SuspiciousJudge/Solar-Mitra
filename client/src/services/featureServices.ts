import { api, unwrap } from './api';

// ── Quotes ───────────────────────────────────────────────────────────────────

export interface QuoteView {
  quoteId: string;
  vendorId: string;
  vendorName: string;
  vendorRating: number;
  vendorInstallations: number;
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
}

export const requestQuotes = (applicationId: string, systemKW: number, state: string) =>
  unwrap<{ quotesRequested: number; quotes: QuoteView[] }>(api.post('/quotes/request', { applicationId, systemKW, state }));

export const listQuotes = (applicationId: string) =>
  unwrap<QuoteView[]>(api.get(`/quotes/application/${applicationId}`));

export const acceptQuote = (quoteId: string) =>
  unwrap<QuoteView>(api.post(`/quotes/${quoteId}/accept`));

// ── Document Vault ───────────────────────────────────────────────────────────

export type DocCategory = 'bill' | 'subsidy' | 'discom_approval' | 'net_metering' | 'vendor_invoice' | 'warranty' | 'panel_spec' | 'inverter_spec' | 'commissioning' | 'insurance' | 'other';

export interface VaultDocument {
  docId: string;
  applicationId: string;
  category: DocCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  expiresAt?: string;
  note: string;
  isExpired: boolean;
  isExpiringSoon: boolean;
  createdAt: string;
}

export const addVaultDocument = (data: { applicationId: string; phone: string; category: DocCategory; fileName: string; mimeType?: string; sizeBytes?: number; expiresAt?: string; note?: string }) =>
  unwrap<VaultDocument>(api.post('/vault/documents', data));

export const listVaultDocuments = (applicationId: string) =>
  unwrap<VaultDocument[]>(api.get(`/vault/${applicationId}`));

export const deleteVaultDocument = (docId: string) =>
  unwrap<{ deleted: boolean }>(api.delete(`/vault/documents/${docId}`));

// ── Referrals ────────────────────────────────────────────────────────────────

export interface ReferralStats {
  activeCode: string | null;
  totalReferred: number;
  totalCredits: number;
  referrals: Array<{ code: string; status: string; refereeName?: string; rewardCredits: number; usedAt?: string }>;
}

export interface ReferralLookup {
  code: string;
  referrerName: string;
  status: string;
  referrerSavings: number;
  referrerSystemKW: number;
}

export const createReferral = (phone: string, applicationId: string, name: string) =>
  unwrap<{ code: string }>(api.post('/referrals', { phone, applicationId, name }));

export const useReferral = (code: string, phone: string, applicationId: string, name?: string) =>
  unwrap<unknown>(api.post('/referrals/use', { code, phone, applicationId, name }));

export const getReferralStats = (phone: string) =>
  unwrap<ReferralStats>(api.get(`/referrals/stats/${phone}`));

export const lookupReferral = (code: string) =>
  unwrap<ReferralLookup>(api.get(`/referrals/lookup/${code}`));

// ── Maintenance ──────────────────────────────────────────────────────────────

export interface MaintenanceTask {
  taskId: string;
  applicationId: string;
  type: string;
  title: string;
  description: string;
  dueDate: string;
  completedAt?: string;
  recurrenceDays: number;
  status: 'upcoming' | 'due' | 'overdue' | 'completed' | 'skipped';
}

export const generateMaintenanceSchedule = (applicationId: string) =>
  unwrap<MaintenanceTask[]>(api.post('/maintenance/generate', { applicationId }));

export const listMaintenanceTasks = (applicationId: string) =>
  unwrap<MaintenanceTask[]>(api.get(`/maintenance/${applicationId}`));

export const completeMaintenanceTask = (taskId: string) =>
  unwrap<MaintenanceTask>(api.post(`/maintenance/${taskId}/complete`));

export const skipMaintenanceTask = (taskId: string) =>
  unwrap<MaintenanceTask>(api.post(`/maintenance/${taskId}/skip`));

// ── Vendor Reviews ───────────────────────────────────────────────────────────

export interface VendorReview {
  reviewId: string;
  vendorId: string;
  rating: number;
  qualityRating: number;
  timelinessRating: number;
  communicationRating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface TrustScore {
  vendorId: string;
  vendorName: string;
  trustScore: number;
  totalReviews: number;
  avgRating: number;
  avgQuality: number;
  avgTimeliness: number;
  avgCommunication: number;
  verifiedReviews: number;
}

export const submitReview = (data: { applicationId: string; phone: string; vendorId: string; rating: number; qualityRating: number; timelinessRating: number; communicationRating: number; comment?: string }) =>
  unwrap<VendorReview>(api.post('/reviews', data));

export const getVendorReviews = (vendorId: string) =>
  unwrap<VendorReview[]>(api.get(`/reviews/vendor/${vendorId}`));

export const getVendorTrustScore = (vendorId: string) =>
  unwrap<TrustScore>(api.get(`/reviews/vendor/${vendorId}/trust`));

// ── Bill History ─────────────────────────────────────────────────────────────

export interface BillEntry {
  entryId: string;
  phone: string;
  month: string;
  year: number;
  units: number;
  amountINR: number;
  source: string;
}

export interface BillAnalysis {
  entries: BillEntry[];
  analysis: {
    totalMonths: number;
    avgUnits: number;
    avgAmount: number;
    avgRate: number;
    peakMonth: { month: string; units: number; amount: number };
    lowMonth: { month: string; units: number; amount: number };
    summerAvgUnits: number;
    winterAvgUnits: number;
    seasonalVariation: number;
    yearOverYearChangePercent: number | null;
    monthlyChanges: Array<{ month: string; changeUnits: number; changeAmount: number; changePercent: number }>;
    bestInstallMonth: string;
  } | null;
  message?: string;
}

export const addBillEntry = (data: { phone: string; applicationId?: string; state: string; discom?: string; month: string; year: number; units: number; amountINR: number; source?: string }) =>
  unwrap<BillEntry>(api.post('/bills', data));

export const getBillAnalysis = (phone: string) =>
  unwrap<BillAnalysis>(api.get(`/bills/${phone}/analysis`));

// ── Community Wall ───────────────────────────────────────────────────────────

export interface CommunityPost {
  postId: string;
  state: string;
  city: string;
  pinCode: string;
  systemKW: number;
  monthlySavingsINR: number;
  monthsSinceInstall: number;
  co2OffsetKg: number;
  createdAt: string;
}

export interface CommunityWall {
  totalInstallations: number;
  totalKW: number;
  avgMonthlySavingsINR: number;
  totalCO2OffsetKg: number;
  posts: CommunityPost[];
}

export interface NearbyStats {
  pinCode: string;
  installationsNearby: number;
  avgSystemKW: number;
  avgMonthlySavingsINR: number;
  totalCO2OffsetKg: number;
}

export const publishInstallation = (applicationId: string) =>
  unwrap<CommunityPost>(api.post('/community/publish', { applicationId }));

export const getCommunityWall = (params?: { state?: string; pinCode?: string; limit?: number }) =>
  unwrap<CommunityWall>(api.get('/community/wall', { params }));

export const getNearbyStats = (pinCode: string) =>
  unwrap<NearbyStats>(api.get(`/community/nearby/${pinCode}`));

// ── EV Calculator ────────────────────────────────────────────────────────────

export interface EVResult {
  evType: string;
  dailyEvKwh: number;
  monthlyEvKwh: number;
  currentSystemKW: number;
  currentGenerationKwh: number;
  surplusKwh: number;
  additionalKWNeeded: number;
  additionalCostINR: number;
  totalSystemKW: number;
  monthlyFuelSavingsINR: number;
  petrolEquivalentLitres: number;
  petrolCostINR: number;
  annualFuelSavingsINR: number;
  breakEvenMonths: number;
}

export const calculateEV = (data: { systemKW: number; monthlyUnits?: number; monthlyGeneration?: number; evType: string }) =>
  unwrap<EVResult>(api.post('/calculator/ev', data));

// ── Usage Optimizer ──────────────────────────────────────────────────────────

export interface UsageTip {
  priority: number;
  title: string;
  description: string;
  savingsINR: number;
}

export interface OptimizerResult {
  systemKW: number;
  monthlyUnits: number;
  monthlyGeneration: number;
  selfConsumptionRatio: number;
  tips: UsageTip[];
  totalPotentialSavingsINR: number;
}

export const getUsageTips = (systemKW: number, monthlyUnits: number, state?: string) =>
  unwrap<OptimizerResult>(api.get('/optimizer/tips', { params: { systemKW, monthlyUnits, state } }));

// ── Scheme Aggregator ────────────────────────────────────────────────────────

export interface SchemeInfo {
  id: string;
  name: string;
  level: 'central' | 'state';
  state?: string;
  category: string;
  eligibility: string[];
  benefit: string;
  url?: string;
  lastVerified: string;
  applicable?: boolean;
}

export const listAllSchemes = (params?: { state?: string; category?: string }) =>
  unwrap<{ total: number; schemes: SchemeInfo[] }>(api.get('/schemes/all', { params }));

export const checkEligibility = (data: { state: string; connectionType?: string; monthlyUnits?: number }) =>
  unwrap<{ eligibleSchemes: number; schemes: SchemeInfo[] }>(api.post('/schemes/eligibility', data));

// ── Society Dashboard ────────────────────────────────────────────────────────

export interface SocietyDashboard {
  groupCode: string;
  groupName: string;
  totalMembers: number;
  installedCount: number;
  totalKW: number;
  totalMonthlySavingsINR: number;
  perFlatSavingsINR: number;
  totalCO2OffsetTonnes: number;
  equivalentTrees: number;
  members: Array<{ applicationId: string; name: string; systemKW: number; status: string; monthlySavings: number }>;
}

export const getSocietyDashboard = (code: string) =>
  unwrap<SocietyDashboard>(api.get(`/society/${code}/dashboard`));

// ── Annual Report ────────────────────────────────────────────────────────────

export interface AnnualReport {
  applicationId: string;
  applicantName: string;
  systemKW: number;
  installDate: string;
  monthsSinceInstall: number;
  reportYear: number;
  totalGenerationKwh: number;
  totalSavingsINR: number;
  co2OffsetKg: number;
  equivalentTrees: number;
  netCostINR: number;
  breakEvenMonths: number;
  breakEvenProgress: number;
  monthlyBreakdown: Array<{ month: string; generationKwh: number; savingsINR: number; co2OffsetKg: number }>;
  projectedAnnualSavingsINR: number;
  projectedAnnualGenerationKwh: number;
}

export const getAnnualReport = (applicationId: string) =>
  unwrap<AnnualReport>(api.get(`/report/${applicationId}/annual`));
