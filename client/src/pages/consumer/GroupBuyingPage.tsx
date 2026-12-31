import { useState } from 'react';
import { Copy, Users } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { api, unwrap } from '@/services/api';

interface GroupView {
  code: string;
  name: string;
  pinCode: string;
  targetSize: number;
  memberCount: number;
  discountPercent: number;
  nextTierAt: number | null;
  createdAt: string;
}

function discountColor(pct: number): string {
  if (pct >= 15) return 'text-forest-700';
  if (pct >= 10) return 'text-forest-600';
  if (pct >= 5) return 'text-solar-700';
  return 'text-slate-500';
}

function DiscountTiers({ memberCount, targetSize }: { memberCount: number; targetSize: number }) {
  const tiers = [
    { min: 5, max: 7, pct: 5 },
    { min: 8, max: 11, pct: 10 },
    { min: 12, max: 20, pct: 15 },
  ];
  const currentTier = [...tiers].reverse().find((t: { min: number; max: number; pct: number }) => memberCount >= t.min);
  const nextTier = tiers.find((t) => memberCount < t.min);
  const progress = nextTier ? memberCount / nextTier.min : 1;

  return (
    <div className="space-y-3">
      <p className="label-sm text-slate-500">Group discount</p>
      <div className="space-y-2">
        {tiers.map((tier) => (
          <div key={tier.pct} className={`flex items-center justify-between rounded-xl p-3 ${currentTier?.pct === tier.pct ? 'bg-forest-50 ring-1 ring-forest-200' : 'bg-slate-50'}`}>
            <span className="text-sm font-semibold text-slate-700">{tier.min}–{tier.max} members</span>
            <span className={`text-base font-extrabold ${discountColor(tier.pct)}`}>{tier.pct}% off</span>
          </div>
        ))}
      </div>
      {nextTier && (
        <div>
          <p className="text-xs text-slate-500 mb-1">{memberCount} of {nextTier.min} needed for {nextTier.pct}% discount</p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-forest-600 transition-[width] duration-500" style={{ width: `${Math.min(100, progress * 100)}%` }} />
          </div>
        </div>
      )}
      {!nextTier && <p className="text-sm font-bold text-forest-700">🎉 Maximum discount unlocked!</p>}
      <p className="text-xs text-slate-400">Target group size: {targetSize} members</p>
    </div>
  );
}

export function GroupBuyingPage() {
  useDocumentTitle('Group Buying');
  const { application } = useConsumer();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [loading, setLoading] = useState(false);
  const [group, setGroup] = useState<GroupView | null>(null);

  // Create form state
  const [createName, setCreateName] = useState('');
  const [createPin, setCreatePin] = useState('');
  const [createSize, setCreateSize] = useState(10);

  // Join form state
  const [joinCode, setJoinCode] = useState('');

  const handleCreate = async () => {
    if (!createName || !createPin) { toast.error('Name and PIN code are required'); return; }
    setLoading(true);
    try {
      const result = await unwrap<GroupView>(api.post('/groups', {
        name: createName,
        pinCode: createPin,
        targetSize: createSize,
        applicationId: application?.id,
      }));
      setGroup(result);
      toast.success('Pool created!');
    } catch {
      toast.error('Failed to create pool');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode) { toast.error('Enter a pool code'); return; }
    setLoading(true);
    try {
      const result = await unwrap<GroupView>(api.post(`/groups/${joinCode.toUpperCase()}/join`, {
        applicationId: application?.id,
      }));
      setGroup(result);
      toast.success('Joined pool!');
    } catch {
      toast.error('Pool not found');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} ✓`);
    } catch {
      toast.message(code);
    }
  };

  const whatsappShare = (g: GroupView) => {
    const text = encodeURIComponent(`Join my solar group "${g.name}" and save ${g.discountPercent}% more. Code: ${g.code} ☀️`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Group Buying" subtitle="Pool with neighbours to unlock better rates" />

      {group ? (
        <>
          <Card className="p-5">
            <p className="label-sm text-slate-500">Pool code</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="font-mono text-4xl font-extrabold tracking-widest text-forest-900">{group.code}</span>
              <Button variant="outline" size="sm" onClick={() => copyCode(group.code)}>
                <Copy className="h-4 w-4" /> Copy
              </Button>
            </div>
            <p className="mt-1 text-sm text-slate-600">{group.name} · {group.pinCode}</p>
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-forest-600" />
              <span className="font-bold text-slate-900">{group.memberCount} member{group.memberCount !== 1 ? 's' : ''}</span>
              <span className="text-slate-500">/ {group.targetSize} target</span>
            </div>
            <DiscountTiers memberCount={group.memberCount} targetSize={group.targetSize} />
          </Card>

          <Button
            variant="solar"
            size="xl"
            className="w-full"
            onClick={() => whatsappShare(group)}
          >
            Share on WhatsApp
          </Button>
        </>
      ) : (
        <>
          <div className="flex gap-1 rounded-2xl bg-slate-100 p-1">
            {(['create', 'join'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${tab === t ? 'bg-white text-forest-800 shadow-sm' : 'text-slate-500'}`}
              >
                {t === 'create' ? 'Create a Pool' : 'Join a Pool'}
              </button>
            ))}
          </div>

          {tab === 'create' ? (
            <Card className="p-5">
              <div className="space-y-4">
                <DiscountTiers memberCount={1} targetSize={createSize} />
                <div>
                  <label className="label-sm text-slate-600" htmlFor="colony-name">Colony / Society name</label>
                  <input
                    id="colony-name"
                    type="text"
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="e.g. Sunshine Apartments"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-400/30"
                  />
                </div>
                <div>
                  <label className="label-sm text-slate-600" htmlFor="pin-code">PIN code</label>
                  <input
                    id="pin-code"
                    type="text"
                    value={createPin}
                    onChange={(e) => setCreatePin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit PIN"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-400/30"
                  />
                </div>
                <div>
                  <label className="label-sm text-slate-600" htmlFor="target-size">
                    Target group size: <strong>{createSize}</strong>
                  </label>
                  <input
                    id="target-size"
                    type="range"
                    min={5}
                    max={20}
                    value={createSize}
                    onChange={(e) => setCreateSize(Number(e.target.value))}
                    className="sm-range mt-2 w-full"
                    style={{ '--fill': `${((createSize - 5) / 15) * 100}%` } as React.CSSProperties}
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>5</span><span>20</span>
                  </div>
                </div>
                <Button size="xl" className="w-full" loading={loading} onClick={handleCreate}>
                  Create Pool
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <div className="space-y-4">
                <div>
                  <label className="label-sm text-slate-600" htmlFor="pool-code">Pool code</label>
                  <input
                    id="pool-code"
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                    placeholder="e.g. AB3X7K"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-xl tracking-widest focus:border-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-400/30"
                    maxLength={6}
                  />
                </div>
                <Button size="xl" className="w-full" loading={loading} onClick={handleJoin}>
                  Join Pool
                </Button>
              </div>
            </Card>
          )}
        </>
      )}
    </PageTransition>
  );
}
