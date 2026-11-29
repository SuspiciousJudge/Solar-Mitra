import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { StickyActions } from '@/components/consumer/StickyActions';
import { Button } from '@/components/ui/button';
import { useConsumer } from '@/context/ConsumerContext';
import { useLanguage } from '@/context/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/utils/cn';

interface Slide {
  title: TranslationKey;
  text: TranslationKey;
  art: ReactNode;
}

// Slide 1: rising electricity bill being cut by solar panel
const BillCutIllustration = () => (
  <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" aria-hidden="true">
    <circle cx="130" cy="130" r="110" fill="#fef9c3" />
    {/* Bill document */}
    <rect x="70" y="60" width="80" height="100" rx="8" fill="white" stroke="#e2e8f0" strokeWidth="2" />
    <rect x="82" y="76" width="56" height="6" rx="3" fill="#f97316" opacity="0.7" />
    <rect x="82" y="90" width="40" height="4" rx="2" fill="#cbd5e1" />
    <rect x="82" y="100" width="48" height="4" rx="2" fill="#cbd5e1" />
    <rect x="82" y="110" width="36" height="4" rx="2" fill="#cbd5e1" />
    {/* Rising arrow on bill */}
    <polyline points="82,145 100,130 118,138 134,118" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <polygon points="134,118 128,124 140,124" fill="#ef4444" />
    {/* Solar panel */}
    <rect x="148" y="130" width="52" height="38" rx="4" fill="#177a4e" />
    <line x1="148" y1="143" x2="200" y2="143" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
    <line x1="148" y1="156" x2="200" y2="156" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
    <line x1="166" y1="130" x2="166" y2="168" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
    <line x1="183" y1="130" x2="183" y2="168" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
    {/* Sun */}
    <circle cx="186" cy="98" r="20" fill="#facc15" />
    {[0,45,90,135,180,225,270,315].map((angle, i) => {
      const rad = (angle * Math.PI) / 180;
      const x1 = 186 + 24 * Math.cos(rad);
      const y1 = 98 + 24 * Math.sin(rad);
      const x2 = 186 + 32 * Math.cos(rad);
      const y2 = 98 + 32 * Math.sin(rad);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#facc15" strokeWidth="3" strokeLinecap="round" />;
    })}
    {/* Cut/slash line */}
    <line x1="85" y1="175" x2="195" y2="75" stroke="#ef4444" strokeWidth="3" strokeDasharray="6 4" opacity="0.6" />
    <circle cx="85" cy="175" r="5" fill="#ef4444" opacity="0.5" />
    <circle cx="195" cy="75" r="5" fill="#177a4e" opacity="0.5" />
  </svg>
);

// Slide 2: government ₹ coins flowing to household
const SubsidyFlowIllustration = () => (
  <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" aria-hidden="true">
    <circle cx="130" cy="130" r="110" fill="#f0fdf4" />
    {/* Government building */}
    <rect x="30" y="130" width="60" height="50" rx="4" fill="#177a4e" />
    <polygon points="60,105 20,130 100,130" fill="#15803d" />
    <rect x="40" y="140" width="12" height="18" rx="2" fill="white" opacity="0.4" />
    <rect x="68" y="140" width="12" height="18" rx="2" fill="white" opacity="0.4" />
    <rect x="54" y="148" width="12" height="10" rx="2" fill="white" opacity="0.6" />
    {/* House */}
    <rect x="168" y="145" width="58" height="40" rx="4" fill="#fef9c3" stroke="#facc15" strokeWidth="2" />
    <polygon points="197,118 158,145 236,145" fill="#facc15" />
    <rect x="183" y="160" width="14" height="14" rx="2" fill="#177a4e" opacity="0.5" />
    {/* Coins flowing */}
    {[
      { cx: 110, cy: 118, delay: '0s' },
      { cx: 130, cy: 128, delay: '0.3s' },
      { cx: 150, cy: 118, delay: '0.6s' },
    ].map((coin, i) => (
      <g key={i}>
        <circle cx={coin.cx} cy={coin.cy} r="12" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5">
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -6; 0 0" dur="1.8s" begin={coin.delay} repeatCount="indefinite" />
        </circle>
        <text x={coin.cx} y={coin.cy + 5} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400e">₹</text>
      </g>
    ))}
    {/* Arrows */}
    <path d="M95 155 Q130 100 162 155" stroke="#177a4e" strokeWidth="2" strokeDasharray="5 3" fill="none" markerEnd="url(#arr)" />
    <defs>
      <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" fill="#177a4e" />
      </marker>
    </defs>
    {/* Label */}
    <rect x="85" y="195" width="90" height="22" rx="11" fill="#dcfce7" />
    <text x="130" y="210" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803d">Up to ₹78,000 subsidy</text>
  </svg>
);

