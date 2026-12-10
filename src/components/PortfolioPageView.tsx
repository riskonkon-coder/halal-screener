"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SAMPLE_STOCKS } from "@/data/stocks";
import {
  screenStock,
  SHARIAH_STANDARD_LIST,
  type ShariahStandard,
} from "@/lib/shariah";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import { useAppContext } from "@/context/AppContext";
import PortfolioScanner from "./PortfolioScanner";
import PortfolioTracker from "./PortfolioTracker";

const PORTFOLIO_PAGE_COPY: Record<
  Locale,
  {
    watchlistTitle: string;
    watchlistSubtitle: string;
    removeWatchlist: string;
    openZakat: string;
  }
> = {
  en: {
    watchlistTitle: "Saved Watchlist",
    watchlistSubtitle:
      "Quickly monitor your bookmarked stocks and jump to their full Shariah breakdown.",
    removeWatchlist: "Remove",
    openZakat: "Calculate Stock Zakat →",
  },
  th: {
    watchlistTitle: "รายการหุ้นที่บันทึกไว้ (Watchlist)",
    watchlistSubtitle:
      "ติดตามหุ้นที่คุณสนใจและคลิกเพื่อดูรายละเอียดการคัดกรองชะรีอะฮ์ฉบับเต็ม",
    removeWatchlist: "ลบออก",
    openZakat: "คำนวณซะกาตหุ้นในพอร์ต →",
  },
  ar: {
    watchlistTitle: "قائمة المراقبة المحفوظة",
    watchlistSubtitle:
      "راقب أسهمك المفضلة بسرعة وانتقل إلى تفاصيل الفحص الشرعي الكاملة.",
    removeWatchlist: "إزالة",
    openZakat: "احسب زكاة الأسهم →",
  },
};

export default function PortfolioPageView() {
  const router = useRouter();
  const {
    locale,
    shariahStandard,
    setShariahStandard,
    savedWatchlist,
    toggleWatchlist,
    portfolioHoldings,
    addPortfolioHolding,
    updatePortfolioHolding,
    removePortfolioHolding,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,
    setZakatSyncPayload,
  } = useAppContext();

  const t = TRANSLATIONS[locale];
  const copy = PORTFOLIO_PAGE_COPY[locale];
  const isRtl = locale === "ar";

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6"
    >
      {/* Top Bar: Shariah Standard Selector + Zakat Shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-300">
            {t.shariahStandardTitle}:
          </span>
          {SHARIAH_STANDARD_LIST.map((std: ShariahStandard) => {
            const isActive = std === shariahStandard;
            return (
              <button
                key={std}
                type="button"
                onClick={() => setShariahStandard(std)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-emerald-500 text-slate-950"
                    : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
                }`}
              >
                {t.standardLabels[std]}
              </button>
            );
          })}
        </div>

        <Link
          href="/zakat"
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
        >
          {copy.openZakat}
        </Link>
      </div>

      {/* Multi-Asset Investment & P&L Tracker (Thai SET, Global Stocks & Crypto) */}
      <PortfolioTracker
        locale={locale}
        transactions={transactions}
        onAddTransaction={addTransaction}
        onUpdateTransaction={updateTransaction}
        onDeleteTransaction={deleteTransaction}
        onImportTransactions={importTransactions}
        onSyncToZakat={(payload) => {
          setZakatSyncPayload(payload);
          router.push("/zakat");
        }}
      />

      {/* Portfolio Scanner Section */}
      <PortfolioScanner
        holdings={portfolioHoldings}
        availableStocks={SAMPLE_STOCKS}
        standard={shariahStandard}
        locale={locale}
        onAddHolding={addPortfolioHolding}
        onUpdateHolding={updatePortfolioHolding}
        onRemoveHolding={removePortfolioHolding}
        onSelectStock={(stock) =>
          router.push(`/stock/${encodeURIComponent(stock.ticker)}`)
        }
      />

      {/* Saved Watchlist Section */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-white">
            {copy.watchlistTitle} ({savedWatchlist.length})
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {copy.watchlistSubtitle}
          </p>
        </div>

        {savedWatchlist.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-6 text-center">
            <p className="text-sm font-medium text-slate-300">
              {t.emptyWatchlistTitle}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {t.emptyWatchlistDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedWatchlist.map((stock) => {
              const result = screenStock(stock, shariahStandard);
              return (
                <div
                  key={stock.ticker}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-slate-700"
                >
                  <Link
                    href={`/stock/${encodeURIComponent(stock.ticker)}`}
                    className="min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {stock.ticker}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          result.status === "Halal"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {result.status === "Halal"
                          ? t.statusHalal
                          : t.statusNotHalal}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {stock.name}
                    </p>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(stock)}
                    className="shrink-0 rounded-lg border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                  >
                    {copy.removeWatchlist}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
