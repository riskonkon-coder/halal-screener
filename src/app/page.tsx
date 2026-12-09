import { SAMPLE_STOCKS } from "@/data/stocks";
import StockScreener from "@/components/StockScreener";
import MethodologyFooter from "@/components/MethodologyFooter";

// Default export: Next.js renders this Server Component for the home page ("/")
export default function HomePage() {
  return (
    // Full-height dark slate background (bg-slate-950) with light text (text-slate-100)
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-12 font-sans">
      {/* Centered container with a max width of 5xl so content stays readable on wide screens */}
      <div className="mx-auto max-w-5xl">
        {/* Page Header: title and short subtitle */}
        <header className="mb-10 border-b border-slate-800 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Global Halal Stock Screener
          </h1>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Simple Shariah compliance screening for global equities.
          </p>
        </header>

        {/* Interactive Client Component for searching and filtering stocks */}
        <StockScreener stocks={SAMPLE_STOCKS} />

        {/* AAOIFI Standard 21 Methodology & Disclaimer Footer */}
        <MethodologyFooter />
      </div>
    </main>
  );
}
