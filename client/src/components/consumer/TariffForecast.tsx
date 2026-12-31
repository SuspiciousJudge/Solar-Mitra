import { useState } from 'react';
import { CartesianGrid, Label, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/card';
import { getStateCagr } from '@/data/tariffCagr';
import { formatINR } from '@/utils/format';

interface TariffForecastProps {
  currentBill: number;
  emi: number;
  monthlySavings: number;
  tenureMonths: number;
  state?: string;
}

function buildForecast(currentBill: number, emi: number, monthlySavings: number, tenureMonths: number, cagr: number) {
  const years = 10;
  const tenureYears = tenureMonths / 12;
  let breakEvenYear: number | null = null;
  let cumulativeWithout = 0;
  let cumulativeWith = 0;

  return Array.from({ length: years }, (_, i) => {
    const year = i + 1;
    const without = currentBill * (1 + cagr) ** year;
    const solarSavingsPart = Math.max(0, currentBill - monthlySavings) * (1 + cagr) ** year;
    const withSolar = year <= tenureYears ? emi + solarSavingsPart : solarSavingsPart;

    cumulativeWithout += without;
    cumulativeWith += withSolar;
    if (breakEvenYear === null && cumulativeWith <= cumulativeWithout && year > 1) {
      breakEvenYear = year;
    }

    return {
      year,
      without: Math.round(without),
      withSolar: Math.round(withSolar),
      postEmi: year > tenureYears ? Math.round(withSolar) : null,
    };
  });
}

export function TariffForecast({ currentBill, emi, monthlySavings, tenureMonths, state }: TariffForecastProps) {
  const [mode, setMode] = useState<'standard' | 'rising'>('standard');
  const baseCagr = getStateCagr(state);
  const cagr = mode === 'rising' ? Math.min(baseCagr + 0.02, 0.1) : baseCagr;
  const data = buildForecast(currentBill, emi, monthlySavings, tenureMonths, cagr);
  const tenureYear = Math.ceil(tenureMonths / 12);

  // Find year where solar cost finally dips below the no-solar cost
  const breakEvenIdx = data.findIndex((d) => d.withSolar < d.without);
  const breakEvenYear = breakEvenIdx >= 0 ? data[breakEvenIdx].year : null;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading-md text-slate-900">10-year cost forecast</h2>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {(['standard', 'rising'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${m === mode ? 'bg-white text-forest-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {m === 'standard' ? `Standard (${(baseCagr * 100).toFixed(0)}%)` : 'Rising faster (+2%)'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `Y${v}`}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${Math.round(v / 100) * 100}`}
              width={56}
            />
            <Tooltip
              formatter={(value: number, name: string) => [formatINR(value), name === 'without' ? 'No solar' : 'With solar']}
              labelFormatter={(label) => `Year ${label}`}
              contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            {breakEvenYear !== null && (
              <ReferenceLine x={breakEvenYear} stroke="#facc15" strokeDasharray="4 2" strokeWidth={2}>
                <Label value={`Paid off — Year ${breakEvenYear}`} position="insideTopRight" fontSize={10} fill="#b45309" />
              </ReferenceLine>
            )}
            {tenureYear <= 10 && (
              <ReferenceLine x={tenureYear} stroke="#177a4e" strokeDasharray="2 2" strokeWidth={1} opacity={0.4} />
            )}
            <Line
              type="monotone"
              dataKey="without"
              stroke="#f97316"
              strokeWidth={2}
              dot={false}
              name="without"
              animationDuration={600}
            />
            <Line
              type="monotone"
              dataKey="withSolar"
              stroke="#177a4e"
              strokeWidth={2}
              dot={false}
              name="withSolar"
              animationDuration={600}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 rounded-full bg-orange-400" /> Without solar
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 rounded-full bg-forest-600" /> With solar
        </span>
        {tenureYear <= 10 && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded-full border-t-2 border-dashed border-forest-500" /> EMI ends Y{tenureYear}
          </span>
        )}
      </div>
    </Card>
  );
}
