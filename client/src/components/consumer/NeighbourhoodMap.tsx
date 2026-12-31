import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useConsumer } from '@/context/ConsumerContext';
import { formatINR } from '@/utils/format';
import { api, unwrap } from '@/services/api';
import type { RegionalPoint } from '@/types';

interface TooltipState {
  x: number;
  y: number;
  state: string;
  installations: number;
  avgSavings: number;
}

// Simplified India state path approximations (centroid-based circles for now;
// real path data would be much larger — this gives a readable choropleth).
const STATE_CIRCLES: { code: string; name: string; cx: number; cy: number; r: number }[] = [
  { code: 'RJ', name: 'Rajasthan', cx: 155, cy: 155, r: 32 },
  { code: 'GJ', name: 'Gujarat', cx: 118, cy: 190, r: 24 },
  { code: 'MH', name: 'Maharashtra', cx: 155, cy: 230, r: 28 },
  { code: 'MP', name: 'Madhya Pradesh', cx: 200, cy: 185, r: 28 },
  { code: 'UP', name: 'Uttar Pradesh', cx: 230, cy: 150, r: 28 },
  { code: 'HR', name: 'Haryana', cx: 195, cy: 118, r: 16 },
  { code: 'PB', name: 'Punjab', cx: 175, cy: 100, r: 14 },
  { code: 'HP', name: 'Himachal Pradesh', cx: 200, cy: 92, r: 12 },
  { code: 'UK', name: 'Uttarakhand', cx: 225, cy: 108, r: 12 },
  { code: 'DL', name: 'Delhi', cx: 205, cy: 130, r: 8 },
  { code: 'BR', name: 'Bihar', cx: 268, cy: 158, r: 20 },
  { code: 'JH', name: 'Jharkhand', cx: 272, cy: 190, r: 16 },
  { code: 'WB', name: 'West Bengal', cx: 295, cy: 185, r: 18 },
  { code: 'OD', name: 'Odisha', cx: 272, cy: 220, r: 18 },
  { code: 'CG', name: 'Chhattisgarh', cx: 235, cy: 215, r: 20 },
  { code: 'TG', name: 'Telangana', cx: 210, cy: 255, r: 18 },
  { code: 'AP', name: 'Andhra Pradesh', cx: 220, cy: 285, r: 20 },
  { code: 'KA', name: 'Karnataka', cx: 183, cy: 280, r: 22 },
  { code: 'TN', name: 'Tamil Nadu', cx: 205, cy: 320, r: 20 },
  { code: 'KL', name: 'Kerala', cx: 180, cy: 320, r: 14 },
  { code: 'AS', name: 'Assam', cx: 320, cy: 148, r: 16 },
  { code: 'SK', name: 'Sikkim', cx: 300, cy: 148, r: 7 },
  { code: 'GA', name: 'Goa', cx: 158, cy: 265, r: 7 },
  { code: 'JK', name: 'Jammu & Kashmir', cx: 170, cy: 72, r: 20 },
];

function installationsToOpacity(count: number): number {
  if (count <= 0) return 0.08;
  if (count < 100) return 0.2;
  if (count < 500) return 0.5;
  return 0.82;
}

export function NeighbourhoodMap() {
  const { billData } = useConsumer();
  const [data, setData] = useState<RegionalPoint[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    unwrap<RegionalPoint[]>(api.get('/analytics/regional'))
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  const userState = billData?.state;
  const userStateName = userState;
  const regionData = (state: string) => data?.find((d) => d.state === state);
  const userRegion = userStateName ? regionData(userStateName) : null;

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-6 w-3/4 rounded-full" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
        <svg
          ref={svgRef}
          viewBox="80 60 300 300"
          className="w-full"
          style={{ maxHeight: 280 }}
          aria-label="India solar installations map"
        >
          {/* Ocean background */}
          <rect x="80" y="60" width="300" height="300" fill="#e0f2fe" />

          {STATE_CIRCLES.map((s) => {
            const rd = regionData(s.name);
            const installations = rd?.systemsLive ?? 0;
            const opacity = installationsToOpacity(installations);
            const isUser = s.name === userStateName;
            return (
              <g key={s.code}>
                <circle
                  cx={s.cx}
                  cy={s.cy}
                  r={s.r}
                  fill="#177a4e"
                  fillOpacity={opacity}
                  stroke={isUser ? '#facc15' : '#fff'}
                  strokeWidth={isUser ? 2.5 : 1}
                  style={{ cursor: 'pointer', transition: 'fill-opacity 0.3s' }}
                  onMouseEnter={(e) => {
                    const rect = svgRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    setTooltip({
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                      state: s.name,
                      installations,
                      avgSavings: rd?.avgSavings ?? 0,
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
                {isUser && (
                  <circle cx={s.cx} cy={s.cy} r={s.r + 4} fill="none" stroke="#facc15" strokeWidth="1.5" strokeDasharray="4 2" />
                )}
              </g>
            );
          })}
        </svg>

        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-soft text-sm"
            style={{ left: tooltip.x + 8, top: tooltip.y - 48, maxWidth: 160 }}
          >
            <p className="font-bold text-slate-900">{tooltip.state}</p>
            <p className="text-slate-600">{tooltip.installations} systems live</p>
            {tooltip.avgSavings > 0 && (
              <p className="text-forest-700">Avg {formatINR(tooltip.avgSavings)}/mo saved</p>
            )}
          </div>
        )}
      </div>

      {userRegion && (
        <p className="mt-3 text-center text-sm font-semibold text-forest-800">
          <span className="tabular-nums">{userRegion.systemsLive}</span> homes in {userStateName} have gone solar — join them
        </p>
      )}

      <div className="mt-2 flex items-center justify-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-forest-600 opacity-20" /> Low
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-forest-600 opacity-50" /> Medium
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-forest-600 opacity-80" /> High adoption
        </span>
      </div>
    </div>
  );
}
