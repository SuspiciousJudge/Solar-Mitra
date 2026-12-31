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
