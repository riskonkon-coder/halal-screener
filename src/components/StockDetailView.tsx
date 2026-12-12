"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Stock } from "@/data/stocks";
import {
  formatLimitLabel,
  screenStock,
  SHARIAH_STANDARD_LIST,
  type ShariahStandard,
} from "@/lib/shariah";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import { useAppContext } from "@/context/AppContext";
import FinancialHealthSection from "./FinancialHealthSection";
import PurificationCalculator from "./PurificationCalculator";
import EthicalFlagBadges from "./EthicalFlagBadges";
import { estimateAnnualDividends } from "./PortfolioScanner";
import { getEthicalFlags } from "@/lib/ethicalFlags";

const DETAIL_COPY: Record<
  Locale,
  {
    backToScreener: string;
    loading: string;
    notFoundTitle: string;
    notFoundDesc: string;
    allStandardsTitle: string;
    quickLookupPlaceholder: string;
    quickLookupGo: string;
    filingsTitle: string;
    filingsSubtitle: string;
    secEdgarLink: string;
    earningsTranscriptsLink: string;
    setThailandLink: string;
    yahooFinancialsLink: string;
    liveBadge: string;
    lastUpdated: string;
    refreshingLive: string;
  }
> = {
  en: {
    backToScreener: "← Back to Screener",
    loading: "Screening live financial data...",
    notFoundTitle: "Ticker not found",
    notFoundDesc:
      "We couldn't find Shariah screening data for this symbol. Try another global or Thai (.BK) ticker.",
    allStandardsTitle: "3-Standard Shariah Summary",
    quickLookupPlaceholder: "Jump to ticker (e.g. NVDA, PTT.BK)",
    quickLookupGo: "Screen",
    filingsTitle: "Official Filings & Research",
    filingsSubtitle: "Verify segment revenue & financial statements directly from official sources.",
    secEdgarLink: "SEC EDGAR (10-K / 10-Q)",
    earningsTranscriptsLink: "Earnings Call / Transcripts",
    setThailandLink: "SET.or.th (Financials & 56-1 One Report)",
    yahooFinancialsLink: "Yahoo Finance Financials",
    liveBadge: "Live Data",
    lastUpdated: "Updated",
    refreshingLive: "Updating live data...",
  },
  th: {
    backToScreener: "← กลับไปหน้าคัดกรองหุ้น",
    loading: "กำลังดึงข้อมูลงบการเงินล่าสุด...",
    notFoundTitle: "ไม่พบข้อมูลหุ้นนี้",
    notFoundDesc:
      "ไม่สามารถดึงข้อมูลคัดกรองชะรีอะฮ์สำหรับชื่อย่อหุ้นนี้ได้ ลองค้นหาหุ้นอื่น (เช่น AAPL, NVDA, PTT.BK)",
    allStandardsTitle: "สรุปผลคัดกรองครบ 3 มาตรฐาน",
    quickLookupPlaceholder: "เปลี่ยนไปดูหุ้นอื่น (เช่น NVDA, PTT.BK)",
    quickLookupGo: "คัดกรอง",
    filingsTitle: "เอกสารทางการและข้อมูลวิจัย (Official Filings & Research)",
    filingsSubtitle: "ตรวจสอบโครงสร้างรายได้และงบการเงินโดยตรงจากแหล่งข้อมูลทางการ",
    secEdgarLink: "SEC EDGAR (งบ 10-K / 10-Q)",
    earningsTranscriptsLink: "รายงานประชุมผลประกอบการ (Transcripts)",
    setThailandLink: "SET.or.th (งบการเงิน & 56-1 One Report)",
    yahooFinancialsLink: "งบการเงิน Yahoo Finance",
    liveBadge: "ข้อมูลสด (Live)",
    lastUpdated: "อัปเดตล่าสุด",
    refreshingLive: "กำลังอัปเดตข้อมูลสด...",
  },
  ar: {
    backToScreener: "← العودة إلى فاحص الأسهم",
    loading: "جارٍ فحص البيانات المالية المباشرة...",
    notFoundTitle: "لم يتم العثور على السهم",
    notFoundDesc:
      "تعذّر العثور على بيانات الفحص الشرعي لهذا الرمز. جرّب رمز سهم آخر.",
    allStandardsTitle: "ملخص المعايير الشرعية الثلاثة",
    quickLookupPlaceholder: "انتقل إلى سهم آخر (مثل NVDA أو PTT.BK)",
    quickLookupGo: "فحص",
    filingsTitle: "الإفصاحات الرسمية والأبحاث",
    filingsSubtitle: "تحقق من إيرادات القطاعات والقوائم المالية مباشرة من المصادر الرسمية.",
    secEdgarLink: "SEC EDGAR (تقارير 10-K / 10-Q)",
    earningsTranscriptsLink: "مكالمات الأرباح والنصوص",
    setThailandLink: "SET.or.th (القوائم المالية وتقرير 56-1)",
    yahooFinancialsLink: "القوائم المالية على Yahoo Finance",
    liveBadge: "بيانات مباشرة (Live)",
    lastUpdated: "آخر تحديث",
    refreshingLive: "جارٍ تحديث البيانات المباشرة...",
  },
};

