import { SAMPLE_STOCKS } from "@/data/stocks";
import StockScreener from "@/components/StockScreener";

// Default export: Next.js renders this Server Component for the home page ("/")
export default function HomePage() {
  return (
    // Full-height dark slate background (bg-slate-950) with light text (text-slate-100)
    <main className="min-h-screen bg-slate-950 px-6 py-12 font-sans text-slate-100">
      {/* Interactive Client Component for header, screening, modals, and footer */}
      <StockScreener stocks={SAMPLE_STOCKS} />
    </main>
  );
}
