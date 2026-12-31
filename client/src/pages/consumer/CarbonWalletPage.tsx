import { useCallback, useEffect, useRef, useState } from 'react';
import { Leaf, Share2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCountUp } from '@/hooks/useCountUp';
import { calculateCO2Impact } from '@/utils/solarCalculator';
import { api, unwrap } from '@/services/api';
import type { DashboardData } from '@/types/dashboard';

function CertificateCanvas({ kgCO2, trees, city, systemKW }: { kgCO2: number; trees: number; city: string; systemKW: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 450);
    grad.addColorStop(0, '#0f402e'); // forest-700
    grad.addColorStop(1, '#063020'); // forest-900
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 450);

    // Top-left brand
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('SolarMitra', 32, 48);

    ctx.fillStyle = '#86efac';
    ctx.font = '14px sans-serif';
    ctx.fillText('Clean Energy Certificate', 32, 70);

    // Centre content
    ctx.textAlign = 'center';
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🌱 Carbon Champion', 400, 130);

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${kgCO2 >= 10000 ? 56 : 68}px sans-serif`;
    ctx.fillText(`${kgCO2.toLocaleString('en-IN')} kg`, 400, 230);

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('CO₂ Offset', 400, 265);

    ctx.fillStyle = '#d1fae5';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Equivalent to planting ${trees.toLocaleString('en-IN')} trees`, 400, 300);

    // Bottom details
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${city} · ${systemKW} kW system · ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })}`, 32, 420);

    // Bottom-right hashtag
    ctx.textAlign = 'right';
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('#SolarMitra', 768, 420);
  }, [kgCO2, trees, city, systemKW]);

  return <canvas ref={canvasRef} width={800} height={450} className="hidden" aria-hidden="true" />;
}

export function CarbonWalletPage() {
  useDocumentTitle('Carbon Wallet');
  const { application, solarRecommendation, billData } = useConsumer();
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!application?.id) return;
    unwrap<DashboardData>(api.get(`/dashboard/${encodeURIComponent(application.id)}`))
      .then(setDashData)
      .catch(() => { /* silent */ });
  }, [application?.id]);

  const systemKW = solarRecommendation?.recommendedKW ?? application?.systemKW ?? 3;
  const co2Impact = calculateCO2Impact(systemKW);
  const kgCO2 = Math.round(co2Impact.estimatedCO2OffsetTonnes * 1000);
  const trees = co2Impact.equivalentTrees;
  const carbonCredits = dashData?.carbonCredits ?? Math.floor(kgCO2 / 100);
  const nextMilestone = Math.ceil((carbonCredits + 1) / 50) * 50;
  const milestoneProgress = (carbonCredits % 50) / 50;

  const co2Animated = useCountUp(kgCO2);
  const creditsAnimated = useCountUp(carbonCredits);

  const city = billData?.district ?? billData?.state ?? 'India';

  const downloadCertificate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `SolarMitra-Carbon-${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
  }, []);

  const shareCertificate = useCallback(async () => {
    const text = `I've offset ${kgCO2} kg CO₂ with rooftop solar. 🌱 #SolarMitra`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard — ready to share!');
    } catch {
      toast.message(text);
    }
  }, [kgCO2]);

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Carbon Wallet" subtitle="Your clean energy impact" />

      {/* Hidden canvas for certificate generation */}
      <div className="sr-only">
        <CertificateCanvas kgCO2={kgCO2} trees={trees} city={city} systemKW={systemKW} />
        <canvas ref={canvasRef as React.RefObject<HTMLCanvasElement>} style={{ display: 'none' }} />
      </div>

      <Card className="bg-gradient-to-br from-forest-700 to-forest-900 p-6 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Leaf className="h-7 w-7 text-solar-300" />
          </span>
          <div>
            <p className="label-sm text-forest-200">Carbon Credits</p>
            <p className="text-4xl font-extrabold tabular-nums text-white">{Math.round(creditsAnimated)}</p>
          </div>
        </div>
        <p className="mt-3 text-forest-100">
          <span className="tabular-nums font-bold">{Math.round(co2Animated)} kg</span> CO₂ kept out of the atmosphere
        </p>
      </Card>

      <Card className="p-5">
        <p className="text-sm font-semibold text-slate-700">Progress to next milestone ({nextMilestone} credits)</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-forest-600 transition-[width] duration-700"
            style={{ width: `${milestoneProgress * 100}%` }}
            role="progressbar"
            aria-valuenow={Math.round(milestoneProgress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <div className="mt-1 flex justify-between text-xs text-slate-500">
          <span>{carbonCredits} credits</span>
          <span>{nextMilestone} credits</span>
        </div>
      </Card>

      <Card className="p-5">
        <p className="mb-4 text-sm font-semibold text-slate-700">CO₂ equivalent</p>
        <div className="flex items-center gap-4 rounded-xl bg-forest-50 p-4">
          <span className="text-4xl" aria-hidden="true">🌳</span>
          <div>
            <p className="text-2xl font-extrabold tabular-nums text-forest-900">{trees.toLocaleString('en-IN')} trees</p>
            <p className="text-sm text-forest-700">planted for a year — the equivalent impact of your solar system</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" onClick={downloadCertificate}>
          <Download className="h-4 w-4" aria-hidden="true" /> Download
        </Button>
        <Button variant="outline" onClick={shareCertificate}>
          <Share2 className="h-4 w-4" aria-hidden="true" /> Share
        </Button>
      </div>

      {/* Render cert canvas into the visible section for rendering trigger */}
      <CertificateCanvas kgCO2={kgCO2} trees={trees} city={city} systemKW={systemKW} />
    </PageTransition>
  );
}