// Short tooltip explanations for each Shariah screening standard (th, en, ar)
const STANDARD_TOOLTIPS: Record<Locale, Record<ShariahStandard, string>> = {
  th: {
    AAOIFI:
      "หนี้สินและเงินฝากดอกเบี้ย < 30% ของมูลค่าตลาด, รายได้ไม่สอดคล้อง < 5% (ต้องทำตัตฮีร / Purification)",
    DJIM: "หนี้สินและเงินสด/ดอกเบี้ย < 33% ของมูลค่าตลาดเฉลี่ย 24 เดือน, รายได้ไม่สอดคล้อง < 5%",
    FTSE: "หนี้ที่มีดอกเบี้ย < 33.33%, เงินสด/เงินฝากดอกเบี้ย < 33.33%, (ลูกหนี้การค้า+เงินสด) < 50% ของสินทรัพย์รวม, รายได้ไม่สอดคล้อง < 5%",
    STRICT:
      "ปราศจากหนี้สินดอกเบี้ย เงินฝากดอกเบี้ย และรายได้ที่ไม่สอดคล้องชารีอะห์โดยสิ้นเชิง (0%)",
  },
  en: {
    AAOIFI:
      "Interest-bearing debt & deposits < 30% of market cap, non-compliant revenue < 5% (Purification (Tathir) required).",
    DJIM: "Interest-bearing debt & cash/deposits < 33% of 24-month average market cap, non-compliant revenue < 5%.",
    FTSE: "Interest-bearing debt < 33.33%, cash & deposits < 33.33%, (receivables + cash) < 50% of Total Assets, non-compliant revenue < 5%.",
    STRICT:
      "Zero interest-bearing debt, zero interest-bearing deposits, and 0% non-compliant revenue.",
  },
  ar: {
    AAOIFI:
      "الديون والودائع الربوية أقل من 30% من القيمة السوقية، والإيرادات غير المتوافقة أقل من 5% (مع وجوب التطهير (Purification)).",
    DJIM: "الديون والنقد/الودائع الربوية أقل من 33% من متوسط القيمة السوقية لـ 24 شهراً، والإيرادات غير المتوافقة أقل من 5%.",
    FTSE: "الديون الربوية < 33.33%، النقد والودائع < 33.33%، (الذمم المدينة + النقد) < 50% من إجمالي الأصول، والإيرادات غير المتوافقة < 5%.",
    STRICT:
      "خلوّ تام (0%) من الديون الربوية والودائع الربوية والإيرادات غير المتوافقة شرعياً.",
  },
};

