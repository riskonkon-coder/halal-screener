import { Suspense } from "react";
import { SAMPLE_STOCKS } from "@/data/stocks";
import StockDetailView from "@/components/StockDetailView";

interface StockDetailPageProps {
  params: Promise<{ ticker: string }>;
}

async function StockDetailLoader({ params }: StockDetailPageProps) {
  const { ticker } = await params;
  const decodedTicker = decodeURIComponent(ticker).trim().toUpperCase();

  // Instant match if the ticker is in our curated SAMPLE_STOCKS; otherwise client fetches /api/screen
  const initialStock =
    SAMPLE_STOCKS.find((s) => s.ticker.toUpperCase() === decodedTicker) ?? null;

  return (
    <StockDetailView ticker={decodedTicker} initialStock={initialStock} />
  );
}

// Dedicated Stock Detail route: /stock/[ticker]
export default function StockDetailPage({ params }: StockDetailPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-400">
          Loading stock details...
        </main>
      }
    >
      <StockDetailLoader params={params} />
    </Suspense>
  );
}
