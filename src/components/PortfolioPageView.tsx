"use client";

import { useState } from "react";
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
    portfolioTab: string;
    watchlistTab: string;
    watchlistTitle: string;
    watchlistSubtitle: string;
    watchlistNote: string;
    moveToPortfolio: string;
    removeWatchlist: string;
    openZakat: string;
    guestSyncTitle: string;
    guestSyncDesc: string;
    guestSyncCta: string;
  }
> = {
  en: {
    portfolioTab: "Portfolio",
    watchlistTab: "Watchlist",
    watchlistTitle: "Saved Watchlist",
    watchlistSubtitle:
      "Stocks you are tracking (not yet owned). Watchlist items are never counted in Portfolio totals, Purification (Tathir), Hawl, or Zakat.",
    watchlistNote: "Interested only — not counted in Portfolio or Zakat",
    moveToPortfolio: "+ Move to Portfolio",
    removeWatchlist: "Remove",
    openZakat: "Calculate Stock Zakat →",
    guestSyncTitle: "Guest Mode — Saved locally in this browser",
    guestSyncDesc:
      "Sign in (optional) to back up and sync your portfolio, watchlist, and Zakat history across devices.",
    guestSyncCta: "Sign In to Sync",
  },
  th: {
    portfolioTab: "พอร์ตโฟลิโอ",
    watchlistTab: "รายการโปรด / Watchlist",
    watchlistTitle: "รายการหุ้นที่สนใจ (Watchlist)",
    watchlistSubtitle:
      "หุ้นที่คุณติดตามไว้แต่ยังไม่ได้ซื้อ รายการโปรดจะไม่ถูกนำไปคำนวณรวมในมูลค่าพอร์ต ตัตฮีร (Purification) ฮาวล์ หรือซะกาต",
    watchlistNote: "เฉพาะหุ้นที่สนใจ — ไม่นับรวมในพอร์ตหรือซะกาต",
    moveToPortfolio: "+ เพิ่มเข้าพอร์ต",
    removeWatchlist: "ลบออก",
    openZakat: "คำนวณซะกาตหุ้นในพอร์ต →",
    guestSyncTitle: "โหมด Guest — บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น",
    guestSyncDesc:
      "เข้าสู่ระบบ (ไม่บังคับ) เพื่อสำรองและซิงค์พอร์ต รายการโปรด และประวัติซะกาตข้ามอุปกรณ์",
    guestSyncCta: "เข้าสู่ระบบเพื่อซิงค์",
  },
  ar: {
    portfolioTab: "المحفظة",
    watchlistTab: "قائمة المراقبة",
    watchlistTitle: "قائمة المراقبة المحفوظة",
    watchlistSubtitle:
      "الأسهم التي تتابعها ولم تمتلكها بعد. لا تُحتسب أسهم قائمة المراقبة في إجمالي المحفظة أو التطهير (Purification) أو الحول أو الزكاة.",
    watchlistNote: "للمتابعة فقط — لا تُحتسب في المحفظة أو الزكاة",
    moveToPortfolio: "+ نقل إلى المحفظة",
    removeWatchlist: "إزالة",
    openZakat: "احسب زكاة الأسهم →",
    guestSyncTitle: "وضع الضيف — محفوظ محلياً في هذا المتصفح",
    guestSyncDesc:
      "سجّل الدخول (اختياري) لنسخ محفظتك وقائمة المراقبة وسجل الزكاة احتياطياً ومزامنتها عبر أجهزتك.",
    guestSyncCta: "تسجيل الدخول للمزامنة",
  },
};

