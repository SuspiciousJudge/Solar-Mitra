export interface TariffSlab {
  uptoUnits: number;
  ratePerUnit: number;
}

export interface StateTariff {
  state: string;
  discom: string;
  slabs: TariffSlab[];
  fixedChargesPerMonth: number;
  note: string;
}

export const TARIFF_TABLE: StateTariff[] = [
  {
    state: 'Karnataka', discom: 'BESCOM',
    slabs: [{ uptoUnits: 30, ratePerUnit: 0 }, { uptoUnits: 100, ratePerUnit: 3.70 }, { uptoUnits: 200, ratePerUnit: 5.70 }, { uptoUnits: 500, ratePerUnit: 7.30 }, { uptoUnits: Infinity, ratePerUnit: 8.30 }],
    fixedChargesPerMonth: 50, note: 'BJ-1 domestic slab (2024 rate order)',
  },
  {
    state: 'Maharashtra', discom: 'MSEDCL',
    slabs: [{ uptoUnits: 100, ratePerUnit: 3.46 }, { uptoUnits: 300, ratePerUnit: 7.75 }, { uptoUnits: 500, ratePerUnit: 9.09 }, { uptoUnits: Infinity, ratePerUnit: 9.68 }],
    fixedChargesPerMonth: 65, note: 'LT-I domestic (MERC order 2024)',
  },
  {
    state: 'Delhi', discom: 'BSES / TPDDL',
    slabs: [{ uptoUnits: 200, ratePerUnit: 3.00 }, { uptoUnits: 400, ratePerUnit: 4.50 }, { uptoUnits: 800, ratePerUnit: 6.50 }, { uptoUnits: Infinity, ratePerUnit: 7.00 }],
    fixedChargesPerMonth: 125, note: 'DS domestic (DERC 2024)',
  },
  {
    state: 'Gujarat', discom: 'DGVCL / MGVCL / PGVCL / UGVCL',
    slabs: [{ uptoUnits: 50, ratePerUnit: 2.70 }, { uptoUnits: 100, ratePerUnit: 3.80 }, { uptoUnits: 250, ratePerUnit: 4.80 }, { uptoUnits: Infinity, ratePerUnit: 5.50 }],
    fixedChargesPerMonth: 45, note: 'LTP-1 domestic (GERC 2024)',
  },
  {
    state: 'Rajasthan', discom: 'JVVNL / AVVNL / JdVVNL',
    slabs: [{ uptoUnits: 50, ratePerUnit: 3.70 }, { uptoUnits: 150, ratePerUnit: 6.00 }, { uptoUnits: 300, ratePerUnit: 6.75 }, { uptoUnits: Infinity, ratePerUnit: 7.00 }],
    fixedChargesPerMonth: 60, note: 'LV domestic (RERC 2024)',
  },
  {
    state: 'Tamil Nadu', discom: 'TANGEDCO',
    slabs: [{ uptoUnits: 100, ratePerUnit: 0 }, { uptoUnits: 200, ratePerUnit: 1.50 }, { uptoUnits: 500, ratePerUnit: 3.00 }, { uptoUnits: Infinity, ratePerUnit: 5.70 }],
    fixedChargesPerMonth: 30, note: 'LT-I domestic (TNERC 2024)',
  },
  {
    state: 'Uttar Pradesh', discom: 'DVVNL / MVVNL / PuVVNL / PUVVNL',
    slabs: [{ uptoUnits: 100, ratePerUnit: 3.35 }, { uptoUnits: 150, ratePerUnit: 3.85 }, { uptoUnits: 300, ratePerUnit: 5.00 }, { uptoUnits: Infinity, ratePerUnit: 6.00 }],
    fixedChargesPerMonth: 70, note: 'LMV-1 domestic (UPERC 2024)',
  },
  {
    state: 'Telangana', discom: 'TSSPDCL / TSNPDCL',
    slabs: [{ uptoUnits: 50, ratePerUnit: 1.45 }, { uptoUnits: 100, ratePerUnit: 2.60 }, { uptoUnits: 200, ratePerUnit: 3.90 }, { uptoUnits: 300, ratePerUnit: 7.00 }, { uptoUnits: Infinity, ratePerUnit: 9.00 }],
    fixedChargesPerMonth: 50, note: 'LT-I domestic (TSERC 2024)',
  },
  {
    state: 'West Bengal', discom: 'WBSEDCL / CESC',
    slabs: [{ uptoUnits: 25, ratePerUnit: 5.08 }, { uptoUnits: 75, ratePerUnit: 6.21 }, { uptoUnits: Infinity, ratePerUnit: 7.49 }],
    fixedChargesPerMonth: 55, note: 'LT domestic (WBERC 2024)',
  },
  {
    state: 'Haryana', discom: 'DHBVN / UHBVN',
    slabs: [{ uptoUnits: 50, ratePerUnit: 2.50 }, { uptoUnits: 100, ratePerUnit: 4.75 }, { uptoUnits: 250, ratePerUnit: 5.25 }, { uptoUnits: Infinity, ratePerUnit: 6.30 }],
    fixedChargesPerMonth: 60, note: 'DS domestic (HERC 2024)',
  },
  {
    state: 'Punjab', discom: 'PSPCL',
    slabs: [{ uptoUnits: 100, ratePerUnit: 4.76 }, { uptoUnits: 300, ratePerUnit: 6.49 }, { uptoUnits: Infinity, ratePerUnit: 7.50 }],
    fixedChargesPerMonth: 55, note: 'DS domestic (PSERC 2024)',
  },
  {
    state: 'Madhya Pradesh', discom: 'MPPKVVCL / MPMKVVCL / MPWZVCL',
    slabs: [{ uptoUnits: 30, ratePerUnit: 3.09 }, { uptoUnits: 100, ratePerUnit: 4.68 }, { uptoUnits: 300, ratePerUnit: 5.98 }, { uptoUnits: Infinity, ratePerUnit: 6.65 }],
    fixedChargesPerMonth: 50, note: 'LV domestic (MPERC 2024)',
  },
  {
    state: 'Bihar', discom: 'SBPDCL / NBPDCL',
    slabs: [{ uptoUnits: 50, ratePerUnit: 5.30 }, { uptoUnits: 100, ratePerUnit: 5.80 }, { uptoUnits: 200, ratePerUnit: 6.40 }, { uptoUnits: Infinity, ratePerUnit: 6.75 }],
    fixedChargesPerMonth: 60, note: 'LT-I domestic (BERC 2024)',
  },
  {
    state: 'Odisha', discom: 'TPCODL / NESCO / WESCO / SOUTHCO',
    slabs: [{ uptoUnits: 50, ratePerUnit: 2.10 }, { uptoUnits: 100, ratePerUnit: 3.70 }, { uptoUnits: 200, ratePerUnit: 4.80 }, { uptoUnits: Infinity, ratePerUnit: 5.90 }],
    fixedChargesPerMonth: 40, note: 'LT domestic (OERC 2024)',
  },
  {
    state: 'Andhra Pradesh', discom: 'APEPDCL / APSPDCL',
    slabs: [{ uptoUnits: 50, ratePerUnit: 1.45 }, { uptoUnits: 100, ratePerUnit: 2.60 }, { uptoUnits: 200, ratePerUnit: 4.15 }, { uptoUnits: 300, ratePerUnit: 7.70 }, { uptoUnits: Infinity, ratePerUnit: 9.25 }],
    fixedChargesPerMonth: 50, note: 'LT domestic (APERC 2024)',
  },
  {
    state: 'Kerala', discom: 'KSEB',
    slabs: [{ uptoUnits: 40, ratePerUnit: 2.90 }, { uptoUnits: 80, ratePerUnit: 3.90 }, { uptoUnits: 120, ratePerUnit: 5.80 }, { uptoUnits: Infinity, ratePerUnit: 7.65 }],
    fixedChargesPerMonth: 70, note: 'LT domestic (KSERC 2024)',
  },
  {
    state: 'Chhattisgarh', discom: 'CSPDCL',
    slabs: [{ uptoUnits: 30, ratePerUnit: 2.90 }, { uptoUnits: 60, ratePerUnit: 3.60 }, { uptoUnits: 100, ratePerUnit: 4.50 }, { uptoUnits: Infinity, ratePerUnit: 5.00 }],
    fixedChargesPerMonth: 45, note: 'LT domestic (CSERC 2024)',
  },
  {
    state: 'Jharkhand', discom: 'JBVNL',
    slabs: [{ uptoUnits: 100, ratePerUnit: 4.25 }, { uptoUnits: 300, ratePerUnit: 5.75 }, { uptoUnits: Infinity, ratePerUnit: 6.50 }],
    fixedChargesPerMonth: 55, note: 'LT domestic (JSERC 2024)',
  },
  {
    state: 'Himachal Pradesh', discom: 'HPSEBL',
    slabs: [{ uptoUnits: 60, ratePerUnit: 2.00 }, { uptoUnits: 125, ratePerUnit: 2.80 }, { uptoUnits: Infinity, ratePerUnit: 3.50 }],
    fixedChargesPerMonth: 30, note: 'LT domestic (HPERC 2024)',
  },
  {
    state: 'Uttarakhand', discom: 'UPCL',
    slabs: [{ uptoUnits: 100, ratePerUnit: 2.80 }, { uptoUnits: 200, ratePerUnit: 4.50 }, { uptoUnits: Infinity, ratePerUnit: 5.75 }],
    fixedChargesPerMonth: 50, note: 'LT domestic (UERC 2024)',
  },
  {
    state: 'Assam', discom: 'APDCL',
    slabs: [{ uptoUnits: 30, ratePerUnit: 2.50 }, { uptoUnits: 100, ratePerUnit: 4.00 }, { uptoUnits: Infinity, ratePerUnit: 5.50 }],
    fixedChargesPerMonth: 40, note: 'LT domestic (AERC 2024)',
  },
];