// Helper: merges live /api/screen metrics on top of a pre-loaded stock, preserving curated Shariah notes
function mergeLiveStock(base: Stock | null, live: Stock): Stock {
  if (!base) return live;

  const baseFin = base.financials;
  const liveFin = live.financials;

  return {
    ...base,
    // Override live market price, currency, and Shariah balance-sheet ratios
    debtToMarketCapPct: live.debtToMarketCapPct,
    interestDepositsToMarketCapPct: live.interestDepositsToMarketCapPct,
    debtToTotalAssetsPct: live.debtToTotalAssetsPct ?? base.debtToTotalAssetsPct,
    cashAndDepositsToTotalAssetsPct:
      live.cashAndDepositsToTotalAssetsPct ?? base.cashAndDepositsToTotalAssetsPct,
    receivablesAndCashToTotalAssetsPct:
      live.receivablesAndCashToTotalAssetsPct ??
      base.receivablesAndCashToTotalAssetsPct,
    price: live.price ?? base.price,
    currency: live.currency ?? base.currency,
    changePct: live.changePct ?? base.changePct,
    // Hydrate financial health metrics from live data, falling back per-field if undefined
    financials: {
      marketCap: liveFin?.marketCap ?? baseFin?.marketCap,
      peRatio: liveFin?.peRatio ?? baseFin?.peRatio,
      forwardPe: liveFin?.forwardPe ?? baseFin?.forwardPe,
      roePct: liveFin?.roePct ?? baseFin?.roePct,
      profitMarginPct: liveFin?.profitMarginPct ?? baseFin?.profitMarginPct,
      revenueGrowthPct: liveFin?.revenueGrowthPct ?? baseFin?.revenueGrowthPct,
      dividendYieldPct: liveFin?.dividendYieldPct ?? baseFin?.dividendYieldPct,
      freeCashFlow: liveFin?.freeCashFlow ?? baseFin?.freeCashFlow,
      debtToEquityPct: liveFin?.debtToEquityPct ?? baseFin?.debtToEquityPct,
      totalAssets: liveFin?.totalAssets ?? baseFin?.totalAssets,
      accountsReceivable:
        liveFin?.accountsReceivable ?? baseFin?.accountsReceivable,
      fiftyTwoWeekLow: liveFin?.fiftyTwoWeekLow ?? baseFin?.fiftyTwoWeekLow,
      fiftyTwoWeekHigh: liveFin?.fiftyTwoWeekHigh ?? baseFin?.fiftyTwoWeekHigh,
      annualHistory:
        liveFin?.annualHistory && liveFin.annualHistory.length > 0
          ? liveFin.annualHistory
          : baseFin?.annualHistory,
    },
  };
}

interface StockDetailViewProps {
  ticker: string;
  initialStock: Stock | null;
}

