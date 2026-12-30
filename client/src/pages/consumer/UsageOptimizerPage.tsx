import { useEffect, useState } from 'react';
import { Lightbulb, TrendingUp, Zap } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR } from '@/utils/format';
import { getUsageTips, type OptimizerResult } from '@/services/featureServices';

export function UsageOptimizerPage() {
  useDocumentTitle('Usage Optimizer');
  const { billData, solarRecommendation } = useConsumer();
  const [data, setData] = useState<OptimizerResult | null>(null);

  const systemKW = solarRecommendation?.recommendedKW ?? 3;
  const monthlyUnits = billData?.monthlyUnits ?? 300;

  useEffect(() => {
    getUsageTips(systemKW, monthlyUnits, billData?.state).then(setData).catch(() => {});
  }, [systemKW, monthlyUnits, billData?.state]);

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Usage Optimizer" subtitle="Maximize your solar savings" />

      {data && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Card className="p-3 text-center">
              <Zap className="mx-auto h-5 w-5 text-solar-600" />
              <p className="mt-1 text-lg font-extrabold text-slate-800">{data.systemKW} kW</p>
              <p className="text-xs text-slate-500">System</p>
            </Card>
            <Card className="p-3 text-center">
              <TrendingUp className="mx-auto h-5 w-5 text-forest-600" />
              <p className="mt-1 text-lg font-extrabold text-slate-800">{data.selfConsumptionRatio}%</p>
              <p className="text-xs text-slate-500">Self-use</p>
            </Card>
            <Card className="bg-forest-50 p-3 text-center">
              <p className="text-lg font-extrabold text-forest-800">{formatINR(data.totalPotentialSavingsINR)}</p>
              <p className="text-xs text-forest-700">Can save/mo</p>
            </Card>
          </div>

          <Card className="p-4">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Monthly consumption</span><strong>{data.monthlyUnits} kWh</strong>
            </div>
            <div className="mt-1 flex justify-between text-sm text-slate-600">
              <span>Monthly generation</span><strong>{data.monthlyGeneration} kWh</strong>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-forest-500 transition-all"
                style={{ width: `${Math.min(100, data.selfConsumptionRatio)}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {data.selfConsumptionRatio >= 90 ? 'Excellent self-consumption!' : data.selfConsumptionRatio >= 60 ? 'Good — room to optimize' : 'Low self-consumption — shift loads to daytime'}
            </p>
          </Card>

          <h2 className="flex items-center gap-2 font-bold text-slate-900"><Lightbulb className="h-5 w-5 text-solar-500" /> Smart Tips</h2>

          <div className="space-y-3">
            {data.tips.map((tip, i) => (
              <Card key={i} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{tip.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{tip.description}</p>
                  </div>
                  <div className="ml-3 rounded-xl bg-forest-50 px-3 py-1.5 text-center">
                    <p className="text-sm font-extrabold text-forest-800">{formatINR(tip.savingsINR)}</p>
                    <p className="text-[10px] text-forest-600">/month</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </PageTransition>
  );
}
