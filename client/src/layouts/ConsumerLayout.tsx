import { ArrowUpRight, Leaf, LayoutDashboard } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ConsumerHeader } from '@/components/consumer/ConsumerHeader';
import { AiChatWidget } from '@/components/consumer/AiChatWidget';
import { Logo } from '@/components/shared/Logo';
import { useCountUp } from '@/hooks/useCountUp';

function AsideStats() {
  const installations = useCountUp(12400);
  const states = useCountUp(28);
  const savings = useCountUp(1240);

  const [co2, setCo2] = useState(2847);
  const co2Ref = useRef(2847);
  useEffect(() => {
    const id = setInterval(() => {
      co2Ref.current += Math.floor(Math.random() * 3) + 1;
      setCo2(co2Ref.current);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <div className="rounded-2xl bg-white/10 p-4">
        <div className="flex items-center gap-2">
          <Leaf className="h-4 w-4 text-solar-300" aria-hidden="true" />
          <span className="label-sm text-solar-300">CO₂ offset today</span>
        </div>
        <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">{co2.toLocaleString('en-IN')} kg</p>
        <p className="mt-0.5 text-xs text-forest-100/70">by SolarMitra users across India</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Installations', value: Math.round(installations).toLocaleString('en-IN') },
          { label: 'States', value: Math.round(states).toString() },
          { label: 'Avg savings/mo', value: `₹${Math.round(savings).toLocaleString('en-IN')}` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white/8 p-3 text-center">
            <p className="text-lg font-extrabold tabular-nums text-white">{stat.value}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest-200/70">{stat.label}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Mobile-first shell. On phones it fills the viewport; on larger screens the
 * app is presented inside a centred, phone-sized frame (max 480px).
 */
export function ConsumerLayout() {
  return (
    <div className="min-h-[100dvh] bg-slate-50 sm:bg-gradient-to-br sm:from-forest-950 sm:via-forest-900 sm:to-forest-800">
      <div className="pointer-events-none fixed inset-0 hidden bg-solar-grid opacity-40 sm:block" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[100dvh] max-w-6xl items-center justify-center gap-16 sm:px-6 sm:py-6">
        <aside className="hidden max-w-xs flex-col gap-6 text-forest-50 lg:flex">
          <Logo tone="light" showTagline />
          <div>
            <h2 className="text-3xl font-extrabold leading-tight text-white text-balance">From electricity bill to clean energy in minutes.</h2>
            <p className="mt-3 text-sm leading-relaxed text-forest-100/80">
              Vernacular, simple, and honest about estimates — built for India's first-time solar buyers.
            </p>
          </div>
          <AsideStats />
          <Link
            to="/admin/login"
            className="mt-auto inline-flex w-fit items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Operator dashboard
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>

        <div className="relative flex w-full flex-col bg-white sm:h-[min(920px,calc(100dvh-48px))] sm:max-w-[480px] sm:overflow-hidden sm:rounded-[2.75rem] sm:border-[10px] sm:border-forest-950 sm:shadow-phone">
          <ConsumerHeader />
          <main id="consumer-scroll" className="relative flex flex-1 flex-col sm:overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
      <AiChatWidget />
    </div>
  );
}
