import { useEffect, useState } from 'react';
import { ExternalLink, Check, Filter } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { listAllSchemes, checkEligibility, type SchemeInfo } from '@/services/featureServices';
import { STATES } from '@/data/states';

export function SchemeAggregatorPage() {
  useDocumentTitle('Government Schemes');
  const { billData } = useConsumer();
  const [schemes, setSchemes] = useState<SchemeInfo[]>([]);
  const [state, setState] = useState(billData?.state ?? '');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  useEffect(() => {
    if (eligibleOnly && state) {
      checkEligibility({ state }).then((r) => setSchemes(r.schemes)).catch(() => {});
    } else {
      listAllSchemes({ state: state || undefined }).then((r) => setSchemes(r.schemes)).catch(() => {});
    }
  }, [state, eligibleOnly]);

  const central = schemes.filter((s) => s.level === 'central');
  const stateSchemes = schemes.filter((s) => s.level === 'state');

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Government Schemes" subtitle="All solar subsidies & incentives in one place" />

      <Card className="bg-forest-50 p-4">
        <p className="text-sm text-forest-800">
          <strong>{schemes.length} schemes</strong> available{state ? ` for ${state}` : ' across India'}.
          We track central and state subsidies, agricultural schemes, and green energy incentives.
        </p>
      </Card>

      <div className="flex gap-3">
        <select value={state} onChange={(e) => setState(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
          <option value="">All States</option>
          {[...STATES].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <Button variant={eligibleOnly ? 'primary' : 'outline'} size="sm" onClick={() => setEligibleOnly(!eligibleOnly)}>
          <Filter className="h-3.5 w-3.5" /> Eligible
        </Button>
      </div>

      {central.length > 0 && (
        <section>
          <h2 className="mb-3 font-bold text-slate-900">Central Government Schemes</h2>
          <div className="space-y-3">
            {central.map((s) => (
              <SchemeCard key={s.id} scheme={s} />
            ))}
          </div>
        </section>
      )}

      {stateSchemes.length > 0 && (
        <section>
          <h2 className="mb-3 font-bold text-slate-900">State Schemes</h2>
          <div className="space-y-3">
            {stateSchemes.map((s) => (
              <SchemeCard key={s.id} scheme={s} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}

function SchemeCard({ scheme }: { scheme: SchemeInfo }) {
  const [open, setOpen] = useState(false);

  const categoryLabels: Record<string, string> = {
    residential_rooftop: 'Residential Rooftop',
    agriculture_grid: 'Agriculture (Grid)',
    agriculture_pump: 'Agriculture (Pump)',
    commercial: 'Commercial/Industrial',
  };

  return (
    <Card className={`p-4 ${scheme.applicable ? 'ring-1 ring-forest-200' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${scheme.level === 'central' ? 'bg-blue-100 text-blue-700' : 'bg-solar-100 text-solar-700'}`}>
              {scheme.level === 'central' ? 'Central' : scheme.state}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{categoryLabels[scheme.category] ?? scheme.category}</span>
          </div>
          <h3 className="mt-2 font-semibold text-slate-900">{scheme.name}</h3>
          <p className="mt-1 text-sm font-bold text-forest-700">{scheme.benefit}</p>
        </div>
        {scheme.applicable && <Check className="h-5 w-5 text-forest-500" />}
      </div>

      <button type="button" onClick={() => setOpen(!open)} className="mt-2 text-xs font-semibold text-forest-700 underline">
        {open ? 'Hide details' : 'View eligibility'}
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          <div>
            <p className="text-xs font-semibold text-slate-600">Eligibility</p>
            <ul className="mt-1 space-y-1">
              {scheme.eligibility.map((e, i) => (
                <li key={i} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Check className="h-3 w-3 text-forest-500" /> {e}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-slate-400">Last verified: {scheme.lastVerified}</p>
          {scheme.url && (
            <a href={scheme.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 underline">
              Official website <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </Card>
  );
}
