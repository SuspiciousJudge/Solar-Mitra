import type { Request, Response } from 'express';
import { ApplicationModel } from '../models/Application';
import { GroupModel } from '../models/Group';
import { sendSuccess, sendError } from '../utils/apiResponse';

// ── EV Charging Calculator ───────────────────────────────────────────────────

const EV_DAILY_KWH: Record<string, number> = {
  'Two-Wheeler': 2,
  'Hatchback': 8,
  'Sedan': 10,
  'SUV': 14,
};

export async function calculateEV(req: Request, res: Response) {
  const { systemKW, monthlyUnits: inputUnits, monthlyGeneration, evType } = req.body;
  if (!systemKW || !evType) return sendError(res, 'systemKW and evType required', 400);

  const dailyEvKwh = EV_DAILY_KWH[evType] ?? 8;
  const monthlyEvKwh = dailyEvKwh * 30;
  const currentGeneration = monthlyGeneration ?? systemKW * 120;
  const currentConsumption = inputUnits ?? systemKW * 100;
  const surplusKwh = Math.max(0, currentGeneration - currentConsumption);
  const additionalKwhNeeded = Math.max(0, monthlyEvKwh - surplusKwh);
  const additionalKW = Math.ceil(additionalKwhNeeded / 120);
  const additionalCostINR = additionalKW * 55000;
  const monthlyFuelSavingsINR = Math.round(monthlyEvKwh * 8);
  const petrolEquivalentLitres = Math.round((monthlyEvKwh * 6) / 100 * 10) / 10;
  const petrolCostINR = Math.round(petrolEquivalentLitres * 105);

  return sendSuccess(res, {
    evType,
    dailyEvKwh,
    monthlyEvKwh,
    currentSystemKW: systemKW,
    currentGenerationKwh: currentGeneration,
    surplusKwh,
    additionalKWNeeded: additionalKW,
    additionalCostINR,
    totalSystemKW: systemKW + additionalKW,
    monthlyFuelSavingsINR,
    petrolEquivalentLitres,
    petrolCostINR,
    annualFuelSavingsINR: petrolCostINR * 12,
    breakEvenMonths: additionalCostINR > 0 ? Math.ceil(additionalCostINR / petrolCostINR) : 0,
  });
}

// ── Usage Optimizer ──────────────────────────────────────────────────────────

export async function getUsageTips(req: Request, res: Response) {
  const { systemKW, monthlyUnits, state: _state } = req.query;
  const kw = Number(systemKW) || 3;
  const units = Number(monthlyUnits) || 300;
  const monthlyGen = kw * 120;
  const selfConsumptionRatio = Math.min(1, units / monthlyGen);

  const tips: Array<{ priority: number; title: string; description: string; savingsINR: number }> = [];

  if (selfConsumptionRatio < 0.7) {
    tips.push({
      priority: 1,
      title: 'Shift heavy appliances to daytime',
      description: 'Run washing machine, water heater, and iron between 10am-3pm to use free solar power instead of exporting.',
      savingsINR: Math.round(kw * 30 * 2),
    });
  }

  tips.push({
    priority: 2,
    title: 'AC optimization',
    description: 'Set AC to 24°C and run during peak solar hours (11am-4pm). Each degree below 24°C increases consumption by ~6%.',
    savingsINR: Math.round(units * 0.08 * 7),
  });

  tips.push({
    priority: 3,
    title: 'Switch to ToD tariff',
    description: 'If your DISCOM offers Time-of-Day tariff, switch to it. Solar covers expensive peak hours, grid covers cheap off-peak.',
    savingsINR: Math.round(units * 0.12 * 2),
  });

  if (monthlyGen > units) {
    tips.push({
      priority: 4,
      title: 'Consider EV charging',
      description: `Your system generates ${Math.round(monthlyGen - units)} kWh surplus. Use it to charge an EV and save on fuel.`,
      savingsINR: Math.round((monthlyGen - units) * 6),
    });
  }

  tips.push({
    priority: 5,
    title: 'LED lighting',
    description: 'Replace all CFL/incandescent bulbs with LED. 10 bulbs save ~30 kWh/month.',
    savingsINR: Math.round(30 * 7),
  });

  tips.push({
    priority: 6,
    title: 'Star-rated appliances',
    description: 'A 5-star fridge uses 40% less power than a 3-star. Prioritize fridge and AC upgrades.',
    savingsINR: Math.round(units * 0.05 * 7),
  });

  return sendSuccess(res, {
    systemKW: kw,
    monthlyUnits: units,
    monthlyGeneration: monthlyGen,
    selfConsumptionRatio: Math.round(selfConsumptionRatio * 100),
    tips: tips.sort((a, b) => b.savingsINR - a.savingsINR),
    totalPotentialSavingsINR: tips.reduce((s, t) => s + t.savingsINR, 0),
  });
}

// ── Government Scheme Aggregator ─────────────────────────────────────────────

interface SchemeInfo {
  id: string;
  name: string;
  level: 'central' | 'state';
  state?: string;
  category: string;
  eligibility: string[];
  benefit: string;
  url?: string;
  lastVerified: string;
}

