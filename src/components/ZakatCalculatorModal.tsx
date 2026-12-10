"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import type { ZakatSyncPayload } from "@/lib/portfolio";
import type { PortfolioHolding } from "./PortfolioScanner";

type ZakatCurrency = "THB" | "USD" | "SAR";
type NisabStandard = "gold" | "silver";
type ThaiGoldMode = "thai965" | "pure9999";
type CalendarBasis = "lunar" | "solar";
type StockHoldingIntent = "trading" | "longTerm" | "companyPays";

interface ZakatStockEntry {
  id: string;
  ticker: string;
  marketValue: string;
  sourceCurrency: ZakatCurrency; // Native currency of the stock's market value
  intent: StockHoldingIntent;
  zakatablePct: string; // Used when intent === "longTerm" (default 30%)
}

// Default editable precious metal prices per gram by currency
const DEFAULT_GOLD_PRICE_PER_GRAM: Record<ZakatCurrency, number> = {
  THB: 4200,
  USD: 85,
  SAR: 320,
};

const DEFAULT_SILVER_PRICE_PER_GRAM: Record<ZakatCurrency, number> = {
  THB: 38,
  USD: 1.05,
  SAR: 4,
};

const CURRENCY_SYMBOLS: Record<ZakatCurrency, string> = {
  THB: "฿",
  USD: "$",
  SAR: "SAR ",
};

// AAOIFI Standard No. 35 & Thai Gold 96.5% constants
const GOLD_NISAB_GRAMS = 85;
const SILVER_NISAB_GRAMS = 595;
// 1 Baht of 96.5% Thai gold bar = 15.244g * 0.965 = 14.71046g pure 24K gold
const THAI_GOLD_PURE_GRAMS_PER_BAHT = 14.71046;
const DEFAULT_THAI_GOLD_BAHT_PRICE = 43000;
const THAI_GOLD_NISAB_BAHT = GOLD_NISAB_GRAMS / THAI_GOLD_PURE_GRAMS_PER_BAHT; // ≈ 5.78 Baht
const LUNAR_ZAKAT_RATE = 0.025; // 2.5%
const SOLAR_ZAKAT_RATE = 0.02577; // 2.577%

// Default editable FX rates (per 1 USD)
const DEFAULT_USD_TO_THB = "34.50";
const DEFAULT_USD_TO_SAR = "3.75";

// Client-side cache for live Thai gold price (15 minutes)
const CLIENT_GOLD_CACHE_TTL_MS = 15 * 60 * 1000;

interface GoldPriceApiResponse {
  pricePerBahtThb: number;
  updatedAt: string;
  source: "live" | "cache" | "fallback";
}

let clientGoldCache: { data: GoldPriceApiResponse; expiresAt: number } | null =
  null;

// Detects a stock's native currency from its exchange suffix
function detectTickerCurrency(ticker: string): ZakatCurrency {
  const upper = ticker.trim().toUpperCase();
  if (upper.endsWith(".BK")) return "THB";
  if (upper.endsWith(".SR")) return "SAR";
  return "USD";
}

interface ZakatCalculatorModalProps {
  locale: Locale;
  portfolioHoldings: PortfolioHolding[];
  zakatSyncPayload?: ZakatSyncPayload | null;
  onConsumeZakatSync?: () => void;
  onClose?: () => void;
  mode?: "modal" | "page";
}

// Localized confirmation banners when values are synced from /portfolio
const SYNC_NOTICE_COPY: Record<
  Locale,
  (stocksCount: number, hasCrypto: boolean, scope: "hawl_complete" | "all") => string