export default function StockDetailView({
  ticker,
  initialStock,
}: StockDetailViewProps) {
  const router = useRouter();
  const {
    locale,
    shariahStandard,
    setShariahStandard,
    toggleWatchlist,
    isInWatchlist,
    addPortfolioHolding,
    isInPortfolio,
    compareStocks,
    toggleCompare,
    openCompareModal,
  } = useAppContext();

  const t = TRANSLATIONS[locale];
  const copy = DETAIL_COPY[locale];
  const isRtl = locale === "ar";

  const [stock, setStock] = useState<Stock | null>(initialStock);
  const [isLoading, setIsLoading] = useState(!initialStock);
  const [isRefreshingLive, setIsRefreshingLive] = useState(false);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [jumpTicker, setJumpTicker] = useState("");
  const [copied, setCopied] = useState(false);
  // Tracks which Shariah standard info tooltip is currently open (for tap/click on mobile)
  const [openTooltipStd, setOpenTooltipStd] = useState<ShariahStandard | null>(
    null
  );

  // Quick-add to portfolio state
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddAmount, setQuickAddAmount] = useState("");

  // No-login status alert state
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);

  // Always fetch fresh live data from /api/screen for any ticker; fall back to initialStock only if fetch fails
  useEffect(() => {
    let cancelled = false;

    async function loadLiveStock() {
      // Show initialStock immediately if available, while refreshing live metrics in the background
      if (initialStock) {
        setStock(initialStock);
        setIsLoading(false);
        setIsRefreshingLive(true);
      } else {
        setStock(null);
        setIsLoading(true);
        setIsRefreshingLive(false);
      }
      setLiveUpdatedAt(null);
      setError(null);

      try {
        const res = await fetch(
          `/api/screen?ticker=${encodeURIComponent(ticker)}`
        );
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !data?.stock) {
          // Keep curated initialStock as fallback; only show error when no fallback exists
          if (!initialStock) {
            setError(data?.error || copy.notFoundDesc);
            setStock(null);
          }
          return;
        }
        setStock(mergeLiveStock(initialStock, data.stock as Stock));
        setLiveUpdatedAt(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } catch {
        if (!cancelled && !initialStock) {
          setError(t.liveLookupErrorNetwork);
          setStock(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setIsRefreshingLive(false);
        }
      }
    }

    loadLiveStock();
    return () => {
      cancelled = true;
    };
  }, [ticker, initialStock, copy.notFoundDesc, t.liveLookupErrorNetwork]);

  // Reset alert feedback when ticker or standard changes
  useEffect(() => {
    setAlertSuccess(null);
    setAlertError(null);
  }, [ticker, shariahStandard]);

  function handleJumpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = jumpTicker.trim().toUpperCase();
    if (!cleaned) return;
    setJumpTicker("");
    router.push(`/stock/${encodeURIComponent(cleaned)}`);
  }

  async function handleCopyShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  function handleQuickAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stock) return;
    const amount = Number(quickAddAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    addPortfolioHolding({
      stock,
      amount,
      annualDividends: estimateAnnualDividends(stock, amount),
    });
    setQuickAddAmount("");
    setShowQuickAdd(false);
  }

  async function handleSubscribeAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!stock) return;
    const trimmedEmail = alertEmail.trim();
    if (!trimmedEmail) return;

    setAlertSubmitting(true);
    setAlertError(null);
    setAlertSuccess(null);

    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          ticker: stock.ticker,
          standard: shariahStandard,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setAlertError(data?.error || t.alertErrorGeneric);
        return;
      }
      setAlertSuccess(t.alertSuccessMessage);
    } catch {
      setAlertError(t.alertErrorGeneric);
    } finally {
      setAlertSubmitting(false);
    }
  }

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6"
    >
      {/* Top bar: Back link + Quick ticker jump */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          {copy.backToScreener}
        </Link>

        <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={jumpTicker}
            onChange={(e) => setJumpTicker(e.target.value)}
            placeholder={copy.quickLookupPlaceholder}
            className="w-52 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none sm:w-64"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {copy.quickLookupGo}
          </button>
        </form>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center">
          <p className="text-sm font-medium text-emerald-300">{copy.loading}</p>
          <p className="mt-1 text-xs text-slate-400">{ticker.toUpperCase()}</p>
        </div>
      )}

      {/* Error / Not Found state */}
      {!isLoading && !stock && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-8 text-center">
          <h1 className="text-lg font-bold text-white">{copy.notFoundTitle}</h1>
          <p className="mt-2 text-sm text-slate-300">
            {error || copy.notFoundDesc}
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {copy.backToScreener}
          </Link>
        </div>
      )}

      {/* Main Stock Detail Content */}
      {!isLoading && stock && (() => {
        const result = screenStock(stock, shariahStandard);
        const ethicalFlags = getEthicalFlags(stock, shariahStandard, result);
        const inWatchlist = isInWatchlist(stock.ticker);
        const inPortfolio = isInPortfolio(stock.ticker);
        const isCompared = compareStocks.some((s) => s.ticker === stock.ticker);
        const compareFull = compareStocks.length >= 2 && !isCompared;

        return (
          <div className="space-y-6">
            {/* Header card */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold text-white sm:text-3xl">
                      {stock.ticker}
                    </h1>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        result.status === "Halal"
                          ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40"
                          : "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40"
                      }`}
                    >
                      {result.status === "Halal"
                        ? t.statusHalal
                        : t.statusNotHalal}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs text-slate-300">
                      {t.standardLabels[shariahStandard]}
                    </span>
                    {/* Subtle live data status / timestamp badge */}
                    {liveUpdatedAt && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{copy.liveBadge}</span>
                        <span className="text-emerald-200/70">
                          · {copy.lastUpdated} {liveUpdatedAt}
                        </span>
                      </span>
                    )}
                    {isRefreshingLive && !liveUpdatedAt && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-[11px] text-slate-400">
                        {copy.refreshingLive}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-300">{stock.name}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {stock.sector}
                  </p>
                  {/* Ethical & borderline advisory badges with expandable info + disclaimer */}
                  <EthicalFlagBadges flags={ethicalFlags} locale={locale} />
                </div>

                {/* Action buttons: Compare, Watchlist, Portfolio, Share */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={compareFull}
                    title={compareFull ? t.compareLimitTitle : undefined}
                    onClick={() => {
                      if (isCompared && compareStocks.length === 2) {
                        openCompareModal();
                      } else {
                        toggleCompare(stock);
                      }
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isCompared
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    }`}
                  >
                    {isCompared ? t.addedToCompare : t.addToCompare}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(stock)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      inWatchlist
                        ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                        : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    {inWatchlist ? t.savedInWatchlist : t.saveToWatchlist}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQuickAdd((prev) => !prev)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      inPortfolio
                        ? "border-sky-500/50 bg-sky-500/15 text-sky-300"
                        : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    {inPortfolio ? t.inPortfolio : t.addToPortfolio}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
                  >
                    {copied ? t.copiedButton : t.shareButton}
                  </button>
                </div>
              </div>

              {/* Inline Quick-Add to Portfolio form */}
              {showQuickAdd && (
                <form
                  onSubmit={handleQuickAddSubmit}
                  className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={quickAddAmount}
                    onChange={(e) => setQuickAddAmount(e.target.value)}
                    placeholder={t.portfolioQuickAddPlaceholder}
                    className="w-48 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    {t.portfolioQuickAddConfirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuickAdd(false)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                  >
                    {t.portfolioQuickAddCancel}
                  </button>
                </form>
              )}

              {/* 4-Standard Summary & Switcher */}
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {copy.allStandardsTitle}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {SHARIAH_STANDARD_LIST.map((std: ShariahStandard) => {
                    const stdResult = screenStock(stock, std);
                    const isActive = std === shariahStandard;
                    const isTooltipOpen = openTooltipStd === std;
                    return (
                      <div
                        key={std}
                        role="button"
                        tabIndex={0}
                        onClick={() => setShariahStandard(std)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setShariahStandard(std);
                          }
                        }}
                        className={`relative flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                          isActive
                            ? "border-emerald-500/60 bg-emerald-500/10"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-white">
                            {t.standardLabels[std]}
                          </span>
                          {/* Interactive info icon: shows criteria tooltip on hover (desktop) or tap (mobile) */}
                          <div
                            className="relative inline-flex items-center"
                            onMouseEnter={() => setOpenTooltipStd(std)}
                            onMouseLeave={() =>
                              setOpenTooltipStd((prev) =>
                                prev === std ? null : prev
                              )
                            }
                          >
                            <button
                              type="button"
                              aria-label={`Info: ${t.standardLabels[std]}`}
                              aria-expanded={isTooltipOpen}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenTooltipStd((prev) =>
                                  prev === std ? null : std
                                );
                              }}
                              className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[11px] text-slate-400 transition hover:bg-slate-800 hover:text-emerald-300 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                            >
                              ⓘ
                            </button>
                            {isTooltipOpen && (
                              <div
                                role="tooltip"
                                onClick={(e) => e.stopPropagation()}
                                className={`absolute bottom-full z-30 mb-2 w-60 rounded-lg border border-slate-700 bg-slate-900/95 p-2.5 text-[11px] leading-relaxed text-slate-200 shadow-xl backdrop-blur ${
                                  isRtl ? "right-0 text-right" : "left-0 text-left"
                                }`}
                              >
                                <p className="font-semibold text-emerald-300">
                                  {t.standardLabels[std]}
                                </p>
                                <p className="mt-1 text-slate-300">
                                  {STANDARD_TOOLTIPS[locale][std]}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            stdResult.status === "Halal"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {stdResult.status === "Halal"
                            ? t.statusHalal
                            : t.statusNotHalal}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed 4-Rule Shariah Breakdown */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* 1. Core Business */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      {t.checkCoreBusiness}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        result.checks.coreBusiness
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {result.checks.coreBusiness ? t.passLabel : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{stock.sector}</p>
                </div>

                {/* 2. Non-Compliant Revenue */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      {t.checkNonCompliantRevenue}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        result.checks.nonCompliantRevenue
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {result.checks.nonCompliantRevenue
                        ? t.passLabel
                        : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {t.currentLabel}: {stock.nonCompliantRevenuePct.toFixed(2)}%
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({t.limitLabel}{" "}
                      {formatLimitLabel(
                        result.thresholds.maxNonCompliantRevenue
                      )}
                      )
                    </span>
                  </p>
                </div>

                {/* 3. Interest-Bearing Debt */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      {t.checkDebtRatio}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        result.checks.debtRatio
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {result.checks.debtRatio ? t.passLabel : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {t.currentLabel}:{" "}
                    {result.ratios.debtPct !== null
                      ? `${result.ratios.debtPct.toFixed(2)}%`
                      : "N/A"}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({t.limitLabel}{" "}
                      {formatLimitLabel(result.thresholds.maxDebtRatio)})
                    </span>
                  </p>
                </div>

                {/* 4. Interest-Bearing Deposits */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      {t.checkDepositRatio}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        result.checks.depositRatio
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {result.checks.depositRatio ? t.passLabel : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {t.currentLabel}:{" "}
                    {result.ratios.depositPct !== null
                      ? `${result.ratios.depositPct.toFixed(2)}%`
                      : "N/A"}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({t.limitLabel}{" "}
                      {formatLimitLabel(result.thresholds.maxDepositRatio)})
                    </span>
                  </p>
                </div>

                {/* 5. FTSE (Assets): (Accounts Receivable + Cash) / Total Assets < 50% */}
                {shariahStandard === "FTSE" && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-300">
                        {locale === "th"
                          ? "(ลูกหนี้การค้า + เงินสด) / สินทรัพย์รวม"
                          : locale === "ar"
                            ? "(الذمم المدينة + النقد) / إجمالي الأصول"
                            : "(Accounts Receivable + Cash) / Total Assets"}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          result.checks.receivablesAndCashRatio === undefined
                            ? "bg-slate-800 text-slate-300"
                            : result.checks.receivablesAndCashRatio
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {result.checks.receivablesAndCashRatio === undefined
                          ? "N/A"
                          : result.checks.receivablesAndCashRatio
                            ? t.passLabel
                            : t.failLabel}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-white">
                      {t.currentLabel}:{" "}
                      {result.ratios.receivablesAndCashPct !== null
                        ? `${result.ratios.receivablesAndCashPct.toFixed(2)}%`
                        : "N/A"}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        ({t.limitLabel}{" "}
                        {formatLimitLabel(
                          result.thresholds.maxReceivablesAndCashRatio ?? 50
                        )}
                        )
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Key Financial Metrics & Revenue/Net Income Chart */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <FinancialHealthSection
                financials={stock.financials}
                currency={stock.currency}
                locale={locale}
              />
            </section>

            {/* Official Filings & Research Action Bar */}
            {(() => {
              const upperTicker = stock.ticker.toUpperCase();
              const isThaiStock = upperTicker.endsWith(".BK");
              const isUsStock =
                !isThaiStock &&
                (stock.market === "US" || !upperTicker.includes("."));
              const thaiSymbol = upperTicker.replace(/\.BK$/, "");

              return (
                <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        {copy.filingsTitle}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {copy.filingsSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isThaiStock && (
                        <a
                          href={`https://www.set.or.th/en/market/product/stock/quote/${encodeURIComponent(
                            thaiSymbol
                          )}/financial-statement/company-highlights`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                        >
                          <span>{copy.setThailandLink}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}

                      {isUsStock && (
                        <>
                          <a
                            href={`https://www.sec.gov/edgar/search/#/q=${encodeURIComponent(
                              upperTicker
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                          >
                            <span>{copy.secEdgarLink}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                          <a
                            href={`https://seekingalpha.com/symbol/${encodeURIComponent(
                              upperTicker
                            )}/earnings/transcripts`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                          >
                            <span>{copy.earningsTranscriptsLink}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </>
                      )}

                      {!isThaiStock && !isUsStock && (
                        <a
                          href={`https://finance.yahoo.com/quote/${encodeURIComponent(
                            upperTicker
                          )}/financials/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                        >
                          <span>{copy.yahooFinancialsLink}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* Tathir Purification Calculator */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <PurificationCalculator
                defaultNonCompliantPct={stock.nonCompliantRevenuePct}
                locale={locale}
              />
            </section>

            {/* No-Login Status Alert Signup */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-sm font-bold text-white">{t.alertTitle}</h2>
              <p className="mt-1 text-xs text-slate-400">
                {t.alertMonitoringPrefix}{" "}
                <span className="font-semibold text-white">{stock.ticker}</span>{" "}
                {t.alertMonitoringUnder}{" "}
                <span className="font-semibold text-emerald-300">
                  {t.standardLabels[shariahStandard]}
                </span>
              </p>

              <form
                onSubmit={handleSubscribeAlert}
                className="mt-3 flex flex-wrap items-center gap-2"
              >
                <input
                  type="email"
                  required
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder={t.alertEmailPlaceholder}
                  aria-label={t.alertEmailAria}
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={alertSubmitting}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  {alertSubmitting ? t.alertSubmitting : t.alertButton}
                </button>
              </form>

              {alertSuccess && (
                <p className="mt-2 text-xs font-medium text-emerald-400">
                  {alertSuccess}
                </p>
              )}
              {alertError && (
                <p className="mt-2 text-xs font-medium text-rose-400">
                  {alertError}
                </p>
              )}
              <p className="mt-2 text-[11px] text-slate-500">{t.alertBetaNote}</p>
            </section>
          </div>
        );
      })()}
    </main>
  );
}
