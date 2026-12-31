import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { Plus, TrendingUp, TrendingDown, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR } from '@/utils/format';
import { addBillEntry, getBillAnalysis, type BillAnalysis } from '@/services/featureServices';

const BarChart = lazy(() => import('recharts').then((m) => ({ default: m.BarChart })));
const Bar = lazy(() => import('recharts').then((m) => ({ default: m.Bar as unknown as ComponentType<any> })));
const XAxis = lazy(() => import('recharts').then((m) => ({ default: m.XAxis })));
const YAxis = lazy(() => import('recharts').then((m) => ({ default: m.YAxis })));
const CartesianGrid = lazy(() => import('recharts').then((m) => ({ default: m.CartesianGrid })));
const Tooltip = lazy(() => import('recharts').then((m) => ({ default: m.Tooltip })));
const ResponsiveContainer = lazy(() => import('recharts').then((m) => ({ default: m.ResponsiveContainer })));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function BillPatternPage() {
  useDocumentTitle('Bill Pattern Intelligence');
  const { billData } = useConsumer();
  const [data, setData] = useState<BillAnalysis | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [units, setUnits] = useState('');
  const [amount, setAmount] = useState('');
  const phone = billData?.consumerNumber ?? '';

  const load = () => {
    if (!phone) return;
    getBillAnalysis(phone).then(setData).catch(() => {});
  };

  useEffect(load, [phone]);

  const handleAdd = async () => {
    if (!phone || !units || !amount) { toast.error('All fields required'); return; }
    try {
      await addBillEntry({ phone, state: billData?.state ?? '', discom: billData?.discom, month, year, units: Number(units), amountINR: Number(amount) });
      toast.success('Bill entry added!');
      setShowAdd(false);
      setUnits('');
      setAmount('');
      load();
    } catch { toast.error('Failed to add entry'); }
  };

  const analysis = data?.analysis;
  const chartData = data?.entries.map((e) => ({ name: `${e.month.slice(0, 3)} ${String(e.year).slice(2)}`, units: e.units, amount: e.amountINR }));

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Bill Pattern Intelligence" subtitle="Understand your electricity usage patterns" />

      <Button variant="outline" className="w-full" onClick={() => setShowAdd(!showAdd)}>
        <Plus className="h-4 w-4" /> Add Bill Entry
      </Button>

      {showAdd && (
        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </div>
          <input type="number" value={units} onChange={(e) => setUnits(e.target.value)} placeholder="Units consumed (kWh)" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Bill amount (₹)" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <div className="flex gap-2">
            <Button variant="primary" onClick={handleAdd}>Add</Button>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {analysis && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-slate-500">Avg Monthly Bill</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{formatINR(analysis.avgAmount)}</p>
              <p className="text-xs text-slate-500">{analysis.avgUnits} kWh/month</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">Avg Rate</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{formatINR(analysis.avgRate)}/kWh</p>
              <p className="text-xs text-slate-500">{analysis.totalMonths} months tracked</p>
            </Card>
          </div>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Peak Usage</p>
                <p className="text-sm font-bold text-red-700">{analysis.peakMonth.month}: {analysis.peakMonth.units} kWh</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Lowest Usage</p>
                <p className="text-sm font-bold text-forest-700">{analysis.lowMonth.month}: {analysis.lowMonth.units} kWh</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 font-bold text-slate-800">Seasonal Pattern</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-red-50 p-3">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-semibold text-red-700">Summer</span>
                </div>
                <p className="mt-1 text-lg font-extrabold text-red-800">{analysis.summerAvgUnits} kWh</p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3">
                <div className="flex items-center gap-1.5">
                  <TrendingDown className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-700">Winter</span>
                </div>
                <p className="mt-1 text-lg font-extrabold text-blue-800">{analysis.winterAvgUnits} kWh</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">Seasonal variation: {analysis.seasonalVariation} kWh ({analysis.seasonalVariation > 0 ? 'summer heavy — solar ideal' : 'even usage'})</p>
          </Card>

          {analysis.yearOverYearChangePercent !== null && (
            <Card className={`p-4 ${analysis.yearOverYearChangePercent > 0 ? 'bg-red-50' : 'bg-forest-50'}`}>
              <p className="text-sm">
                <span className="font-bold">{analysis.yearOverYearChangePercent > 0 ? '📈' : '📉'} Year-over-year: </span>
                <span className={analysis.yearOverYearChangePercent > 0 ? 'text-red-700' : 'text-forest-700'}>
                  {analysis.yearOverYearChangePercent > 0 ? '+' : ''}{analysis.yearOverYearChangePercent}%
                </span>
              </p>
            </Card>
          )}

          <Card className="bg-forest-50 p-4">
            <div className="flex items-center gap-2">
              <Sun className="h-5 w-5 text-solar-600" />
              <span className="font-bold text-forest-800">Best month to install: {analysis.bestInstallMonth}</span>
            </div>
            <p className="mt-1 text-xs text-forest-700">Your highest consumption month = highest savings potential from solar</p>
          </Card>

          {chartData && chartData.length > 0 && (
            <Card className="p-4">
              <h3 className="mb-3 font-bold text-slate-800">Usage Trend</h3>
              <div className="h-48">
                <Suspense fallback={<Skeleton className="h-48 w-full" />}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <YAxis hide />
                      <Tooltip formatter={(v, name) => [name === 'amount' ? formatINR(Number(v)) : `${Number(v)} kWh`, name === 'amount' ? 'Bill' : 'Units']} />
                      <Bar dataKey="units" fill="#177a4e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Suspense>
              </div>
            </Card>
          )}
        </>
      )}

      {!analysis && data?.message && (
        <Card className="p-6 text-center">
          <p className="text-4xl">📊</p>
          <p className="mt-3 font-semibold text-slate-700">{data.message}</p>
          <p className="mt-1 text-sm text-slate-500">Add your past electricity bills to unlock detailed analysis.</p>
        </Card>
      )}
    </PageTransition>
  );
}