> = {
  en: (stocksCount, hasCrypto, scope) => {
    const scopeLabel =
      scope === "hawl_complete" ? "Hawl-complete holdings" : "all current holdings";
    const parts = [
      stocksCount > 0 ? `${stocksCount} stock(s)` : null,
      hasCrypto ? "Crypto market value" : null,
    ]
      .filter(Boolean)
      .join(" & ");
    return `Synced ${parts || "portfolio"} (${scopeLabel}) from Portfolio Tracker. All fields below remain editable.`;
  },
  th: (stocksCount, hasCrypto, scope) => {
    const scopeLabel =
      scope === "hawl_complete" ? "เฉพาะที่ครบเฮาล์แล้ว" : "สินทรัพย์ที่ถือทั้งหมด";
    const parts = [
      stocksCount > 0 ? `หุ้น ${stocksCount} ตัว` : null,
      hasCrypto ? "มูลค่าคริปโต" : null,
    ]
      .filter(Boolean)
      .join(" และ ");
    return `ซิงค์ข้อมูล ${parts || "พอร์ต"} (${scopeLabel}) จากหน้าพอร์ตเรียบร้อยแล้ว คุณสามารถแก้ไขตัวเลขด้านล่างได้ตามต้องการ`;
  },
  ar: (stocksCount, hasCrypto, scope) => {
    const scopeLabel =
      scope === "hawl_complete" ? "الأصول التي أتمت الحول فقط" : "جميع الأصول الحالية";
    const parts = [
      stocksCount > 0 ? `${stocksCount} أسهم` : null,
      hasCrypto ? "قيمة العملات الرقمية" : null,
    ]
      .filter(Boolean)
      .join(" و ");
    return `تمت مزامنة ${parts || "المحفظة"} (${scopeLabel}) من متتبع المحفظة. تبقى جميع الحقول قابلة للتعديل.`;
  },
};

