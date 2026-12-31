import { useEffect, useState } from 'react';
import { Check, Star, Clock, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatINR } from '@/utils/format';
import { listQuotes, requestQuotes, acceptQuote, type QuoteView } from '@/services/featureServices';

function QuoteCard({ quote, onAccept, accepted }: { quote: QuoteView; onAccept: () => void; accepted: boolean }) {
  const isSubmitted = quote.status === 'submitted';
  const isPending = quote.status === 'pending';
  const isAccepted = quote.status === 'accepted';

  return (
    <Card className={`p-5 ${isAccepted ? 'ring-2 ring-forest-400 bg-forest-50' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-slate-900">{quote.vendorName || 'Vendor'}</h3>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <Star className="h-3.5 w-3.5 fill-solar-400 text-solar-400" />
            <span>{quote.vendorRating}/5</span>
            <span>· {quote.vendorInstallations} installations</span>
          </div>
        </div>
        {isAccepted && <span className="rounded-full bg-forest-500 px-3 py-1 text-xs font-bold text-white">Accepted</span>}
        {isPending && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Awaiting quote</span>}
      </div>

      {isSubmitted && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-2xl font-extrabold text-forest-800">{formatINR(quote.priceINR)}</p>
              <p className="text-xs text-slate-500">Total Price</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-2xl font-extrabold text-slate-800">{quote.installationDays}d</p>
              <p className="text-xs text-slate-500">Installation</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
            <div className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> {quote.panelBrand || 'Panel TBD'}</div>
            <div className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> {quote.inverterBrand || 'Inverter TBD'}</div>
            <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Panel: {quote.panelWarrantyYears}yr warranty</div>
            <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Inverter: {quote.inverterWarrantyYears}yr warranty</div>
          </div>
          {quote.note && <p className="mt-2 rounded-lg bg-solar-50 p-2 text-xs text-solar-900">{quote.note}</p>}
          {!accepted && (
            <Button variant="primary" size="lg" className="mt-4 w-full" onClick={onAccept}>
              <Check className="h-4 w-4" /> Accept This Quote
            </Button>
          )}
        </>
      )}

      {isPending && (
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-center">
          <Clock className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">Vendor has been notified. Quote expected within 24-48 hours.</p>
        </div>
      )}
    </Card>
  );
}

export function QuoteComparePage() {
  useDocumentTitle('Compare Quotes');
  const { application, billData, solarRecommendation } = useConsumer();
  const [quotes, setQuotes] = useState<QuoteView[]>([]);
  const [loading, setLoading] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!application?.id) return;
    listQuotes(application.id).then(setQuotes).catch(() => {});
  }, [application?.id]);

  const handleRequest = async () => {
    if (!application?.id) return;
    setLoading(true);
    try {
      const result = await requestQuotes(application.id, solarRecommendation?.recommendedKW ?? 3, billData?.state ?? '');
      setQuotes(result.quotes as unknown as QuoteView[]);
      setRequested(true);
      toast.success(`${result.quotesRequested} vendors notified!`);
    } catch { toast.error('Failed to request quotes'); }
    finally { setLoading(false); }
  };

  const handleAccept = async (quoteId: string) => {
    try {
      await acceptQuote(quoteId);
      const updated = await listQuotes(application!.id);
      setQuotes(updated);
      toast.success('Quote accepted!');
    } catch { toast.error('Failed to accept quote'); }
  };

  const hasAccepted = quotes.some((q) => q.status === 'accepted');

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Compare Quotes" subtitle="Get the best deal from verified installers" />

      {quotes.length === 0 && !requested ? (
        <Card className="p-6 text-center">
          <p className="text-5xl">📊</p>
          <h2 className="mt-3 text-lg font-bold text-slate-900">Get 3 Quotes, Choose the Best</h2>
          <p className="mt-2 text-sm text-slate-600">We'll notify up to 5 verified installers near you. Each will submit their price, equipment, and timeline.</p>
          <Button variant="solar" size="xl" className="mt-6 w-full" loading={loading} onClick={handleRequest}>
            Request Quotes
          </Button>
        </Card>
      ) : (
        <>
          <div className="rounded-xl bg-forest-50 p-3 text-sm text-forest-800">
            {hasAccepted ? '✅ You have accepted a quote. Your installer will be in touch.' : `${quotes.filter((q) => q.status === 'submitted').length} of ${quotes.length} quotes received`}
          </div>
          <div className="space-y-4">
            {quotes
              .sort((a, b) => (a.status === 'accepted' ? -1 : b.status === 'accepted' ? 1 : a.priceINR - b.priceINR))
              .map((q) => (
                <QuoteCard key={q.quoteId} quote={q} onAccept={() => handleAccept(q.quoteId)} accepted={hasAccepted} />
              ))}
          </div>
        </>
      )}
    </PageTransition>
  );
}