// Slide 3: rooftop house with solar panels and sun rays
const RooftopSolarIllustration = () => (
  <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" aria-hidden="true">
    <circle cx="130" cy="130" r="110" fill="#ecfdf5" />
    {/* Sky */}
    <path d="M20 170 Q130 150 240 170 L240 240 L20 240 Z" fill="#d1fae5" opacity="0.5" />
    {/* House body */}
    <rect x="65" y="155" width="130" height="75" rx="4" fill="white" stroke="#e2e8f0" strokeWidth="2" />
    {/* Door */}
    <rect x="112" y="185" width="36" height="45" rx="4" fill="#177a4e" opacity="0.6" />
    <circle cx="143" cy="209" r="3" fill="white" opacity="0.8" />
    {/* Windows */}
    <rect x="76" y="168" width="28" height="24" rx="3" fill="#bae6fd" stroke="#e0f2fe" strokeWidth="1" />
    <line x1="90" y1="168" x2="90" y2="192" stroke="white" strokeWidth="1" />
    <line x1="76" y1="180" x2="104" y2="180" stroke="white" strokeWidth="1" />
    <rect x="156" y="168" width="28" height="24" rx="3" fill="#bae6fd" stroke="#e0f2fe" strokeWidth="1" />
    <line x1="170" y1="168" x2="170" y2="192" stroke="white" strokeWidth="1" />
    <line x1="156" y1="180" x2="184" y2="180" stroke="white" strokeWidth="1" />
    {/* Roof */}
    <polygon points="130,100 50,155 210,155" fill="#15803d" />
    {/* Solar panels on roof - left slope */}
    <rect x="72" y="130" width="38" height="22" rx="2" fill="#177a4e" transform="rotate(-30 72 130)" />
    <line x1="72" y1="137" x2="110" y2="137" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(-30 72 130)" />
    <line x1="72" y1="144" x2="110" y2="144" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(-30 72 130)" />
    <line x1="91" y1="130" x2="91" y2="152" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(-30 72 130)" />
    {/* Solar panels on roof - right slope */}
    <rect x="150" y="130" width="38" height="22" rx="2" fill="#177a4e" transform="rotate(30 150 130)" />
    <line x1="150" y1="137" x2="188" y2="137" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(30 150 130)" />
    <line x1="150" y1="144" x2="188" y2="144" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(30 150 130)" />
    <line x1="169" y1="130" x2="169" y2="152" stroke="white" strokeWidth="1" opacity="0.4" transform="rotate(30 150 130)" />
    {/* Sun */}
    <circle cx="130" cy="58" r="22" fill="#facc15" />
    {/* Sun rays */}
    {[0,30,60,90,120,150,180,210,240,270,300,330].map((angle, i) => {
      const rad = (angle * Math.PI) / 180;
      const x1 = 130 + 26 * Math.cos(rad);
      const y1 = 58 + 26 * Math.sin(rad);
      const x2 = 130 + 34 * Math.cos(rad);
      const y2 = 58 + 34 * Math.sin(rad);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />;
    })}
    {/* Energy bolt */}
    <polygon points="130,82 124,100 130,96 124,114 136,96 130,100" fill="#15803d" opacity="0.8" />
  </svg>
);

const SLIDES: Slide[] = [
  {
    title: 'onb1Title',
    text: 'onb1Text',
    art: <BillCutIllustration />,
  },
  {
    title: 'onb2Title',
    text: 'onb2Text',
    art: <SubsidyFlowIllustration />,
  },
  {
    title: 'onb3Title',
    text: 'onb3Text',
    art: <RooftopSolarIllustration />,
  },
];

export function OnboardingPage() {
  const { t } = useLanguage();
  const { completeOnboarding } = useConsumer();
  const navigate = useNavigate();
  const [[index, direction], setSlide] = useState<[number, number]>([0, 1]);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  useDocumentTitle(t(slide.title));

  const finish = () => {
    completeOnboarding();
    navigate('/consumer/audit');
  };
  const go = (delta: number) => setSlide(([current]) => [Math.min(SLIDES.length - 1, Math.max(0, current + delta)), delta]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between px-5 pt-4">
        <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={SLIDES.length} aria-valuenow={index + 1} aria-label={t('progressLabel', { current: index + 1, total: SLIDES.length })}>
          {SLIDES.map((_, i) => (
            <span key={i} className={cn('h-2 rounded-full transition-all duration-300', i === index ? 'w-8 bg-forest-600' : i < index ? 'w-2 bg-forest-400' : 'w-2 bg-slate-200')} />
          ))}
        </div>
        {!isLast && (
          <button type="button" onClick={finish} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800">
            {t('skip')}
          </button>
        )}
      </div>

      <div className="relative flex flex-1 items-center overflow-hidden px-5 py-6">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.section
            key={index}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full text-center"
            aria-live="polite"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 && !isLast) go(1);
              if (info.offset.x > 60 && index > 0) go(-1);
            }}
          >
            <div className="mx-auto aspect-square w-full max-w-[260px]" aria-hidden="true">
              {slide.art}
            </div>
            <h1 className="mt-6 text-[26px] font-extrabold leading-tight tracking-tight text-slate-900 text-balance">{t(slide.title)}</h1>
            <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-slate-600">{t(slide.text)}</p>
          </motion.section>
        </AnimatePresence>
      </div>

      <StickyActions>
        <div className="flex gap-2">
          {index > 0 && (
            <Button variant="outline" size="xl" onClick={() => go(-1)} className="w-28">
              {t('back')}
            </Button>
          )}
          <Button size="xl" variant={isLast ? 'solar' : 'primary'} className="flex-1" onClick={() => (isLast ? finish() : go(1))}>
            {isLast ? t('startAudit') : t('next')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </StickyActions>
    </div>
  );
}