const SCHEMES: SchemeInfo[] = [
  { id: 'pm-surya-ghar', name: 'PM Surya Ghar Muft Bijli Yojana', level: 'central', category: 'residential_rooftop', eligibility: ['Residential consumer', 'Grid-connected', 'Own house or NOC from owner'], benefit: 'Up to ₹78,000 for 3kW system', url: 'https://pmsuryaghar.gov.in', lastVerified: '2026-12-01' },
  { id: 'kusum-a', name: 'PM-KUSUM Component-A', level: 'central', category: 'agriculture_grid', eligibility: ['Farmers', 'Rural land owners', 'Grid-connected solar plant 500kW-2MW'], benefit: 'CFA up to 60% of project cost', lastVerified: '2026-12-01' },
  { id: 'kusum-c', name: 'PM-KUSUM Component-C', level: 'central', category: 'agriculture_pump', eligibility: ['Individual farmers', 'Grid-connected pump', 'Up to 7.5 HP'], benefit: 'CFA 30% + State subsidy 30%', lastVerified: '2026-12-01' },
  { id: 'up-rooftop', name: 'UP Solar Rooftop Subsidy', level: 'state', state: 'Uttar Pradesh', category: 'residential_rooftop', eligibility: ['UP resident', 'Net metered connection'], benefit: '₹14,588/kW additional state support', lastVerified: '2026-11-01' },
  { id: 'mh-rooftop', name: 'Maharashtra Solar Rooftop Policy', level: 'state', state: 'Maharashtra', category: 'residential_rooftop', eligibility: ['Maharashtra resident', 'MSEDCL consumer'], benefit: 'Net metering + accelerated depreciation', lastVerified: '2026-11-01' },
  { id: 'gj-rooftop', name: 'Gujarat Surya Gujarat Rooftop', level: 'state', state: 'Gujarat', category: 'residential_rooftop', eligibility: ['Gujarat resident', 'GUVNL consumer'], benefit: 'Up to ₹20,000/kW state subsidy', lastVerified: '2026-11-01' },
  { id: 'rj-rooftop', name: 'Rajasthan Solar Policy', level: 'state', state: 'Rajasthan', category: 'residential_rooftop', eligibility: ['Rajasthan resident', 'Net metered'], benefit: 'Net metering + state subsidy', lastVerified: '2026-10-01' },
  { id: 'tn-rooftop', name: 'Tamil Nadu Solar Energy Policy', level: 'state', state: 'Tamil Nadu', category: 'residential_rooftop', eligibility: ['TN resident', 'TANGEDCO consumer'], benefit: 'Net metering + capital subsidy', lastVerified: '2026-10-01' },
  { id: 'ka-rooftop', name: 'Karnataka Solar Rooftop Policy', level: 'state', state: 'Karnataka', category: 'residential_rooftop', eligibility: ['Karnataka resident', 'BESCOM/HESCOM consumer'], benefit: 'Net metering + feed-in tariff option', lastVerified: '2026-10-01' },
  { id: 'kl-soura', name: 'Kerala Soura KSEB', level: 'state', state: 'Kerala', category: 'residential_rooftop', eligibility: ['Kerala resident', 'KSEB consumer'], benefit: 'State subsidy + net metering', lastVerified: '2026-10-01' },
  { id: 'mp-rooftop', name: 'MP Mukhyamantri Solar Pump Yojana', level: 'state', state: 'Madhya Pradesh', category: 'agriculture_pump', eligibility: ['MP farmer', 'No grid-connected pump'], benefit: '90% subsidy on solar pump', lastVerified: '2026-09-01' },
  { id: 'nabard', name: 'NABARD Refinance for Rooftop Solar', level: 'central', category: 'residential_rooftop', eligibility: ['Through participating bank', 'Rural or semi-urban area'], benefit: 'Refinance at concessional rate for solar loans', lastVerified: '2026-11-01' },
  { id: 'msme-solar', name: 'MSME Solar Subsidy Scheme', level: 'central', category: 'commercial', eligibility: ['Registered MSME', 'Commercial/industrial rooftop'], benefit: '25-40% capital subsidy', lastVerified: '2026-11-01' },
  { id: 'green-energy-cert', name: 'Green Energy Open Access / Certificates', level: 'central', category: 'commercial', eligibility: ['Large consumers (>100kW)', 'Open access approved'], benefit: 'RECs tradeable on IEX/PXIL', lastVerified: '2026-11-01' },
];

export async function listSchemes(req: Request, res: Response) {
  const { state, category } = req.query;
  let filtered = [...SCHEMES];
  if (state) filtered = filtered.filter((s) => !s.state || s.state === state || s.level === 'central');
  if (category) filtered = filtered.filter((s) => s.category === category);

  return sendSuccess(res, {
    total: filtered.length,
    schemes: filtered,
  });
}

