import { useEffect, useState } from 'react';
import { Copy, Gift, Users, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { createReferral, getReferralStats, type ReferralStats } from '@/services/featureServices';

export function ReferralPage() {
  useDocumentTitle('Refer & Earn');
  const { application, billData } = useConsumer();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(false);
  const phone = billData?.consumerNumber ?? '';

  useEffect(() => {
    if (!phone) return;
    getReferralStats(phone).then(setStats).catch(() => {});
  }, [phone]);

  const handleGenerate = async () => {
    if (!phone || !application?.id) { toast.error('Application required'); return; }
    setLoading(true);
    try {
      await createReferral(phone, application.id, billData?.consumerName ?? 'User');
      const updated = await getReferralStats(phone);
      setStats(updated);
      toast.success('Referral code created!');
    } catch { toast.error('Failed to create referral'); }
    finally { setLoading(false); }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied!`);
    } catch { toast.message(code); }
  };

  const shareWhatsApp = (code: string) => {
    const text = encodeURIComponent(`I saved money with rooftop solar! Use my referral code ${code} on SolarMitra to get started. ☀️`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Refer & Earn" subtitle="Share solar, earn rewards" />

      <Card className="bg-gradient-to-br from-solar-100 to-forest-50 p-6 text-center">
        <Gift className="mx-auto h-12 w-12 text-solar-600" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Refer Your Neighbours</h2>
        <p className="mt-1 text-sm text-slate-600">Share your referral code. When they install solar, you both earn carbon credits!</p>
      </Card>

      {stats?.activeCode ? (
        <>
          <Card className="p-5 text-center">
            <p className="text-xs font-semibold text-slate-500">Your Referral Code</p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-4xl font-extrabold tracking-widest text-forest-900">{stats.activeCode}</span>
              <Button variant="outline" size="sm" onClick={() => copyCode(stats.activeCode!)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="solar" size="xl" onClick={() => shareWhatsApp(stats.activeCode!)}>
              <Share2 className="h-4 w-4" /> WhatsApp
            </Button>
            <Button variant="outline" size="xl" onClick={() => copyCode(stats.activeCode!)}>
              <Copy className="h-4 w-4" /> Copy Link
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Card className="p-3 text-center">
              <p className="text-2xl font-extrabold text-forest-800">{stats.totalReferred}</p>
              <p className="text-xs text-slate-500">Referred</p>
            </Card>
            <Card className="p-3 text-center">
              <p className="text-2xl font-extrabold text-solar-800">{stats.totalCredits}</p>
              <p className="text-xs text-slate-500">Credits Earned</p>
            </Card>
            <Card className="p-3 text-center">
              <Users className="mx-auto h-6 w-6 text-forest-600" />
              <p className="text-xs text-slate-500">Active</p>
            </Card>
          </div>

          {stats.referrals.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 font-bold text-slate-800">Your Referrals</h3>
              <div className="space-y-2">
                {stats.referrals.map((r) => (
                  <div key={r.code} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{r.refereeName || 'Pending'}</p>
                      <p className="text-xs text-slate-500">Code: {r.code}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${r.status === 'rewarded' ? 'bg-forest-100 text-forest-700' : r.status === 'used' ? 'bg-solar-100 text-solar-700' : 'bg-slate-100 text-slate-500'}`}>
                      {r.status === 'rewarded' ? `+${r.rewardCredits} credits` : r.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      ) : (
        <Button variant="primary" size="xl" className="w-full" loading={loading} onClick={handleGenerate}>
          Generate My Referral Code
        </Button>
      )}
    </PageTransition>
  );
}
