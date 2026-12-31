import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Download, Share2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCountUp } from '@/hooks/useCountUp';
import { formatINR, formatNumber } from '@/utils/format';
import { getAnnualReport, type AnnualReport } from '@/services/featureServices';

const AreaChart = lazy(() => import('recharts').then((m) => ({ default: m.AreaChart })));
const Area = lazy(() => import('recharts').then((m) => ({ default: m.Area as unknown as ComponentType<any> })));
const BarChart = lazy(() => import('recharts').then((m) => ({ default: m.BarChart })));
const Bar = lazy(() => import('recharts').then((m) => ({ default: m.Bar as unknown as ComponentType<any> })));
const XAxis = lazy(() => import('recharts').then((m) => ({ default: m.XAxis })));
const YAxis = lazy(() => import('recharts').then((m) => ({ default: m.YAxis })));
const CartesianGrid = lazy(() => import('recharts').then((m) => ({ default: m.CartesianGrid })));
const Tooltip = lazy(() => import('recharts').then((m) => ({ default: m.Tooltip })));
const ResponsiveContainer = lazy(() => import('recharts').then((m) => ({ default: m.ResponsiveContainer })));

export function AnnualReportPage() {
  useDocumentTitle('Annual Solar Report');
  const { application } = useConsumer();
  const [report, setReport] = useState<AnnualReport | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const totalSavings = useCountUp(report?.totalSavingsINR ?? 0);
  const co2 = useCountUp(report?.co2OffsetKg ?? 0);

  useEffect(() => {
    if (!application?.id) return;
    getAnnualReport(application.id).then(setReport).catch(() => {});
  }, [application?.id]);

  useEffect(() => {
    if (!report || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, 500);
    grad.addColorStop(0, '#0f402e');
    grad.addColorStop(1, '#063020');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SolarMitra', 36, 50);
    ctx.fillStyle = '#86efac';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Annual Solar Report ${report.reportYear}`, 36, 72);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(formatINR(report.totalSavingsINR), 450, 180);
    ctx.fillStyle = '#86efac';
    ctx.font = '18px sans-serif';
    ctx.fillText('Total Savings', 450, 210);

    ctx.fillStyle = '#d1fae5';
    ctx.font = '16px sans-serif';
    ctx.fillText(`${formatNumber(report.totalGenerationKwh)} kWh generated · ${formatNumber(report.co2OffsetKg)} kg CO₂ offset · ${report.equivalentTrees} trees`, 450, 270);
    ctx.fillText(`${report.systemKW} kW system · ${report.monthsSinceInstall} months`, 450, 300);

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Breakeven: ${report.breakEvenProgress}% complete`, 450, 370);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('#SolarMitra', 864, 470);
  }, [report]);

  const downloadReport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `SolarMitra-Report-${report?.reportYear ?? new Date().getFullYear()}.png`;
    a.click();
  }, [report]);

  const shareReport = useCallback(async () => {
    if (!report) return;
    const text = `My solar system saved ${formatINR(report.totalSavingsINR)} and offset ${formatNumber(report.co2OffsetKg)} kg CO₂ this year! ☀️🌱 #SolarMitra`;
    try { await navigator.clipboard.writeText(text); toast.success('Copied!'); }
    catch { toast.message(text); }
  }, [report]);

  if (!report) return (
    <PageTransition className="p-5">
      <Card className="p-6 text-center">
        <p className="text-4xl">📊</p>
        <p className="mt-3 font-semibold text-slate-700">Annual report will be available after installation</p>
      </Card>
    </PageTransition>
  );

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title={`${report.reportYear} Solar Report`} subtitle={`${report.applicantName} · ${report.systemKW} kW system`} />

      <canvas ref={canvasRef} width={900} height={500} className="hidden" />

      <Card className="bg-gradient-to-br from-forest-700 to-forest-900 p-6 text-white">
        <p className="text-sm text-forest-200">Total Savings</p>
        <p className="mt-1 text-4xl font-extrabold tabular-nums">{formatINR(Math.round(totalSavings))}</p>
        <p className="mt-2 text-sm text-forest-200">{report.monthsSinceInstall} months since installation</p>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3 text-center">
          <p className="text-xl font-extrabold text-forest-800">{formatNumber(report.totalGenerationKwh)}</p>
          <p className="text-xs text-slate-500">kWh generated</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xl font-extrabold text-solar-800">{formatNumber(Math.round(co2))}</p>
          <p className="text-xs text-slate-500">kg CO₂ offset</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xl font-extrabold text-slate-800">{report.equivalentTrees}</p>
          <p className="text-xs text-slate-500">trees equivalent</p>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-2 font-bold text-slate-900">Breakeven Progress</h3>
        <div className="flex items-center justify-between text-sm">
          <span>System cost: {formatINR(report.netCostINR)}</span>
          <span className="font-bold text-forest-700">{report.breakEvenProgress}%</span>
        </div>
        <div className="mt-2 h-4 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-forest-400 to-forest-600 transition-all" style={{ width: `${report.breakEvenProgress}%` }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {report.breakEvenProgress >= 100 ? 'You have broken even! Pure savings from here.' : `${report.breakEvenMonths - report.monthsSinceInstall} months to breakeven at current rate`}
        </p>
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 font-bold text-slate-900">Monthly Savings</h3>
        <div className="h-48">
          <Suspense fallback={<Skeleton className="h-48 w-full" />}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.monthlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <YAxis hide />
                <Tooltip formatter={(v) => [formatINR(Number(v)), 'Savings']} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="savingsINR" stroke="#177a4e" fill="#dcfce7" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Suspense>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 font-bold text-slate-900">Monthly Generation</h3>
        <div className="h-48">
          <Suspense fallback={<Skeleton className="h-48 w-full" />}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.monthlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <YAxis hide />
                <Tooltip formatter={(v) => [`${Number(v)} kWh`, 'Generation']} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="generationKwh" fill="#eab308" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Suspense>
        </div>
      </Card>

      <Card className="bg-forest-50 p-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-forest-600" />
          <span className="font-bold text-forest-800">Projected Annual: {formatINR(report.projectedAnnualSavingsINR)}</span>
        </div>
        <p className="mt-1 text-xs text-forest-700">Based on {formatNumber(report.projectedAnnualGenerationKwh)} kWh expected generation</p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" onClick={downloadReport}><Download className="h-4 w-4" /> Download</Button>
        <Button variant="outline" onClick={shareReport}><Share2 className="h-4 w-4" /> Share</Button>
      </div>
    </PageTransition>
  );
}
