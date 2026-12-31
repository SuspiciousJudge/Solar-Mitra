import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Sun, Leaf, Home } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR, formatNumber } from '@/utils/format';
import { getSocietyDashboard, type SocietyDashboard } from '@/services/featureServices';

export function SocietyDashboardPage() {
  useDocumentTitle('Society Dashboard');
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [data, setData] = useState<SocietyDashboard | null>(null);
  const [input, setInput] = useState(code);

  const load = (c: string) => {
    if (!c) return;
    getSocietyDashboard(c).then(setData).catch(() => setData(null));
  };

  useEffect(() => { if (code) load(code); }, [code]);

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Society Dashboard" subtitle="Your housing society's solar impact" />

      {!data && (
        <Card className="p-5 space-y-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder="Enter group/society code"
            maxLength={6}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-xl tracking-widest text-center"
          />
          <Button variant="primary" size="xl" className="w-full" onClick={() => setCode(input)}>
            View Dashboard
          </Button>
        </Card>
      )}

      {data && (
        <>
          <Card className="bg-gradient-to-br from-forest-700 to-forest-900 p-6 text-white">
            <h2 className="text-lg font-bold">{data.groupName}</h2>
            <p className="text-sm text-forest-200">Code: {data.groupCode}</p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-3xl font-extrabold">{data.totalMembers}</p>
                <p className="text-xs text-forest-200">Total Members</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold">{data.installedCount}</p>
                <p className="text-xs text-forest-200">Installed</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 text-center">
              <Sun className="mx-auto h-6 w-6 text-solar-500" />
              <p className="mt-1 text-2xl font-extrabold text-solar-800">{data.totalKW} kW</p>
              <p className="text-xs text-slate-500">Total Capacity</p>
            </Card>
            <Card className="p-4 text-center">
              <Home className="mx-auto h-6 w-6 text-forest-500" />
              <p className="mt-1 text-2xl font-extrabold text-forest-800">{formatINR(data.perFlatSavingsINR)}</p>
              <p className="text-xs text-slate-500">Avg Savings/flat</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-2xl font-extrabold text-slate-800">{formatINR(data.totalMonthlySavingsINR)}</p>
              <p className="text-xs text-slate-500">Society Savings/mo</p>
            </Card>
            <Card className="p-4 text-center">
              <Leaf className="mx-auto h-6 w-6 text-forest-500" />
              <p className="mt-1 text-xl font-extrabold text-forest-800">{data.totalCO2OffsetTonnes}t CO₂</p>
              <p className="text-xs text-slate-500">{formatNumber(data.equivalentTrees)} trees</p>
            </Card>
          </div>

          <Card className="p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900"><Users className="h-4 w-4" /> Members</h3>
            <div className="space-y-2">
              {data.members.map((m) => (
                <div key={m.applicationId} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.systemKW} kW · {m.status}</p>
                  </div>
                  <span className="text-sm font-bold text-forest-700">{formatINR(m.monthlySavings)}/mo</span>
                </div>
              ))}
            </div>
          </Card>

          <Button variant="outline" className="w-full" onClick={() => { setData(null); setCode(''); setInput(''); }}>
            View Another Society
          </Button>
        </>
      )}
    </PageTransition>
  );
}
