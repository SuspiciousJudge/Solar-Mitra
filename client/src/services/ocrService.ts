import { createWorker } from 'tesseract.js';

export interface ExtractedBillData {
  monthlyUnits?: number;
  monthlyBill?: number;
  state?: string;
  discom?: string;
  confidence: number;
}

const DISCOM_STATE_MAP: Record<string, string> = {
  BESCOM: 'Karnataka', MESCOM: 'Karnataka', GESCOM: 'Karnataka', HESCOM: 'Karnataka', CESC: 'Karnataka',
  MSEDCL: 'Maharashtra', BEST: 'Maharashtra', MAHADISCOM: 'Maharashtra',
  TPDDL: 'Delhi', BRPL: 'Delhi', BYPL: 'Delhi', NDPL: 'Delhi',
  UPPCL: 'Uttar Pradesh', PVVNL: 'Uttar Pradesh', MVVNL: 'Uttar Pradesh', DVVNL: 'Uttar Pradesh',
  DGVCL: 'Gujarat', MGVCL: 'Gujarat', PGVCL: 'Gujarat', UGVCL: 'Gujarat',
  JVVNL: 'Rajasthan', AVVNL: 'Rajasthan', 'JD VVNL': 'Rajasthan',
  TNEB: 'Tamil Nadu', TANGEDCO: 'Tamil Nadu',
  APSPDCL: 'Andhra Pradesh', APEPDCL: 'Andhra Pradesh',
  TSSPDCL: 'Telangana', TSNPDCL: 'Telangana',
  PSPCL: 'Punjab',
  DHBVN: 'Haryana', UHBVN: 'Haryana',
  WBSEDCL: 'West Bengal',
  'BSES RAJDHANI': 'Delhi', 'BSES YAMUNA': 'Delhi',
};

let workerInstance: Awaited<ReturnType<typeof createWorker>> | null = null;

async function getWorker() {
  if (!workerInstance) {
    workerInstance = await createWorker('eng');
  }
  return workerInstance;
}

export async function scanBill(
  imageFile: File,
  onProgress?: (progress: number) => void,
): Promise<ExtractedBillData> {
  const worker = await getWorker();

  const url = URL.createObjectURL(imageFile);
  try {
    const result = await worker.recognize(url, {}, {
      pdf: false,
    });

    // Tesseract.js v5 doesn't expose a progress callback on recognize directly;
    // simulate a quick progress update sequence
    onProgress?.(50);
    const text = result.data.text;
    const confidence = result.data.confidence / 100;
    onProgress?.(90);

    const unitsMatch = text.match(/(\d{3,5})\s*(?:kWh|units)/i);
    const billMatch = text.match(/(?:total|amount|payable)[^\d]*₹?\s*(\d{1,6})/i);

    const upperText = text.toUpperCase();
    let discom: string | undefined;
    let state: string | undefined;
    for (const [key, val] of Object.entries(DISCOM_STATE_MAP)) {
      if (upperText.includes(key.toUpperCase())) {
        discom = key;
        state = val;
        break;
      }
    }

    onProgress?.(100);

    return {
      monthlyUnits: unitsMatch ? parseInt(unitsMatch[1], 10) : undefined,
      monthlyBill: billMatch ? parseInt(billMatch[1], 10) : undefined,
      state,
      discom,
      confidence,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
