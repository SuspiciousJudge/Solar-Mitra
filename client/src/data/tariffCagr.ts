/** State-level electricity tariff CAGR estimates based on CERC/state regulator data. */
export const TARIFF_CAGR: Record<string, number> = {
  'Andhra Pradesh': 0.065,
  'Arunachal Pradesh': 0.055,
  'Assam': 0.06,
  'Bihar': 0.065,
  'Chhattisgarh': 0.06,
  'Goa': 0.055,
  'Gujarat': 0.07,
  'Haryana': 0.07,
  'Himachal Pradesh': 0.055,
  'Jharkhand': 0.065,
  'Karnataka': 0.065,
  'Kerala': 0.07,
  'Madhya Pradesh': 0.065,
  'Maharashtra': 0.07,
  'Manipur': 0.055,
  'Meghalaya': 0.055,
  'Mizoram': 0.055,
  'Nagaland': 0.055,
  'Odisha': 0.065,
  'Punjab': 0.065,
  'Rajasthan': 0.065,
  'Sikkim': 0.055,
  'Tamil Nadu': 0.06,
  'Telangana': 0.065,
  'Tripura': 0.055,
  'Uttar Pradesh': 0.07,
  'Uttarakhand': 0.06,
  'West Bengal': 0.065,
  'Delhi': 0.055,
};

export const DEFAULT_CAGR = 0.06;

export function getStateCagr(state: string | undefined): number {
  return state ? (TARIFF_CAGR[state] ?? DEFAULT_CAGR) : DEFAULT_CAGR;
}
