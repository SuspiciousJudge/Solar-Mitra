import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { AnimatedNumber } from '@/components/shared/AnimatedNumber';
import { PageTransition } from '@/components/shared/PageTransition';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCountUp } from '@/hooks/useCountUp';
import { formatINR } from '@/utils/format';
import { calculateCO2Impact } from '@/utils/solarCalculator';
import { api, unwrap } from '@/services/api';
import type { DashboardData } from '@/types/dashboard';

const AreaChart = lazy(() => import('recharts').then((m) => ({ default: m.AreaChart })));
const Area = lazy(() => import('recharts').then((m) => ({ default: m.Area as unknown as ComponentType<any> })));
const XAxis = lazy(() => import('recharts').then((m) => ({ default: m.XAxis })));
const YAxis = lazy(() => import('recharts').then((m) => ({ default: m.YAxis })));
const CartesianGrid = lazy(() => import('recharts').then((m) => ({ default: m.CartesianGrid })));
const Tooltip = lazy(() => import('recharts').then((m) => ({ default: m.Tooltip })));
const ResponsiveContainer = lazy(() => import('recharts').then((m) => ({ default: m.ResponsiveContainer })));

interface InverterReading {
  kw: number;
  at: string;
}

function LiveGenerationTile({ applicationId, systemKW }: { applicationId: string; systemKW: number }) {
  const [reading, setReading] = useState<InverterReading | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const host = window.location.hostname;
    const port = import.meta.env.VITE_API_PORT ?? '5000';
    const ws = new WebSocket(`${proto}://${host}:${port}/ws/inverter/${encodeURIComponent(applicationId)}`);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      try { setReading(JSON.parse(e.data) as InverterReading); } catch { /* ignore */ }
    };
    return () => ws.close();
  }, [applicationId]);

  const kw = reading?.kw ?? 0;
  const dailyKwh = systemKW * 5; // rough estimate

  return (
    <Card className="p-5">
      <p className="label-sm text-slate-500">Live generation</p>
      <div className="mt-2 flex items-baseline gap-2">
        <AnimatedNumber value={kw} format={(v) => v.toFixed(2)} className="text-4xl font-extrabold text-forest-800 tabular-nums" duration={0.4} />
        <span className="text-lg font-semibold text-slate-500">kW now</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-forest-50 p-3">
          <p className="text-xl font-extrabold tabular-nums text-forest-900">{dailyKwh.toFixed(1)}</p>
          <p className="text-xs text-slate-500">kWh today</p>
        </div>
        <div className="rounded-xl bg-solar-50 p-3">
          <p className="text-xl font-extrabold tabular-nums text-solar-900">{(dailyKwh * 30).toFixed(0)}</p>
          <p className="text-xs text-slate-500">kWh this month</p>
        </div>
      </div>
    </Card>
  );
}

function CO2Tile({ systemKW, applicationId }: { systemKW: number; applicationId: string }) {
  const impact = calculateCO2Impact(systemKW);
  const kgCO2 = Math.round(impact.estimatedCO2OffsetTonnes * 1000);
  const co2Animated = useCountUp(kgCO2);

  return (
    <Link to={`/consumer/carbon?applicationId=${encodeURIComponent(applicationId)}`}>
      <Card className="cursor-pointer p-5 transition hover:shadow-lift">
        <p className="label-sm text-slate-500">CO₂ offset (annual est.)</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tabular-nums text-forest-800">{Math.round(co2Animated)}</span>
          <span className="text-lg font-semibold text-slate-500">kg CO₂</span>
        </div>
        <p className="mt-1 text-sm text-forest-700">≈ {impact.equivalentTrees} trees planted · tap for certificate</p>
      </Card>
    </Link>
  );
}

export function ConsumerDashboardPage() {
  useDocumentTitle('Solar Dashboard');
  const { application, solarRecommendation } = useConsumer();
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const totalSavings = useCountUp(dashData?.totalSavings ?? 0);

  useEffect(() => {
    if (!application?.id) return;
    unwrap<DashboardData>(api.get(`/dashboard/${encodeURIComponent(application.id)}`))
      .then(setDashData)
      .catch(() => { /* silent on demo */ });
  }, [application?.id]);

  if (!application) {
    return (
      <div className="p-5">
        <Card className="p-5 text-center">
          <p className="font-semibold text-slate-700">No application found.</p>
          <Link to="/consumer/audit" className="mt-2 inline-block text-sm text-forest-700 underline">Start a new audit</Link>
        </Card>
      </div>
    );
  }

  if (application.status !== 'Installed') {
    return (
      <PageTransition className="space-y-4 px-5 py-8">
        <ScreenHeading title="Solar Dashboard" subtitle="Your live generation dashboard" />
        <Card className="p-6 text-center">
          <p className="text-2xl">☀️</p>
          <p className="mt-3 font-semibold text-slate-800">Your dashboard will be ready after installation is complete</p>
          <p className="mt-2 text-sm text-slate-500">Current status: {application.status}</p>
          <Link to="/consumer/track" className="mt-4 inline-block text-sm font-semibold text-forest-700 underline">Track your application →</Link>
        </Card>
      </PageTransition>
    );
  }

  const systemKW = solarRecommendation?.recommendedKW ?? 3;
  const chartData = dashData?.historicalGeneration.map((d, i) => ({
    month: `M${i + 1}`,
    actual: d.savingsINR,
  }));

  return (
    <PageTransition className="space-y-4 px-5 pb-8 pt-5">
      <ScreenHeading title="Solar Dashboard" subtitle={`${systemKW} kW · ${application.id}`} />

      <LiveGenerationTile applicationId={application.id} systemKW={systemKW} />

      {dashData && (
        <Card className="p-5">
          <p className="label-sm text-slate-500">Total savings (30 days)</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums text-forest-900">{formatINR(Math.round(totalSavings))}</p>
          <div className="mt-4 h-36">
            <Suspense fallback={<Skeleton className="h-36 w-full" />}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 2, right: 4, left: 0, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip formatter={(v) => [formatINR(Number(v)), 'Savings']} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="actual" stroke="#177a4e" fill="#dcfce7" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </Suspense>
          </div>
        </Card>
      )}

      <CO2Tile systemKW={systemKW} applicationId={application.id} />
    </PageTransition>
  );
}
