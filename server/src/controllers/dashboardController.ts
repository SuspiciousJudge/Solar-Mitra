import type { Request, Response } from 'express';
import { getStore } from '../services/dataStore';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import { DEMO_POLICY } from '../config/policyConfig';

export interface DailyGeneration {
  date: string;
  kwh: number;
  savingsINR: number;
}

export interface DashboardData {
  historicalGeneration: DailyGeneration[];
  carbonCredits: number;
  totalSavings: number;
}

/** Peak sun hours by state (approximate annual average) */
const STATE_PSH: Record<string, number> = {
  'Rajasthan': 6.0, 'Gujarat': 5.8, 'Madhya Pradesh': 5.5,
  'Maharashtra': 5.3, 'Karnataka': 5.4, 'Tamil Nadu': 5.2,
  'Andhra Pradesh': 5.3, 'Telangana': 5.4, 'Delhi': 5.0,
  'Uttar Pradesh': 5.0, 'Haryana': 5.1, 'Punjab': 4.8,
};
const DEFAULT_PSH = 5.0;

function getPsh(state: string | undefined): number {
  return state ? (STATE_PSH[state] ?? DEFAULT_PSH) : DEFAULT_PSH;
}

function seedDaily(systemKW: number, psh: number, days: number, tariff: number): DailyGeneration[] {
  const result: DailyGeneration[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    // ±20% daily variation seeded from day index
    const variation = 0.8 + ((i * 7919) % 100) / 250; // deterministic pseudorandom
    const kwh = parseFloat((systemKW * psh * variation * 0.85).toFixed(2)); // 85% performance ratio
    const savingsINR = Math.round(kwh * tariff);
    result.push({ date: date.toISOString().slice(0, 10), kwh, savingsINR });
  }
  return result;
}

export async function getDashboard(req: Request, res: Response) {
  const { applicationId } = req.params;
  const store = getStore();
  const app = await store.getApplication(applicationId);
  if (!app) throw new AppError(404, 'Application not found');

  const psh = getPsh(app.state);
  const tariff = Number(DEMO_POLICY.fallbackTariffPerUnit);
  const history = seedDaily(app.systemKW, psh, 30, tariff);
  const totalKwh = history.reduce((s, d) => s + d.kwh, 0);
  const totalSavings = history.reduce((s, d) => s + d.savingsINR, 0);
  const carbonCredits = Math.floor(totalKwh / 100);

  sendSuccess(res, { historicalGeneration: history, carbonCredits, totalSavings } as DashboardData);
}