export async function checkEligibility(req: Request, res: Response) {
  const { state, connectionType } = req.body;
  if (!state) return sendError(res, 'state is required', 400);

  const eligible = SCHEMES.filter((s) => {
    if (s.state && s.state !== state) return false;
    if (connectionType === 'Commercial' && s.category === 'residential_rooftop') return false;
    if (connectionType === 'Agricultural' && !s.category.includes('agriculture')) return false;
    return true;
  });

  return sendSuccess(res, {
    state,
    connectionType,
    eligibleSchemes: eligible.length,
    schemes: eligible.map((s) => ({
      ...s,
      applicable: true,
    })),
  });
}

// ── Society Dashboard ────────────────────────────────────────────────────────

export async function getSocietyDashboard(req: Request, res: Response) {
  const { code } = req.params;
  const group = await GroupModel.findOne({ code }).lean();
  if (!group) return sendError(res, 'Society/group not found', 404);

  const memberAppIds = (group as unknown as { members: Array<{ applicationId?: string }> }).members
    ?.map((m: { applicationId?: string }) => m.applicationId)
    .filter(Boolean) ?? [];

  const apps = memberAppIds.length > 0
    ? await ApplicationModel.find({ applicationId: { $in: memberAppIds } }).lean()
    : [];

  const installed = apps.filter((a) => ['Installed', 'Net Meter Commissioned', 'Completed'].includes(a.status));
  const totalKW = installed.reduce((s, a) => s + a.systemKW, 0);
  const totalMonthlySavings = installed.reduce((s, a) => s + (a.estimatedMonthlySavings || a.systemKW * 120 * 7), 0);
  const totalCO2 = Math.round(totalKW * 1200 * 0.82 / 1000);
  const perFlatSavings = installed.length > 0 ? Math.round(totalMonthlySavings / installed.length) : 0;

  return sendSuccess(res, {
    groupCode: code,
    groupName: (group as unknown as { name: string }).name,
    totalMembers: (group as unknown as { members: unknown[] }).members?.length ?? 0,
    installedCount: installed.length,
    totalKW,
    totalMonthlySavingsINR: totalMonthlySavings,
    perFlatSavingsINR: perFlatSavings,
    totalCO2OffsetTonnes: totalCO2,
    equivalentTrees: totalCO2 * 45,
    members: apps.map((a) => ({
      applicationId: a.applicationId,
      name: a.applicantName.split(' ')[0],
      systemKW: a.systemKW,
      status: a.status,
      monthlySavings: a.estimatedMonthlySavings || a.systemKW * 120 * 7,
    })),
  });
}

// ── Annual Report ────────────────────────────────────────────────────────────

export async function getAnnualReport(req: Request, res: Response) {
  const { applicationId } = req.params;
  const app = await ApplicationModel.findOne({ applicationId }).lean();
  if (!app) return sendError(res, 'Application not found', 404);

  const installEvent = app.timeline.find((e) => e.status === 'Installed');
  const installDate = installEvent?.at ?? app.createdAt.toISOString();
  const monthsSinceInstall = Math.max(1, Math.round((Date.now() - new Date(installDate).getTime()) / (30 * 86400000)));

  const monthlyGen = app.estimatedMonthlyGeneration || app.systemKW * 120;
  const monthlySavings = app.estimatedMonthlySavings || Math.round(app.systemKW * 120 * 7);
  const totalGeneration = monthlyGen * monthsSinceInstall;
  const totalSavings = monthlySavings * monthsSinceInstall;
  const co2Offset = Math.round(totalGeneration * 0.82);
  const equivalentTrees = Math.round(co2Offset / 22);
  const breakEvenMonths = monthlySavings > 0 ? Math.round(app.netCost / monthlySavings) : 0;
  const breakEvenProgress = breakEvenMonths > 0 ? Math.min(100, Math.round((monthsSinceInstall / breakEvenMonths) * 100)) : 0;

  const months = Array.from({ length: Math.min(12, monthsSinceInstall) }, (_, i) => {
    const d = new Date(installDate);
    d.setMonth(d.getMonth() + i);
    const seasonFactor = [0.85, 0.9, 1.0, 1.1, 1.15, 1.1, 0.9, 0.85, 0.95, 1.0, 0.95, 0.85][d.getMonth()];
    const gen = Math.round(monthlyGen * seasonFactor);
    return {
      month: d.toLocaleString('en-IN', { month: 'short', year: 'numeric' }),
      generationKwh: gen,
      savingsINR: Math.round(gen * 7),
      co2OffsetKg: Math.round(gen * 0.82),
    };
  });

  return sendSuccess(res, {
    applicationId,
    applicantName: app.applicantName,
    systemKW: app.systemKW,
    installDate,
    monthsSinceInstall,
    reportYear: new Date().getFullYear(),
    totalGenerationKwh: totalGeneration,
    totalSavingsINR: totalSavings,
    co2OffsetKg: co2Offset,
    equivalentTrees,
    netCostINR: app.netCost,
    breakEvenMonths,
    breakEvenProgress,
    monthlyBreakdown: months,
    projectedAnnualSavingsINR: monthlySavings * 12,
    projectedAnnualGenerationKwh: monthlyGen * 12,
  });
}
