interface NominatimResult {
  address: {
    state?: string;
    state_district?: string;
    county?: string;
    city?: string;
    town?: string;
    village?: string;
    country_code?: string;
  };
  display_name?: string;
}

const STATE_ALIASES: Record<string, string> = {
  'andhra pradesh': 'Andhra Pradesh',
  'arunachal pradesh': 'Other',
  assam: 'Assam',
  bihar: 'Bihar',
  chandigarh: 'Chandigarh',
  chhattisgarh: 'Chhattisgarh',
  'dadra and nagar haveli and daman and diu': 'Other',
  delhi: 'Delhi',
  'national capital territory of delhi': 'Delhi',
  goa: 'Other',
  gujarat: 'Gujarat',
  haryana: 'Haryana',
  'himachal pradesh': 'Himachal Pradesh',
  jharkhand: 'Jharkhand',
  jammu: 'Other',
  kashmir: 'Other',
  karnataka: 'Karnataka',
  kerala: 'Kerala',
  lakshadweep: 'Other',
  'madhya pradesh': 'Madhya Pradesh',
  maharashtra: 'Maharashtra',
  manipur: 'Manipur',
  meghalaya: 'Meghalaya',
  mizoram: 'Mizoram',
  nagaland: 'Nagaland',
  odisha: 'Odisha',
  puducherry: 'Other',
  punjab: 'Punjab',
  rajasthan: 'Rajasthan',
  sikkim: 'Sikkim',
  'tamil nadu': 'Tamil Nadu',
  telangana: 'Telangana',
  tripura: 'Tripura',
  'uttar pradesh': 'Uttar Pradesh',
  uttarakhand: 'Uttarakhand',
  'west bengal': 'West Bengal',
};

function normaliseState(raw: string): string {
  const key = raw.toLowerCase().trim();
  return STATE_ALIASES[key] ?? 'Other';
}

export interface DetectedLocation {
  state: string;
  city: string;
  lat: number;
  lon: number;
}

export async function detectLocation(): Promise<DetectedLocation> {
  const position = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 300_000 }),
  );

  const { latitude: lat, longitude: lon } = position.coords;

  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`;
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'SolarMitra/1.0 (solar advisor app)' },
  });
  if (!resp.ok) throw new Error('Geocoding failed');

  const data = (await resp.json()) as NominatimResult;
  const rawState = data.address.state ?? '';
  const city = data.address.city ?? data.address.town ?? data.address.village ?? data.address.state_district ?? '';

  return { state: normaliseState(rawState), city, lat, lon };
}
