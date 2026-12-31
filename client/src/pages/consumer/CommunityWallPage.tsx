import { useEffect, useState } from 'react';
import { MapPin, Sun, Leaf, Users } from 'lucide-react';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR, formatNumber } from '@/utils/format';
import { getCommunityWall, type CommunityWall } from '@/services/featureServices';
import { STATES } from '@/data/states';

export function CommunityWallPage() {
  useDocumentTitle('Solar Community');
  const { billData } = useConsumer();
  const [wall, setWall] = useState<CommunityWall | null>(null);
  const [state, setState] = useState(billData?.state ?? '');

  useEffect(() => {
    getCommunityWall({ state: state || undefined, limit: 50 }).then(setWall).catch(() => {});
  }, [state]);

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Solar Community" subtitle="Verified installations near you" />

      <select
        value={state}
        onChange={(e) => setState(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
      >
        <option value="">All India</option>
        {[...STATES].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {wall && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-forest-50 p-4 text-center">
              <Users className="mx-auto h-6 w-6 text-forest-600" />
              <p className="mt-1 text-2xl font-extrabold text-forest-900">{wall.totalInstallations}</p>
              <p className="text-xs text-forest-700">Solar Homes</p>
            </Card>
            <Card className="bg-solar-50 p-4 text-center">
              <Sun className="mx-auto h-6 w-6 text-solar-600" />
              <p className="mt-1 text-2xl font-extrabold text-solar-900">{wall.totalKW} kW</p>
              <p className="text-xs text-solar-700">Total Capacity</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-2xl font-extrabold text-slate-900">{formatINR(wall.avgMonthlySavingsINR)}</p>
              <p className="text-xs text-slate-500">Avg Savings/month</p>
            </Card>
            <Card className="p-4 text-center">
              <Leaf className="mx-auto h-6 w-6 text-forest-600" />
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{formatNumber(wall.totalCO2OffsetKg)}</p>
              <p className="text-xs text-slate-500">kg CO₂ offset</p>
            </Card>
          </div>

          <h2 className="font-bold text-slate-800">Recent Installations</h2>

          <div className="space-y-3">
            {wall.posts.map((post) => (
              <Card key={post.postId} className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{post.city}, {post.state}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{post.monthsSinceInstall} month{post.monthsSinceInstall !== 1 ? 's' : ''} ago</p>
                  </div>
                  <span className="rounded-full bg-forest-100 px-2 py-0.5 text-xs font-semibold text-forest-700">Verified</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <p className="text-sm font-bold">{post.systemKW} kW</p>
                    <p className="text-[10px] text-slate-500">System</p>
                  </div>
                  <div className="rounded-lg bg-forest-50 p-2">
                    <p className="text-sm font-bold text-forest-800">{formatINR(post.monthlySavingsINR)}</p>
                    <p className="text-[10px] text-slate-500">Saves/mo</p>
                  </div>
                  <div className="rounded-lg bg-solar-50 p-2">
                    <p className="text-sm font-bold text-solar-800">{post.co2OffsetKg} kg</p>
                    <p className="text-[10px] text-slate-500">CO₂ saved</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {wall.posts.length === 0 && (
            <Card className="p-6 text-center">
              <p className="text-4xl">🏘️</p>
              <p className="mt-3 font-semibold text-slate-700">No installations yet in this area</p>
              <p className="mt-1 text-sm text-slate-500">Be the first in your neighbourhood to go solar!</p>
            </Card>
          )}
        </>
      )}
    </PageTransition>
  );
}
