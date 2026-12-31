import { useState } from 'react';
import { Car, Zap, Fuel, TrendingDown } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR } from '@/utils/format';
import { calculateEV, type EVResult } from '@/services/featureServices';

const EV_TYPES = [
  { value: 'Two-Wheeler', label: 'Electric Scooter', icon: '🛵' },
  { value: 'Hatchback', label: 'Hatchback EV', icon: '🚗' },
  { value: 'Sedan', label: 'Sedan EV', icon: '🚘' },
  { value: 'SUV', label: 'SUV EV', icon: '🚙' },
];

export function EVCalculatorPage() {
  useDocumentTitle('Solar + EV Calculator');
  const { billData, solarRecommendation } = useConsumer();
  const [evType, setEvType] = useState('Hatchback');
  const [result, setResult] = useState<EVResult | null>(null);
  const [loading, setLoading] = useState(false);

  const systemKW = solarRecommendation?.recommendedKW ?? 3;

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const data = await calculateEV({
        systemKW,
        monthlyUnits: billData?.monthlyUnits,
        evType,
      });
      setResult(data);
    } catch { /* silent */ }
    setLoading(false);
  };

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Solar + EV Calculator" subtitle="Power your EV with rooftop solar" />

      <Card className="bg-gradient-to-br from-forest-700 to-forest-900 p-6 text-white">
        <div className="flex items-center gap-3">
          <Car className="h-10 w-10 text-solar-300" />
          <div>
            <p className="text-lg font-bold">Free EV Charging</p>
            <p className="text-sm text-forest-200">Calculate how much extra solar you need to charge your EV for free</p>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <p className="mb-3 text-sm font-semibold text-slate-700">Select your EV type</p>
        <div className="grid grid-cols-2 gap-2">
          {EV_TYPES.map((ev) => (
            <button
              key={ev.value}
              type="button"
              onClick={() => setEvType(ev.value)}
              className={`rounded-xl border p-3 text-center transition ${evType === ev.value ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-200' : 'border-slate-200'}`}
              aria-pressed={evType === ev.value}
            >
              <span className="text-2xl">{ev.icon}</span>
              <p className="mt-1 text-xs font-semibold">{ev.label}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <p className="text-sm text-slate-600">Your current system: <strong>{systemKW} kW</strong></p>
          <p className="text-sm text-slate-600">Monthly consumption: <strong>{billData?.monthlyUnits ?? '—'} kWh</strong></p>
        </div>

        <Button variant="solar" size="xl" className="mt-4 w-full" loading={loading} onClick={handleCalculate}>
          <Zap className="h-5 w-5" /> Calculate
        </Button>
      </Card>

      {result && (
        <>
          <Card className="p-5">
            <h3 className="mb-3 font-bold text-slate-900">EV Charging Analysis</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-solar-50 p-3 text-center">
                <p className="text-xl font-extrabold text-solar-800">{result.dailyEvKwh} kWh</p>
                <p className="text-xs text-slate-500">Daily EV needs</p>
              </div>
              <div className="rounded-xl bg-forest-50 p-3 text-center">
                <p className="text-xl font-extrabold text-forest-800">{result.surplusKwh} kWh</p>
                <p className="text-xs text-slate-500">Your surplus</p>
              </div>
            </div>
          </Card>

          {result.additionalKWNeeded > 0 ? (
            <Card className="border-solar-200 bg-solar-50 p-5">
              <h3 className="font-bold text-solar-900">Extra Solar Needed</h3>
              <div className="mt-3 space-y-2">
                <div className="flex justify-between text-sm"><span>Additional panels</span><strong>+{result.additionalKWNeeded} kW</strong></div>
                <div className="flex justify-between text-sm"><span>Total system</span><strong>{result.totalSystemKW} kW</strong></div>
                <div className="flex justify-between text-sm"><span>Additional cost</span><strong>{formatINR(result.additionalCostINR)}</strong></div>
              </div>
            </Card>
          ) : (
            <Card className="border-forest-200 bg-forest-50 p-5">
              <p className="font-bold text-forest-800">Your current system can charge your EV for free!</p>
              <p className="mt-1 text-sm text-forest-700">You have enough surplus solar generation to cover daily EV charging needs.</p>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900"><Fuel className="h-4 w-4" /> Fuel Savings</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span>Petrol equivalent</span><strong>{result.petrolEquivalentLitres} L/month</strong></div>
              <div className="flex justify-between text-sm"><span>Monthly petrol cost saved</span><strong className="text-forest-700">{formatINR(result.petrolCostINR)}</strong></div>
              <div className="flex justify-between text-sm border-t pt-2"><span>Annual fuel savings</span><strong className="text-forest-700">{formatINR(result.annualFuelSavingsINR)}</strong></div>
              {result.breakEvenMonths > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1"><TrendingDown className="h-3.5 w-3.5" /> Extra panel breakeven</span>
                  <strong>{result.breakEvenMonths} months</strong>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </PageTransition>
  );
}
