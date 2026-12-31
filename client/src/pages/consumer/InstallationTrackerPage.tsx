import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Circle, Clock, MapPin, Phone, User } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { api, unwrap } from '@/services/api';
import type { Application, TimelineEvent } from '@/types';

const INSTALLATION_STEPS = [
  { key: 'Submitted', label: 'Application Submitted', icon: '📋' },
  { key: 'Pending Verification', label: 'Document Verification', icon: '🔍' },
  { key: 'Approved', label: 'Application Approved', icon: '✅' },
  { key: 'Loan Sanctioned', label: 'Loan Sanctioned', icon: '🏦' },
  { key: 'Loan Disbursed', label: 'Loan Disbursed', icon: '💰' },
  { key: 'Installation Scheduled', label: 'Installation Scheduled', icon: '📅' },
  { key: 'Installed', label: 'Panels Installed', icon: '☀️' },
  { key: 'Net Meter Commissioned', label: 'Net Meter Live', icon: '⚡' },
  { key: 'Subsidy Claimed', label: 'Subsidy Claimed', icon: '📄' },
  { key: 'Subsidy Credited', label: 'Subsidy Credited', icon: '💸' },
  { key: 'Completed', label: 'Completed', icon: '🎉' },
];

function getStepIndex(status: string): number {
  const idx = INSTALLATION_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function StepTimeline({ currentStatus, timeline }: { currentStatus: string; timeline: TimelineEvent[] }) {
  const currentIdx = getStepIndex(currentStatus);
  const timelineMap = new Map<string, TimelineEvent>(timeline.map((e) => [e.status, e]));

  return (
    <div className="relative ml-4">
      {INSTALLATION_STEPS.map((step, i) => {
        const event = timelineMap.get(step.key);
        const isCompleted = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isFuture = i > currentIdx;

        return (
          <div key={step.key} className="relative flex gap-4 pb-8 last:pb-0">
            {i < INSTALLATION_STEPS.length - 1 && (
              <div className={`absolute left-[15px] top-10 h-full w-0.5 ${isCompleted ? 'bg-forest-500' : 'bg-slate-200'}`} />
            )}
            <div className="relative z-10 flex-shrink-0">
              {isCompleted ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-500 text-white">
                  <Check className="h-4 w-4" />
                </div>
              ) : isCurrent ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-forest-500 bg-forest-50">
                  <Circle className="h-3 w-3 fill-forest-500 text-forest-500" />
                </div>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white">
                  <Circle className="h-3 w-3 text-slate-300" />
                </div>
              )}
            </div>
            <div className={`flex-1 rounded-xl p-3 ${isCurrent ? 'bg-forest-50 ring-1 ring-forest-200' : ''}`}>
              <div className="flex items-center gap-2">
                <span>{step.icon}</span>
                <span className={`text-sm font-semibold ${isFuture ? 'text-slate-400' : 'text-slate-800'}`}>{step.label}</span>
              </div>
              {event && (
                <div className="mt-1 text-xs text-slate-500">
                  <span>{new Date(event.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  {event.note && <span className="ml-2">· {event.note}</span>}
                  {event.byName && <span className="ml-2">· by {event.byName}</span>}
                </div>
              )}
              {isCurrent && !event && (
                <div className="mt-1 flex items-center gap-1 text-xs text-forest-700">
                  <Clock className="h-3 w-3" /> In progress
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function InstallationTrackerPage() {
  useDocumentTitle('Installation Tracker');
  const { application: contextApp } = useConsumer();
  const [app, setApp] = useState<Application | null>(null);

  useEffect(() => {
    if (!contextApp?.id) return;
    unwrap<{ id: string; applicantFirstName: string; systemKW: number; vendorName?: string; status: string; timeline: TimelineEvent[]; createdAt: string; updatedAt: string }>(
      api.get(`/applications/${encodeURIComponent(contextApp.id)}/track`),
    ).then((data) => {
      setApp({
        ...contextApp,
        status: data.status as Application['status'],
        timeline: data.timeline,
        vendorName: data.vendorName,
        systemKW: data.systemKW ?? contextApp.systemKW ?? 3,
      } as Application);
    }).catch(() => {
      if (contextApp) setApp(contextApp as unknown as Application);
    });
  }, [contextApp]);

  if (!contextApp) {
    return (
      <div className="p-5">
        <Card className="p-5 text-center">
          <p className="font-semibold text-slate-700">No application found.</p>
          <Link to="/consumer/audit" className="mt-2 inline-block text-sm text-forest-700 underline">Start a new audit</Link>
        </Card>
      </div>
    );
  }

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Installation Tracker" subtitle="Track your solar journey in real-time" />

      <Card className="p-5">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600"><User className="h-4 w-4" /> {app?.applicantName ?? (contextApp as any).applicantName ?? '—'}</div>
          <div className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4" /> {app?.location ?? '—'}</div>
          <div className="flex items-center gap-2 text-slate-600">☀️ {app?.systemKW ?? contextApp.systemKW ?? '—'} kW</div>
          {app?.vendorName && <div className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4" /> {app.vendorName}</div>}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-bold text-slate-900">Installation Progress</h2>
        <StepTimeline currentStatus={app?.status ?? contextApp.status ?? 'Pending Verification'} timeline={app?.timeline ?? []} />
      </Card>

      <Card className="bg-solar-50 p-4">
        <p className="text-xs text-solar-900">
          Status updates are synced automatically. Your installer and SolarMitra team can update progress at each stage.
          Contact your vendor or SolarMitra support if a step seems delayed beyond the expected timeline.
        </p>
      </Card>
    </PageTransition>
  );
}