// Safely parses a numeric string input, returning 0 for empty or invalid values
function parseAmount(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function ZakatCalculatorModal({
  locale,
  portfolioHoldings,
  zakatSyncPayload,
  onConsumeZakatSync,
  onClose,
  mode = "modal",
}: ZakatCalculatorModalProps) {
  const isPage = mode === "page";
  const z = TRANSLATIONS[locale].zakatCalculator;
  const isRtl = locale === "ar";

  // Step 1: Nisab & Calendar Basis
  const [currency, setCurrency] = useState<ZakatCurrency>(
    locale === "th" ? "THB" : locale === "ar" ? "SAR" : "USD"
  );
  const [nisabStandard, setNisabStandard] = useState<NisabStandard>("gold");
  const [thaiGoldMode, setThaiGoldMode] = useState<ThaiGoldMode>("thai965");
  const [thaiGoldBahtPrice, setThaiGoldBahtPrice] = useState<string>(
    String(DEFAULT_THAI_GOLD_BAHT_PRICE)
  );
  const [goldPriceLoading, setGoldPriceLoading] = useState(false);
  const [goldPriceUpdatedAt, setGoldPriceUpdatedAt] = useState<string | null>(
    null
  );
  const [goldPriceSource, setGoldPriceSource] = useState<
    "live" | "cache" | "fallback" | null
  >(null);
  // Tracks whether the user manually typed a custom Thai gold price
  const hasManualGoldOverrideRef = useRef(false);
  const [pricePerGram, setPricePerGram] = useState<string>(
    String(
      DEFAULT_GOLD_PRICE_PER_GRAM[
        locale === "th" ? "THB" : locale === "ar" ? "SAR" : "USD"
      ]
    )
  );
  const [calendarBasis, setCalendarBasis] = useState<CalendarBasis>("lunar");

  // Step 2: Stock Zakat entries & editable FX rates
  const [stockEntries, setStockEntries] = useState<ZakatStockEntry[]>([]);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [usdToThb, setUsdToThb] = useState<string>(DEFAULT_USD_TO_THB);
  const [usdToSar, setUsdToSar] = useState<string>(DEFAULT_USD_TO_SAR);

  // Step 3: Other Zakatable Assets & Short-Term Liabilities
  const [cashSavings, setCashSavings] = useState("");
  const [goldSilverValue, setGoldSilverValue] = useState("");
  const [thaiGoldBahtWeight, setThaiGoldBahtWeight] = useState("");
  const [thaiGoldSalungWeight, setThaiGoldSalungWeight] = useState("");
  const [inventoryCrypto, setInventoryCrypto] = useState("");
  const [shortTermDebts, setShortTermDebts] = useState("");

  // Pre-fill calculator fields when arriving from /portfolio "Send to Zakat Calculator"
  useEffect(() => {
    if (!zakatSyncPayload) return;

    const targetCurrency = zakatSyncPayload.currency;
    setCurrency(targetCurrency);
    const defaultPrice =
      nisabStandard === "gold"
        ? DEFAULT_GOLD_PRICE_PER_GRAM[targetCurrency]
        : DEFAULT_SILVER_PRICE_PER_GRAM[targetCurrency];
    setPricePerGram(String(defaultPrice));

    if (zakatSyncPayload.usdToThb > 0) {
      setUsdToThb(zakatSyncPayload.usdToThb.toFixed(2));
    }

    // Populate Stock Zakat entries already converted into the synced currency
    const syncedStocks: ZakatStockEntry[] = zakatSyncPayload.stocks.map(
      (item, idx) => ({
        id: `sync-${item.symbol}-${idx}`,
        ticker: item.symbol,
        marketValue: item.marketValue.toFixed(2),
        sourceCurrency: targetCurrency,
        intent: "longTerm",
        zakatablePct: "30",
      })
    );
    setStockEntries(syncedStocks);

    // Populate Crypto market value into the Inventory & Crypto field
    setInventoryCrypto(
      zakatSyncPayload.cryptoTotal > 0
        ? zakatSyncPayload.cryptoTotal.toFixed(2)
        : ""
    );

    setImportNotice(
      SYNC_NOTICE_COPY[locale](
        syncedStocks.length,
        zakatSyncPayload.cryptoTotal > 0,
        zakatSyncPayload.scope
      )
    );

    onConsumeZakatSync?.();
  }, [zakatSyncPayload, locale, nisabStandard, onConsumeZakatSync]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Fetches live 96.5% Thai gold price per Baht from /api/gold-price with client caching
  const fetchThaiGoldPrice = useCallback(async (forceRefresh = false) => {
    const now = Date.now();
    if (!forceRefresh && clientGoldCache && now < clientGoldCache.expiresAt) {
      if (!hasManualGoldOverrideRef.current) {
        setThaiGoldBahtPrice(String(clientGoldCache.data.pricePerBahtThb));
      }
      setGoldPriceUpdatedAt(clientGoldCache.data.updatedAt);
      setGoldPriceSource(clientGoldCache.data.source);
      return;
    }

    setGoldPriceLoading(true);
    try {
      const url = forceRefresh ? "/api/gold-price?refresh=1" : "/api/gold-price";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch gold price");
      const data = (await res.json()) as GoldPriceApiResponse;

      if (
        typeof data.pricePerBahtThb === "number" &&
        Number.isFinite(data.pricePerBahtThb) &&
        data.pricePerBahtThb > 0
      ) {
        clientGoldCache = {
          data,
          expiresAt: Date.now() + CLIENT_GOLD_CACHE_TTL_MS,
        };
        // Update input on explicit refresh or when user hasn't manually overridden it
        if (forceRefresh || !hasManualGoldOverrideRef.current) {
          hasManualGoldOverrideRef.current = false;
          setThaiGoldBahtPrice(String(data.pricePerBahtThb));
        }
        setGoldPriceUpdatedAt(data.updatedAt || new Date().toISOString());
        setGoldPriceSource(data.source || "live");
      }
    } catch {
      // Never crash the UI; keep the current editable value and mark fallback
      setGoldPriceSource("fallback");
    } finally {
      setGoldPriceLoading(false);
    }
  }, []);

  // Auto-populate live Thai gold price when THB + 96.5% Gold mode is active
  useEffect(() => {
    if (currency === "THB" && nisabStandard === "gold" && thaiGoldMode === "thai965") {
      void fetchThaiGoldPrice(false);
    }
  }, [currency, nisabStandard, thaiGoldMode, fetchThaiGoldPrice]);

  // Update default price/gram when switching currency or Gold/Silver standard
  function handleCurrencyChange(nextCurrency: ZakatCurrency) {
    setCurrency(nextCurrency);
    const defaultPrice =
      nisabStandard === "gold"
        ? DEFAULT_GOLD_PRICE_PER_GRAM[nextCurrency]
        : DEFAULT_SILVER_PRICE_PER_GRAM[nextCurrency];
    setPricePerGram(String(defaultPrice));
  }

  function handleNisabStandardChange(nextStandard: NisabStandard) {
    setNisabStandard(nextStandard);
    const defaultPrice =
      nextStandard === "gold"
        ? DEFAULT_GOLD_PRICE_PER_GRAM[currency]
        : DEFAULT_SILVER_PRICE_PER_GRAM[currency];
    setPricePerGram(String(defaultPrice));
  }

  // Pulls saved Portfolio holdings into the Stock Zakat list in one click
  function handleImportFromPortfolio() {
    if (portfolioHoldings.length === 0) {
      setImportNotice(z.emptyPortfolioMsg);
      return;
    }

    const imported: ZakatStockEntry[] = portfolioHoldings.map((holding, idx) => ({
      id: `pf-${holding.stock.ticker}-${idx}`,
      ticker: holding.stock.ticker,
      marketValue: String(holding.amount),
      sourceCurrency: detectTickerCurrency(holding.stock.ticker),
      intent: "longTerm",
      zakatablePct: "30",
    }));

    setStockEntries(imported);
    setImportNotice(z.importedPortfolioMsg);
  }

  // Adds a blank stock entry row for manual input
  function handleAddStockRow() {
    setStockEntries((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}-${prev.length}`,
        ticker: "",
        marketValue: "",
        sourceCurrency: currency,
        intent: "longTerm",
        zakatablePct: "30",
      },
    ]);
    setImportNotice(null);
  }

  // Updates a single stock row field
  function handleUpdateStockRow(
    id: string,
    patch: Partial<Omit<ZakatStockEntry, "id">>
  ) {
    setStockEntries((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  // Applies one holding intent globally to all stock rows
  function handleApplyIntentToAll(intent: StockHoldingIntent) {
    setStockEntries((prev) => prev.map((row) => ({ ...row, intent })));
  }

  function handleRemoveStockRow(id: string) {
    setStockEntries((prev) => prev.filter((row) => row.id !== id));
  }

  // Converts an amount from one currency to the selected Zakat currency
  function convertCurrency(
    amount: number,
    from: ZakatCurrency,
    to: ZakatCurrency
  ): number {
    if (from === to || amount === 0) return amount;
    const rateThb = parseAmount(usdToThb) || Number(DEFAULT_USD_TO_THB);
    const rateSar = parseAmount(usdToSar) || Number(DEFAULT_USD_TO_SAR);

    // First normalize to USD, then convert to target currency
    const inUsd =
      from === "USD" ? amount : from === "THB" ? amount / rateThb : amount / rateSar;
    if (to === "USD") return inUsd;
    if (to === "THB") return inUsd * rateThb;
    return inUsd * rateSar;
  }

  // Updates THB Gold & Silver value automatically when Thai gold Baht/Salung weights change
  function handleThaiGoldWeightChange(nextBaht: string, nextSalung: string) {
    setThaiGoldBahtWeight(nextBaht);
    setThaiGoldSalungWeight(nextSalung);
    const totalBaht = parseAmount(nextBaht) + parseAmount(nextSalung) / 4;
    const bahtPrice = parseAmount(thaiGoldBahtPrice);
    if (totalBaht > 0 && bahtPrice > 0) {
      setGoldSilverValue((totalBaht * bahtPrice).toFixed(2));
    } else if (!nextBaht && !nextSalung) {
      setGoldSilverValue("");
    }
  }

  // Computes the converted market value of a single stock entry in the active Zakat currency
  function getStockConvertedValue(entry: ZakatStockEntry): number {
    return convertCurrency(
      parseAmount(entry.marketValue),
      entry.sourceCurrency,
      currency
    );
  }

  // Computes the zakatable portion of a single stock entry (in the active Zakat currency)
  function getStockZakatableAmount(entry: ZakatStockEntry): number {
    const value = getStockConvertedValue(entry);
    if (entry.intent === "trading") return value;
    if (entry.intent === "companyPays") return 0;
    const pct = Math.min(100, Math.max(0, parseAmount(entry.zakatablePct)));
    return value * (pct / 100);
  }

  // --- Calculations ---
  const isThai965Mode =
    currency === "THB" && nisabStandard === "gold" && thaiGoldMode === "thai965";
  // Convert 1-Baht 96.5% gold bar price to 24K pure gold price per gram
  const thaiPureGramPrice =
    parseAmount(thaiGoldBahtPrice) / THAI_GOLD_PURE_GRAMS_PER_BAHT;
  const unitPrice = isThai965Mode ? thaiPureGramPrice : parseAmount(pricePerGram);
  const nisabThreshold =
    nisabStandard === "gold"
      ? GOLD_NISAB_GRAMS * unitPrice
      : SILVER_NISAB_GRAMS * unitPrice;

  // Check whether any stock row uses a currency different from the selected Zakat currency
  const hasForeignStocks = stockEntries.some(
    (entry) => entry.sourceCurrency !== currency
  );
  const needsThbRate =
    hasForeignStocks &&
    (currency === "THB" || stockEntries.some((e) => e.sourceCurrency === "THB"));
  const needsSarRate =
    hasForeignStocks &&
    (currency === "SAR" || stockEntries.some((e) => e.sourceCurrency === "SAR"));

  const totalStocksZakatable = stockEntries.reduce(
    (sum, entry) => sum + getStockZakatableAmount(entry),
    0
  );

  const otherGrossAssets =
    parseAmount(cashSavings) +
    parseAmount(goldSilverValue) +
    parseAmount(inventoryCrypto);
  const totalOtherNet = otherGrossAssets - parseAmount(shortTermDebts);

  // Net zakatable wealth cannot be negative
  const netZakatableWealth = Math.max(0, totalStocksZakatable + totalOtherNet);
  const isAboveNisab = nisabThreshold > 0 && netZakatableWealth >= nisabThreshold;
  const zakatRate =
    calendarBasis === "lunar" ? LUNAR_ZAKAT_RATE : SOLAR_ZAKAT_RATE;
  const totalZakatPayable = isAboveNisab ? netZakatableWealth * zakatRate : 0;

  // Formats currency amounts cleanly
  function formatMoney(amount: number): string {
    const formatted = amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${CURRENCY_SYMBOLS[currency]}${formatted}`;
  }

  // Formats an ISO timestamp into a concise local time string (e.g., 14:35)
  function formatUpdatedTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString(
      locale === "th" ? "th-TH" : locale === "ar" ? "ar-SA" : "en-US",
      { hour: "2-digit", minute: "2-digit" }
    );
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role={isPage ? undefined : "dialog"}
      aria-modal={isPage ? undefined : true}
      aria-label={z.modalTitle}
      onClick={isPage ? undefined : onClose}
      className={
        isPage
          ? "mx-auto w-full max-w-4xl px-4 py-8 sm:px-6"
          : "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      }
    >
      <div
        onClick={isPage ? undefined : (e) => e.stopPropagation()}
        className={
          isPage
            ? "flex w-full flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl"
            : "flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
        }
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-bold text-white sm:text-xl">
              {z.modalTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-400">{z.modalSubtitle}</p>
          </div>
          {!isPage && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={z.closeAria}
              className="shrink-0 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:border-slate-700 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Calculator body */}
        <div
          className={`space-y-6 px-5 py-5 text-xs text-slate-300 sm:px-6 ${
            isPage ? "" : "overflow-y-auto"
          }`}
        >
          {/* STEP 1: Nisab & Calendar Basis */}
          <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <h3 className="text-sm font-semibold text-emerald-300">
              {z.step1Title}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Currency selector */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
                  {z.currencyLabel}
                </label>
                <div
                  dir="ltr"
                  className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1"
                >
                  {(["THB", "USD", "SAR"] as ZakatCurrency[]).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => handleCurrencyChange(curr)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                        currency === curr
                          ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Gold / Silver price input (shows Gold Type selector whenever currency === 'THB', regardless of language) */}
              <div>
                {currency === "THB" && (
                  <div className="mb-2">
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">
                      {z.goldTypeLabel}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setThaiGoldMode("thai965")}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                          thaiGoldMode === "thai965"
                            ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {z.thaiGoldLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setThaiGoldMode("pure9999")}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                          thaiGoldMode === "pure9999"
                            ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {z.pureGoldLabel}
                      </button>
                    </div>
                  </div>
                )}

                {isThai965Mode ? (
                  <>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-medium text-slate-400">
                        {z.goldPricePerBahtLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => void fetchThaiGoldPrice(true)}
                        disabled={goldPriceLoading}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {goldPriceLoading
                          ? z.goldRefreshingLabel
                          : z.goldRefreshButton}
                      </button>
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={thaiGoldBahtPrice}
                      onChange={(e) => {
                        hasManualGoldOverrideRef.current = true;
                        setThaiGoldBahtPrice(e.target.value);
                      }}
                      className="w-full rounded-lg border border-amber-500/40 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                    />
                    {goldPriceUpdatedAt && (
                      <p className="mt-1 text-[10px] text-slate-500">
                        {z.goldLastUpdatedLabel}:{" "}
                        <span dir="ltr" className="font-mono">
                          {formatUpdatedTime(goldPriceUpdatedAt)}
                        </span>
                        {goldPriceSource === "fallback" && (
                          <span className="ms-1.5 text-amber-400/80">
                            · {z.goldFallbackNote}
                          </span>
                        )}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] text-amber-300/90">
                      {z.thaiGoldPureRateNote}:{" "}
                      <span dir="ltr" className="font-mono font-semibold">
                        {formatMoney(thaiPureGramPrice)}/g
                      </span>{" "}
                      · 85g Nisab:{" "}
                      <span dir="ltr" className="font-mono font-semibold">
                        {formatMoney(nisabThreshold)}
                      </span>{" "}
                      (≈ {THAI_GOLD_NISAB_BAHT.toFixed(2)}{" "}
                      {z.thaiGoldNisabBahtUnit})
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {z.goldConversionHint}
                    </p>
                  </>
                ) : (
                  <>
                    <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
                      {nisabStandard === "gold"
                        ? currency === "THB"
                          ? z.goldPricePerGramLabel
                          : `${z.pricePerGramGold} (${currency})`
                        : `${z.pricePerGramSilver} (${currency})`}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={pricePerGram}
                      onChange={(e) => setPricePerGram(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                    />
                  </>
                )}
              </div>

              {/* Nisab Standard toggle: Gold 85g vs Silver 595g */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
                  {z.nisabStandardLabel}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleNisabStandardChange("gold")}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      nisabStandard === "gold"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {z.nisabGoldOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNisabStandardChange("silver")}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      nisabStandard === "silver"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {z.nisabSilverOption}
                  </button>
                </div>
              </div>

              {/* Calendar toggle: Lunar (2.5%) vs Solar (2.577%) */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
                  {z.calendarLabel}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCalendarBasis("lunar")}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      calendarBasis === "lunar"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {z.calendarLunar}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarBasis("solar")}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      calendarBasis === "solar"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {z.calendarSolar}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* STEP 2: Stock Zakat Calculator */}
          <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-emerald-300">
                  {z.step2Title}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {z.step2Subtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleImportFromPortfolio}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  {z.importPortfolioButton} ({portfolioHoldings.length})
                </button>
                <button
                  type="button"
                  onClick={handleAddStockRow}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:text-white"
                >
                  {z.addStockRowButton}
                </button>
              </div>
            </div>

            {importNotice && (
              <p className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px] text-slate-300">
                {importNotice}
              </p>
            )}

            {/* Editable FX Rate bar shown whenever imported/added stocks differ from active Zakat currency */}
            {hasForeignStocks && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                <span className="font-semibold">{z.fxBoxTitle}:</span>
                {needsThbRate && (
                  <label
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono"
                  >
                    <span>1 USD =</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={usdToThb}
                      onChange={(e) => setUsdToThb(e.target.value)}
                      className="w-20 rounded border border-amber-500/40 bg-slate-950 px-2 py-0.5 text-xs text-amber-100 outline-none focus:border-amber-400"
                    />
                    <span>THB</span>
                  </label>
                )}
                {needsSarRate && (
                  <label
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono"
                  >
                    <span>1 USD =</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={usdToSar}
                      onChange={(e) => setUsdToSar(e.target.value)}
                      className="w-20 rounded border border-amber-500/40 bg-slate-950 px-2 py-0.5 text-xs text-amber-100 outline-none focus:border-amber-400"
                    />
                    <span>SAR</span>
                  </label>
                )}
              </div>
            )}

            {/* Global holding intent quick-apply buttons when 1+ stocks exist */}
            {stockEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400">{z.applyAllIntentLabel}</span>
                <button
                  type="button"
                  onClick={() => handleApplyIntentToAll("trading")}
                  className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  100%
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyIntentToAll("longTerm")}
                  className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  30%
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyIntentToAll("companyPays")}
                  className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  0%
                </button>
              </div>
            )}

            {stockEntries.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-800 px-3.5 py-4 text-center text-xs text-slate-500">
                {z.noStocksNote}
              </p>
            ) : (
              <div className="space-y-2.5">
                {stockEntries.map((entry) => {
                  const rowConverted = getStockConvertedValue(entry);
                  const rowZakatable = getStockZakatableAmount(entry);
                  const isForeignRow = entry.sourceCurrency !== currency;
                  return (
                    <div
                      key={entry.id}
                      className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/70 p-3"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={entry.ticker}
                          onChange={(e) =>
                            handleUpdateStockRow(entry.id, {
                              ticker: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder={z.stockTickerPlaceholder}
                          dir="ltr"
                          className="w-28 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                        />
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={entry.marketValue}
                          onChange={(e) =>
                            handleUpdateStockRow(entry.id, {
                              marketValue: e.target.value,
                            })
                          }
                          placeholder={`${z.stockValuePlaceholder} (${entry.sourceCurrency})`}
                          className="min-w-[130px] flex-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                        />
                        {/* Per-row currency selector so USD/THB/SAR values are never mixed raw */}
                        <select
                          dir="ltr"
                          value={entry.sourceCurrency}
                          onChange={(e) =>
                            handleUpdateStockRow(entry.id, {
                              sourceCurrency: e.target.value as ZakatCurrency,
                            })
                          }
                          aria-label={z.currencyLabel}
                          className="rounded-md border border-slate-800 bg-slate-950 px-2 py-1.5 font-mono text-xs font-semibold text-amber-300 outline-none focus:border-emerald-500/60"
                        >
                          <option value="USD">USD</option>
                          <option value="THB">THB</option>
                          <option value="SAR">SAR</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveStockRow(entry.id)}
                          aria-label={z.removeRowAria}
                          className="rounded-md border border-slate-800 px-2 py-1.5 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          ✕
                        </button>
                      </div>

                      {isForeignRow && parseAmount(entry.marketValue) > 0 && (
                        <div className="text-[11px] text-amber-300/90">
                          {z.fxConvertedShort}:{" "}
                          <span dir="ltr" className="inline-block font-mono">
                            {CURRENCY_SYMBOLS[entry.sourceCurrency]}
                            {parseAmount(entry.marketValue).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            → {formatMoney(rowConverted)}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <select
                          value={entry.intent}
                          onChange={(e) =>
                            handleUpdateStockRow(entry.id, {
                              intent: e.target.value as StockHoldingIntent,
                            })
                          }
                          className="min-w-[200px] flex-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-500/60"
                        >
                          <option value="trading">{z.intentTrading}</option>
                          <option value="longTerm">{z.intentLongTerm}</option>
                          <option value="companyPays">
                            {z.intentCompanyPays}
                          </option>
                        </select>

                        {entry.intent === "longTerm" && (
                          <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <span>{z.zakatablePctLabel}</span>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="any"
                              value={entry.zakatablePct}
                              onChange={(e) =>
                                handleUpdateStockRow(entry.id, {
                                  zakatablePct: e.target.value,
                                })
                              }
                              className="w-16 rounded-md border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                            />
                          </label>
                        )}

                        <span className="text-[11px] font-medium text-emerald-300">
                          {z.zakatableAmountShort}:{" "}
                          <span dir="ltr" className="inline-block font-mono">
                            {formatMoney(rowZakatable)}
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* STEP 3: Other Zakatable Assets & Liabilities */}
          <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <h3 className="text-sm font-semibold text-emerald-300">
              {z.step3Title}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  {z.cashLabel} ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cashSavings}
                  onChange={(e) => setCashSavings(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  {currency === "THB"
                    ? z.goldValueLabel
                    : `${z.goldSilverLabel} (${currency})`}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={goldSilverValue}
                  onChange={(e) => setGoldSilverValue(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                />

                {/* Optional Thai Gold 96.5% Baht & Salung weight helper (shown whenever currency === 'THB') */}
                {currency === "THB" && (
                  <div className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/5 p-2">
                    <div className="mb-1.5 text-[10px] font-medium text-amber-300/90">
                      {z.thaiGoldWeightHelperLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[10px] text-slate-400">
                          {z.thaiGoldWeightLabel}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={thaiGoldBahtWeight}
                          onChange={(e) =>
                            handleThaiGoldWeightChange(
                              e.target.value,
                              thaiGoldSalungWeight
                            )
                          }
                          placeholder="0"
                          className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-slate-100 outline-none focus:border-amber-400/60"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] text-slate-400">
                          {z.thaiGoldSalungLabel}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={thaiGoldSalungWeight}
                          onChange={(e) =>
                            handleThaiGoldWeightChange(
                              thaiGoldBahtWeight,
                              e.target.value
                            )
                          }
                          placeholder="0"
                          className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-slate-100 outline-none focus:border-amber-400/60"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  {z.inventoryCryptoLabel} ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={inventoryCrypto}
                  onChange={(e) => setInventoryCrypto(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-rose-300/90">
                  {z.debtsLabel} ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={shortTermDebts}
                  onChange={(e) => setShortTermDebts(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-rose-500/30 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-400/60"
                />
              </div>
            </div>
          </section>

          {/* STEP 4: Clear Zakat Summary Result Card */}
          <section className="space-y-3 rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                {z.step4Title}
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isAboveNisab
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "bg-slate-800 text-slate-300 ring-1 ring-slate-700"
                }`}
              >
                {isAboveNisab ? z.statusAboveNisab : z.statusBelowNisab}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">
                  {z.totalStocksZakatable}
                </div>
                <div
                  dir="ltr"
                  className="mt-1 font-mono text-sm font-semibold text-slate-100"
                >
                  {formatMoney(totalStocksZakatable)}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">
                  {z.totalOtherNet}
                </div>
                <div
                  dir="ltr"
                  className="mt-1 font-mono text-sm font-semibold text-slate-100"
                >
                  {formatMoney(totalOtherNet)}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">
                  {z.netZakatableWealth}
                </div>
                <div
                  dir="ltr"
                  className="mt-1 font-mono text-sm font-bold text-white"
                >
                  {formatMoney(netZakatableWealth)}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">
                  {z.nisabThresholdLabel}
                </div>
                <div
                  dir="ltr"
                  className="mt-1 font-mono text-sm font-semibold text-amber-300"
                >
                  {formatMoney(nisabThreshold)}
                </div>
                {currency === "THB" && nisabStandard === "gold" && (
                  <div className="mt-0.5 text-[10px] text-amber-300/80">
                    ≈ {THAI_GOLD_NISAB_BAHT.toFixed(2)} {z.thaiGoldNisabBahtUnit}
                  </div>
                )}
              </div>
            </div>

            {/* Highlighted Total Zakat Payable */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-slate-950/90 px-4 py-3.5">
              <div>
                <div className="text-xs font-semibold text-emerald-300">
                  {z.totalZakatPayable}
                </div>
                <div className="text-[11px] text-slate-400">
                  {z.zakatRateLabel}:{" "}
                  <span dir="ltr" className="inline-block font-mono">
                    {calendarBasis === "lunar" ? "2.5%" : "2.577%"}
                  </span>
                </div>
              </div>
              <div
                dir="ltr"
                className="font-mono text-2xl font-bold text-emerald-300"
              >
                {formatMoney(totalZakatPayable)}
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              {z.shariahRefNote}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