const DEFAULT_TARIFF: StateTariff = {
  state: 'Other', discom: 'State DISCOM',
  slabs: [{ uptoUnits: 100, ratePerUnit: 4.00 }, { uptoUnits: 300, ratePerUnit: 6.00 }, { uptoUnits: Infinity, ratePerUnit: 7.50 }],
  fixedChargesPerMonth: 60, note: 'National average estimate',
};

export function getStateTariff(state: string): StateTariff {
  return TARIFF_TABLE.find((t) => t.state === state) ?? DEFAULT_TARIFF;
}

export function calculateBillFromUnits(units: number, state: string): number {
  const tariff = getStateTariff(state);
  let bill = tariff.fixedChargesPerMonth;
  let remaining = units;
  let prevSlab = 0;
  for (const slab of tariff.slabs) {
    if (remaining <= 0) break;
    const slabUnits = Math.min(remaining, slab.uptoUnits === Infinity ? remaining : slab.uptoUnits - prevSlab);
    bill += slabUnits * slab.ratePerUnit;
    remaining -= slabUnits;
    prevSlab = slab.uptoUnits === Infinity ? prevSlab : slab.uptoUnits;
  }
  return Math.round(bill);
}

export function effectiveTariff(units: number, state: string): number {
  if (units <= 0) return 6.0;
  const bill = calculateBillFromUnits(units, state);
  return Math.round((bill / units) * 100) / 100;
}