export default function PortfolioPageView() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"portfolio" | "watchlist">(
    "portfolio"
  );
  const [prefillTicker, setPrefillTicker] = useState<string | null>(null);

  const {
    locale,
    shariahStandard,
    setShariahStandard,
    savedWatchlist,
    toggleWatchlist,
    portfolioCurrency,
    setPortfolioCurrency,
    portfolioHoldings,
    addPortfolioHolding,
    updatePortfolioHolding,
    removePortfolioHolding,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,
    zakatHistory,
    markZakatPaid,
    deleteZakatPayment,
    importZakatHistory,
    setZakatSyncPayload,
    user,
    authLoading,
    openAuthModal,
  } = useAppContext();

  const t = TRANSLATIONS[locale];
  const copy = PORTFOLIO_PAGE_COPY[locale];
  const isRtl = locale === "ar";

  // Switch to Portfolio tab and pre-fill the Add Holding form with the selected Watchlist ticker
  function handleMoveToPortfolio(ticker: string) {
    setPrefillTicker(ticker);
    setActiveTab("portfolio");
  }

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

      {/* Subtle Guest Cloud-Sync Prompt Banner */}
      {!authLoading && !user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/50 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-200">
              ☁️ {copy.guestSyncTitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {copy.guestSyncDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={openAuthModal}
            className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            {copy.guestSyncCta}
          </button>
        </div>
      )}

      {/* Top-Level Tabs: Strictly Separate Owned Portfolio vs Watchlist */}
      <div
        role="tablist"
        aria-label="Portfolio and Watchlist tabs"
        className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "portfolio"}
          onClick={() => setActiveTab("portfolio")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "portfolio"
              ? "bg-emerald-500 text-slate-950 shadow-sm"
              : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
          }`}
        >
          <span>{copy.portfolioTab}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              activeTab === "portfolio"
                ? "bg-slate-950/20 text-slate-950"
                : "bg-slate-800 text-emerald-300"
            }`}
          >
            {portfolioHoldings.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "watchlist"}
          onClick={() => setActiveTab("watchlist")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "watchlist"
              ? "bg-emerald-500 text-slate-950 shadow-sm"
              : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
          }`}
        >
          <span>{copy.watchlistTab}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              activeTab === "watchlist"
                ? "bg-slate-950/20 text-slate-950"
                : "bg-slate-800 text-amber-300"
            }`}
          >
            {savedWatchlist.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Owned Portfolio (Tracker + Shariah Scanner) */}
      {activeTab === "portfolio" ? (
        <div className="space-y-8">
          {/* Multi-Asset Investment & P&L Tracker (Thai SET, Global Stocks & Crypto) */}
          <PortfolioTracker
            locale={locale}
            transactions={transactions}
            onAddTransaction={addTransaction}
            onUpdateTransaction={updateTransaction}
            onDeleteTransaction={deleteTransaction}
            onImportTransactions={importTransactions}
            zakatHistory={zakatHistory}
            onMarkZakatPaid={markZakatPaid}
            onDeleteZakatPayment={deleteZakatPayment}
            onImportZakatHistory={importZakatHistory}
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
            portfolioCurrency={portfolioCurrency}
            onCurrencyChange={setPortfolioCurrency}
            prefillTicker={prefillTicker}
            onPrefillConsumed={() => setPrefillTicker(null)}
            onAddHolding={addPortfolioHolding}
            onUpdateHolding={updatePortfolioHolding}
            onRemoveHolding={removePortfolioHolding}
            onSelectStock={(stock) =>
              router.push(`/stock/${encodeURIComponent(stock.ticker)}`)
            }
          />
        </div>
      ) : (
        /* Tab 2: Saved Watchlist (Strictly separate from Portfolio metrics) */
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                {copy.watchlistTitle} ({savedWatchlist.length})
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {copy.watchlistSubtitle}
              </p>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-[11px] font-medium text-slate-300">
              {copy.watchlistNote}
            </span>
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
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-slate-700"
                  >
                    <Link
                      href={`/stock/${encodeURIComponent(stock.ticker)}`}
                      className="min-w-0"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-white">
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
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {stock.name}
                      </p>
                    </Link>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                      <button
                        type="button"
                        onClick={() => handleMoveToPortfolio(stock.ticker)}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                      >
                        {copy.moveToPortfolio}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleWatchlist(stock)}
                        className="shrink-0 rounded-lg border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                      >
                        {copy.removeWatchlist}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
