import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SAMPLE_STOCKS } from "@/data/stocks";
import { TICKER_REGEX } from "@/lib/liveScreen";
import StockDetailView from "@/components/StockDetailView";

interface StockDetailPageProps {
  params: Promise<{ ticker: string }>;
}

async function StockDetailLoader({ params }: StockDetailPageProps) {
  const { ticker } = await params;

  // Safely decode URL-encoded ticker params and reject malformed input
  let decodedTicker = "";
  try {
    decodedTicker = decodeURIComponent(ticker).trim().toUpperCase();
  } catch {
    notFound();
  }

  if (!decodedTicker || !TICKER_REGEX.test(decodedTicker)) {
    notFound();
  }

  // Instant fallback if the ticker is in SAMPLE_STOCKS; StockDetailView still fetches live /api/screen data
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
