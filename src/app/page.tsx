// Define the TypeScript shape for a single stock item
type Stock = {
  ticker: string;
  name: string;
  sector: string;
  status: "Halal";
};

// Hardcoded sample stocks for Stage 1 (we will add real data later)
const SAMPLE_STOCKS: Stock[] = [
  {
    ticker: "AAPL",
    name: "Apple Inc.",
    sector: "Technology",
    status: "Halal",
  },
  {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors",
    status: "Halal",
  },
  {
    ticker: "TSLA",
    name: "Tesla, Inc.",
    sector: "Automotive & Energy",
    status: "Halal",
  },
];

// Default export: Next.js renders this component for the home page ("/")
export default function HomePage() {
  return (
    // Full-height dark slate background (bg-slate-950) with light text (text-slate-100)
    // px-6 py-12 adds horizontal and vertical padding around the page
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

        {/* Responsive Grid: 1 column on mobile, 2 on tablets (sm:), 3 on desktop (md:) */}
        <section
          aria-label="Sample Halal Stocks"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3"
        >
          {/* Loop over SAMPLE_STOCKS and render one card per stock */}
          {SAMPLE_STOCKS.map((stock) => (
            // key={stock.ticker} helps React track each card in the list
            <article
              key={stock.ticker}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-emerald-500/50"
            >
              {/* Top row: ticker symbol on the left, green Halal badge on the right */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xl font-semibold text-white">
                  {stock.ticker}
                </span>

                {/* Emerald pill badge indicating Shariah compliance */}
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                  {stock.status}
                </span>
              </div>

              {/* Company name */}
              <h2 className="mt-4 text-base font-medium text-slate-200">
                {stock.name}
              </h2>

              {/* Sector label */}
              <p className="mt-1 text-sm text-slate-400">{stock.sector}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
