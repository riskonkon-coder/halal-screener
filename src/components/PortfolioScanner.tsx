"use client";

import { useEffect, useState } from "react";
import type { Stock } from "@/data/stocks";
import type { SearchSuggestion } from "@/app/api/search/route";
import {
  formatLimitLabel,
  screenStock,
  SHARIAH_STANDARDS,
  type ShariahStandard,
} from "@/lib/shariah";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import {
  computeHawlInfo,
  convertCurrency,
  HAWL_DAYS,
  type PortfolioCurrency,
} from "@/lib/portfolio";

// Key used to persist portfolio holdings in browser localStorage
export const PORTFOLIO_STORAGE_KEY = "halal-screener-portfolio";

// Default USD/THB fallback rate for aggregating mixed-currency holdings
const DEFAULT_USD_TO_THB = 34.5;

// Shape of a single stock position stored in the user's portfolio
export interface PortfolioHolding {
  stock: Stock;
  amount: number;
  annualDividends?: number;
  // Optional override for Tathir purification % (defaults to stock.nonCompliantRevenuePct)
  customNonCompliantPct?: number;
  // Optional purchase date (ISO YYYY-MM-DD) used for 354-day Hijri Hawl tracking
  purchaseDate?: string;
  // Optional share/unit quantity
  quantity?: number;
  // Optional average price per unit (derived when amount & quantity are both provided)
  pricePerUnit?: number;
  // Currency unit for this holding ("USD" | "THB")
  currency?: PortfolioCurrency;
}

// Editable fields for updating an existing portfolio holding
export interface PortfolioHoldingUpdate {
  amount: number;
  annualDividends?: number;
  customNonCompliantPct?: number;
  purchaseDate?: string;
  quantity?: number;
  pricePerUnit?: number;
  currency?: PortfolioCurrency;
}

interface PortfolioScannerProps {
  holdings: PortfolioHolding[];
  availableStocks: Stock[];
  standard: ShariahStandard;
  locale: Locale;
  portfolioCurrency?: PortfolioCurrency;
  onCurrencyChange?: (currency: PortfolioCurrency) => void;
  prefillTicker?: string | null;
  onPrefillConsumed?: () => void;
  onAddHolding: (holding: PortfolioHolding) => void;
  onUpdateHolding: (ticker: string, updates: PortfolioHoldingUpdate) => void;
  onRemoveHolding: (ticker: string) => void;
  onSelectStock: (stock: Stock) => void;
}

// Helper: checks whether a weighted ratio passes the active Shariah threshold
function passesThreshold(value: number, limit: number): boolean {
  return limit === 0 ? value <= 0 : value < limit;
}

// Helper: estimates annual dividends from dividend yield % when left blank
export function estimateAnnualDividends(
  stock: Stock,
  amount: number
): number | undefined {
  const yieldPct = stock.financials?.dividendYieldPct;
  if (yieldPct === undefined || yieldPct === null || yieldPct <= 0) {
    return undefined;
  }
  return Number(((amount * yieldPct) / 100).toFixed(2));
}

// Helper: formats monetary figures with explicit currency symbol + code (e.g. "$18,000.00 USD" or "฿18,000.00 THB")
function formatMoneyWithCurrency(
  value: number,
  currency: PortfolioCurrency
): string {
  const symbol = currency === "THB" ? "฿" : "$";
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted} ${currency}`;
}

export default function PortfolioScanner({
  holdings,
  availableStocks,
  standard,
  locale,
  portfolioCurrency = "USD",
  onCurrencyChange,
  prefillTicker,
  onPrefillConsumed,
  onAddHolding,
  onUpdateHolding,
  onRemoveHolding,
  onSelectStock,
}: PortfolioScannerProps) {
  const t = TRANSLATIONS[locale];
  const thresholds = SHARIAH_STANDARDS[standard];

  // Active display currency (falls back to local state if parent doesn't control it)
  const [localCurrency, setLocalCurrency] =
    useState<PortfolioCurrency>(portfolioCurrency);
  const activeCurrency = onCurrencyChange ? portfolioCurrency : localCurrency;
  const handleCurrencyChange = (next: PortfolioCurrency) => {
    if (onCurrencyChange) {
      onCurrencyChange(next);
    } else {
      setLocalCurrency(next);
    }
    setHoldingCurrencyInput(next);
  };

  // Add Holding form state
  const [tickerInput, setTickerInput] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [holdingCurrencyInput, setHoldingCurrencyInput] =
    useState<PortfolioCurrency>(activeCurrency);
  const [dividendsInput, setDividendsInput] = useState("");
  const [purchaseDateInput, setPurchaseDateInput] = useState("");
  const [quantityInput, setQuantityInput] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Autocomplete state for the Add Holding ticker input
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Inline edit state for an existing holding card
  const [editingTicker, setEditingTicker] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editCurrency, setEditCurrency] =
    useState<PortfolioCurrency>(activeCurrency);
  const [editDividends, setEditDividends] = useState("");
  const [editCustomPct, setEditCustomPct] = useState("");
  const [editPurchaseDate, setEditPurchaseDate] = useState("");
  const [editQuantity, setEditQuantity] = useState("");

  // Pre-fill ticker when user clicks "+ Move to Portfolio" from the Watchlist tab
  useEffect(() => {
    if (prefillTicker && prefillTicker.trim().length > 0) {
      setTickerInput(prefillTicker.trim().toUpperCase());
      setShowSuggestions(false);
      onPrefillConsumed?.();
    }
  }, [prefillTicker, onPrefillConsumed]);

  // Debounced autocomplete via /api/search when typing a ticker or company name
  useEffect(() => {
    const query = tickerInput.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.results)
          ? (data.results as SearchSuggestion[])
          : [];
        setSuggestions(items);
        setShowSuggestions(items.length > 0);
        setActiveIndex(-1);
      } catch {
        // Ignore aborted or failed autocomplete requests
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [tickerInput]);

  // Resolves a stock from already-loaded stocks or fetches live data via /api/screen
  async function resolveStock(rawInput: string): Promise<Stock | null> {
    const trimmed = rawInput.trim();
    const symbol = trimmed.toUpperCase();

    // 1. Check if this ticker is already loaded in memory (built-in or watchlist)
    const existing = availableStocks.find(
      (s) => s.ticker.toUpperCase() === symbol
    );
    if (existing) return existing;

    // 2. Fetch fresh live data from /api/screen
    const res = await fetch(`/api/screen?ticker=${encodeURIComponent(symbol)}`);
    if (res.ok) {
      const data = await res.json();
      return (data.stock as Stock) ?? null;
    }

    // 3. Fallback: resolve company name via /api/search and screen top match
    const searchRes = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const topMatch = Array.isArray(searchData.results)
        ? (searchData.results[0] as SearchSuggestion | undefined)
        : undefined;
      if (topMatch && topMatch.symbol.toUpperCase() !== symbol) {
        const retryRes = await fetch(
          `/api/screen?ticker=${encodeURIComponent(topMatch.symbol)}`
        );
        if (retryRes.ok) {
          const retryData = await retryRes.json();
          return (retryData.stock as Stock) ?? null;
        }
      }
    }

    return null;
  }

  // Handles submitting the Add Holding form
  async function handleAddSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsedAmount = Number(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError(t.portfolioErrorInvalidAmount);
      return;
    }

    if (!tickerInput.trim()) {
      setFormError(t.portfolioErrorTickerNotFound);
      return;
    }

    setIsAdding(true);
    setShowSuggestions(false);
    setActiveIndex(-1);

    try {
      const stock = await resolveStock(tickerInput);
      if (!stock) {
        setFormError(t.portfolioErrorTickerNotFound);
        return;
      }

      // Use entered dividends if provided, otherwise auto-estimate from dividend yield %
      const trimmedDiv = dividendsInput.trim();
      const parsedDiv = trimmedDiv === "" ? undefined : Number(trimmedDiv);
      const finalDividends =
        parsedDiv !== undefined && Number.isFinite(parsedDiv) && parsedDiv >= 0
          ? parsedDiv
          : estimateAnnualDividends(stock, parsedAmount);

      // Parse optional quantity and purchase date
      const trimmedQty = quantityInput.trim();
      const parsedQty = trimmedQty === "" ? undefined : Number(trimmedQty);
      const finalQty =
        parsedQty !== undefined && Number.isFinite(parsedQty) && parsedQty > 0
          ? parsedQty
          : undefined;
      const finalDate = purchaseDateInput.trim() || undefined;
      const derivedPrice =
        finalQty !== undefined
          ? Number((parsedAmount / finalQty).toFixed(4))
          : undefined;

      onAddHolding({
        stock,
        amount: parsedAmount,
        annualDividends: finalDividends,
        purchaseDate: finalDate,
        quantity: finalQty,
        pricePerUnit: derivedPrice,
        currency: holdingCurrencyInput,
      });

      // Reset inputs on success
      setTickerInput("");
      setAmountInput("");
      setDividendsInput("");
      setPurchaseDateInput("");
      setQuantityInput("");
      setSuggestions([]);
    } catch {
      setFormError(t.portfolioErrorNetwork);
    } finally {
      setIsAdding(false);
    }
  }

  // Opens inline editor for a specific holding
  function startEditing(holding: PortfolioHolding) {
    setEditingTicker(holding.stock.ticker);
    setEditAmount(String(holding.amount));
    setEditCurrency(holding.currency ?? activeCurrency);
    setEditDividends(
      holding.annualDividends !== undefined ? String(holding.annualDividends) : ""
    );
    setEditCustomPct(
      holding.customNonCompliantPct !== undefined
        ? String(holding.customNonCompliantPct)
        : ""
    );
    setEditPurchaseDate(holding.purchaseDate ?? "");
    setEditQuantity(
      holding.quantity !== undefined ? String(holding.quantity) : ""
    );
  }

  // Saves inline edits for a holding
  function saveEditing(ticker: string) {
    const parsedAmount = Number(editAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return;

    const trimmedDiv = editDividends.trim();
    const parsedDiv = trimmedDiv === "" ? undefined : Number(trimmedDiv);
    const trimmedPct = editCustomPct.trim();
    const parsedPct = trimmedPct === "" ? undefined : Number(trimmedPct);
    const trimmedQty = editQuantity.trim();
    const parsedQty = trimmedQty === "" ? undefined : Number(trimmedQty);
    const finalQty =
      parsedQty !== undefined && Number.isFinite(parsedQty) && parsedQty > 0
        ? parsedQty
        : undefined;
    const finalDate = editPurchaseDate.trim() || undefined;
    const derivedPrice =
      finalQty !== undefined
        ? Number((parsedAmount / finalQty).toFixed(4))
        : undefined;

    onUpdateHolding(ticker, {
      amount: parsedAmount,
      currency: editCurrency,
      annualDividends:
        parsedDiv !== undefined && Number.isFinite(parsedDiv) && parsedDiv >= 0
          ? parsedDiv
          : undefined,
      customNonCompliantPct:
        parsedPct !== undefined &&
        Number.isFinite(parsedPct) &&
        parsedPct >= 0 &&
        parsedPct <= 100
          ? parsedPct
          : undefined,
      purchaseDate: finalDate,
      quantity: finalQty,
      pricePerUnit: derivedPrice,
    });
    setEditingTicker(null);
  }

  // --- Weighted Portfolio Risk Analysis (normalized into activeCurrency) ---
  const totalValue = holdings.reduce((sum, h) => {
    const hCurrency = h.currency ?? activeCurrency;
    return sum + convertCurrency(h.amount, hCurrency, activeCurrency, DEFAULT_USD_TO_THB);
  }, 0);

  // Pair each holding with its weight, active Shariah screening result, and Hawl status
  const evaluatedHoldings = holdings.map((holding) => {
    const holdingCurrency = holding.currency ?? activeCurrency;
    const normalizedAmount = convertCurrency(
      holding.amount,
      holdingCurrency,
      activeCurrency,
      DEFAULT_USD_TO_THB
    );
    const weight = totalValue > 0 ? normalizedAmount / totalValue : 0;
    const result = screenStock(holding.stock, standard);
    const effectiveDividends = holding.annualDividends ?? 0;
    const effectivePurificationPct =
      holding.customNonCompliantPct ?? holding.stock.nonCompliantRevenuePct;
    const purificationAmount =
      effectiveDividends * (effectivePurificationPct / 100);
    const normalizedPurification = convertCurrency(
      purificationAmount,
      holdingCurrency,
      activeCurrency,
      DEFAULT_USD_TO_THB
    );
    const hawl = holding.purchaseDate
      ? computeHawlInfo(holding.purchaseDate)
      : null;

    return {
      holding,
      holdingCurrency,
      normalizedAmount,
      weight,
      result,
      effectivePurificationPct,
      purificationAmount,
      normalizedPurification,
      hawl,
    };
  });

  // Halal vs Not Halal allocation by investment weight
  const halalValue = evaluatedHoldings
    .filter((item) => item.result.status === "Halal")
    .reduce((sum, item) => sum + item.normalizedAmount, 0);
  const halalPct = totalValue > 0 ? (halalValue / totalValue) * 100 : 0;
  const notHalalPct = totalValue > 0 ? 100 - halalPct : 0;

  // Weighted average Shariah ratios: Σ(weight_i × ratio_i)
  const weightedRevenuePct = evaluatedHoldings.reduce(
    (sum, item) => sum + item.weight * item.holding.stock.nonCompliantRevenuePct,
    0
  );
  const weightedDebtPct = evaluatedHoldings.reduce(
    (sum, item) => sum + item.weight * item.holding.stock.debtToMarketCapPct,
    0
  );
  const weightedDepositsPct = evaluatedHoldings.reduce(
    (sum, item) =>
      sum + item.weight * item.holding.stock.interestDepositsToMarketCapPct,
    0
  );

  // Total portfolio purification (Tathir) across all holdings in activeCurrency
  const totalPurification = evaluatedHoldings.reduce(
    (sum, item) => sum + item.normalizedPurification,
    0
  );

  const weightedRatioCards = [
    {
      label: t.portfolioWeightedRevenue,
      value: weightedRevenuePct,
      limit: thresholds.maxNonCompliantRevenue,
      passed: passesThreshold(weightedRevenuePct, thresholds.maxNonCompliantRevenue),
    },
    {
      label: t.portfolioWeightedDebt,
      value: weightedDebtPct,
      limit: thresholds.maxDebtRatio,
      passed: passesThreshold(weightedDebtPct, thresholds.maxDebtRatio),
    },
    {
      label: t.portfolioWeightedDeposits,
      value: weightedDepositsPct,
      limit: thresholds.maxDepositRatio,
      passed: passesThreshold(weightedDepositsPct, thresholds.maxDepositRatio),
    },
  ];

  return (
    <section aria-label={t.portfolioTitle} className="space-y-6">
      {/* Section Header + Portfolio Currency Selector */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">{t.portfolioTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.portfolioSubtitle}</p>
        </div>

        {/* Display currency toggle (USD / THB) */}
        <div
          role="group"
          aria-label={t.portfolioCurrencyLabel}
          className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-1"
        >
          <span className="px-2 text-[11px] font-medium text-slate-400">
            {t.portfolioCurrencyLabel}:
          </span>
          {(["USD", "THB"] as const).map((curr) => {
            const isActive = activeCurrency === curr;
            return (
              <button
                key={curr}
                type="button"
                onClick={() => handleCurrencyChange(curr)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {curr === "USD" ? "$ USD" : "฿ THB"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Holding Form */}
      <form
        onSubmit={handleAddSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      >
        <h3 className="mb-3 text-sm font-semibold text-slate-100">
          {t.portfolioAddTitle}
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          {/* Ticker / Company input with /api/search autocomplete */}
          <div className="relative">
            <label
              htmlFor="portfolio-ticker"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioTickerLabel}
            </label>
            <input
              id="portfolio-ticker"
              type="text"
              value={tickerInput}
              onChange={(e) => setTickerInput(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => {
                setShowSuggestions(false);
                setActiveIndex(-1);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShowSuggestions(false);
                  setActiveIndex(-1);
                  return;
                }
                if (!showSuggestions || suggestions.length === 0) return;

                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                  );
                } else if (e.key === "Enter" && activeIndex >= 0) {
                  e.preventDefault();
                  const picked = suggestions[activeIndex];
                  if (picked) {
                    setTickerInput(picked.symbol);
                    setShowSuggestions(false);
                    setActiveIndex(-1);
                  }
                }
              }}
              placeholder={t.portfolioTickerPlaceholder}
              autoComplete="off"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
            />

            {showSuggestions && suggestions.length > 0 && (
              <ul
                role="listbox"
                aria-label={t.suggestionsAria}
                className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-2xl"
              >
                {suggestions.map((item, idx) => (
                  <li key={`${item.symbol}-${item.exchange}`} role="option" aria-selected={idx === activeIndex}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setTickerInput(item.symbol);
                        setShowSuggestions(false);
                        setActiveIndex(-1);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-start transition ${
                        idx === activeIndex ? "bg-slate-800/90" : "hover:bg-slate-900"
                      }`}
                    >
                      <div className="min-w-0">
                        <div dir="ltr" className="font-mono text-xs font-semibold text-emerald-400">
                          {item.symbol}
                        </div>
                        <div dir="ltr" className="inline-block max-w-full truncate text-xs text-slate-300">
                          {item.name}
                        </div>
                      </div>
                      {item.exchange && (
                        <span dir="ltr" className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                          {item.exchange}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Investment Amount (> 0) */}
          <div>
            <label
              htmlFor="portfolio-amount"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioAmountLabel}
            </label>
            <input
              id="portfolio-amount"
              type="number"
              min="0.01"
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={t.portfolioAmountPlaceholder}
              dir="ltr"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
            />
          </div>

          {/* Optional Annual Dividends */}
          <div>
            <label
              htmlFor="portfolio-dividends"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioDividendsLabel}
            </label>
            <input
              id="portfolio-dividends"
              type="number"
              min="0"
              step="any"
              value={dividendsInput}
              onChange={(e) => setDividendsInput(e.target.value)}
              placeholder={t.portfolioDividendsPlaceholder}
              dir="ltr"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
            />
          </div>

          {/* Holding Currency */}
          <div>
            <label
              htmlFor="portfolio-currency"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioCurrencyLabel}
            </label>
            <select
              id="portfolio-currency"
              value={holdingCurrencyInput}
              onChange={(e) =>
                setHoldingCurrencyInput(e.target.value as PortfolioCurrency)
              }
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-500/60"
            >
              <option value="USD">$ USD</option>
              <option value="THB">฿ THB</option>
            </select>
          </div>
        </div>

        {/* Second Row: Optional Purchase Date, Optional Quantity, and Submit */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Optional Purchase Date (for Hawl calculation) */}
          <div>
            <label
              htmlFor="portfolio-purchase-date"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioPurchaseDateLabel}
            </label>
            <input
              id="portfolio-purchase-date"
              type="date"
              value={purchaseDateInput}
              onChange={(e) => setPurchaseDateInput(e.target.value)}
              dir="ltr"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-500/60"
            />
          </div>

          {/* Optional Quantity / Shares */}
          <div>
            <label
              htmlFor="portfolio-quantity"
              className="mb-1 block text-xs text-slate-400"
            >
              {t.portfolioQuantityLabel}
            </label>
            <input
              id="portfolio-quantity"
              type="number"
              min="0.0001"
              step="any"
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value)}
              placeholder={t.portfolioQuantityPlaceholder}
              dir="ltr"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
            />
          </div>

          {/* Submit button */}
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isAdding || !tickerInput.trim() || !amountInput.trim()}
              className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdding ? t.portfolioAddingButton : t.portfolioAddButton}
            </button>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            {formError}
          </div>
        )}
      </form>

      {/* Empty state vs. Portfolio Analytics + Holdings List */}
      {holdings.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            {t.portfolioEmptyTitle}
          </p>
          <p className="mt-1 text-sm text-slate-400">{t.portfolioEmptyDesc}</p>
        </div>
      ) : (
        <>
          {/* Top Summary Row: Total Portfolio Value + Halal Allocation Stacked Bar */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs font-medium text-slate-400">
                {t.portfolioTotalValue}
              </p>
              <p dir="ltr" className="mt-2 font-mono text-2xl font-bold text-white">
                {formatMoneyWithCurrency(totalValue, activeCurrency)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-300">
                  {t.portfolioHalalAllocation}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-400">
                    {t.statusHalal}:{" "}
                    <span dir="ltr" className="inline-block font-mono font-semibold">
                      {halalPct.toFixed(1)}%
                    </span>
                  </span>
                  <span className="text-rose-400">
                    {t.statusNotHalal}:{" "}
                    <span dir="ltr" className="inline-block font-mono font-semibold">
                      {notHalalPct.toFixed(1)}%
                    </span>
                  </span>
                </div>
              </div>

              {/* Horizontal green/red stacked bar */}
              <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                {halalPct > 0 && (
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${halalPct}%` }}
                  />
                )}
                {notHalalPct > 0 && (
                  <div
                    className="h-full bg-rose-500 transition-all"
                    style={{ width: `${notHalalPct}%` }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* 3 Weighted Average Ratio Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {weightedRatioCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">
                    {card.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      card.passed
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {card.passed ? t.passLabel : t.failLabel}
                  </span>
                </div>

                <p dir="ltr" className="mt-2 font-mono text-xl font-bold text-white">
                  {card.value.toFixed(2)}%
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {t.limitLabel}:{" "}
                  <span dir="ltr" className="inline-block font-mono">
                    {formatLimitLabel(card.limit)}
                  </span>
                </p>
              </div>
            ))}
          </div>

          {/* Total Portfolio Purification (Tathir) Card */}
          <div className="flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-amber-300">
                {t.portfolioPurificationTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {t.portfolioPurificationDesc}
              </p>
            </div>
            <div dir="ltr" className="shrink-0 font-mono text-2xl font-bold text-amber-300">
              {formatMoneyWithCurrency(totalPurification, activeCurrency)}
            </div>
          </div>

          {/* Holdings List */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-200">
              {t.portfolioHoldingsTitle} ({holdings.length})
            </h3>

            <div className="space-y-3">
              {evaluatedHoldings.map(
                ({
                  holding,
                  holdingCurrency,
                  weight,
                  result,
                  effectivePurificationPct,
                  purificationAmount,
                  hawl,
                }) => {
                  const isHalal = result.status === "Halal";
                  const isEditing = editingTicker === holding.stock.ticker;

                  return (
                    <div
                      key={holding.stock.ticker}
                      className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Clickable stock header opens the Stock Detail Modal */}
                        <button
                          type="button"
                          onClick={() => onSelectStock(holding.stock)}
                          className="min-w-0 flex-1 text-start"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span dir="ltr" className="font-mono text-base font-bold text-white">
                              {holding.stock.ticker}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                isHalal
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                  : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                              }`}
                            >
                              {isHalal ? t.statusHalal : t.statusNotHalal}
                            </span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                              {t.portfolioWeightLabel}:{" "}
                              <span dir="ltr" className="inline-block font-mono">
                                {(weight * 100).toFixed(1)}%
                              </span>
                            </span>
                            {holding.quantity !== undefined && holding.quantity > 0 && (
                              <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300">
                                {t.portfolioQuantityShort}:{" "}
                                <span dir="ltr" className="inline-block font-mono">
                                  {holding.quantity}
                                </span>
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            <span dir="ltr" className="inline-block">
                              {holding.stock.name}
                            </span>
                          </p>
                        </button>

                        {/* Metrics & Actions */}
                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          <div>
                            <span className="block text-[10px] text-slate-400">
                              {t.portfolioAmountLabel}
                            </span>
                            <span dir="ltr" className="font-mono font-semibold text-white">
                              {formatMoneyWithCurrency(holding.amount, holdingCurrency)}
                            </span>
                          </div>

                          <div>
                            <span className="block text-[10px] text-slate-400">
                              {t.portfolioDebtShort} / {t.portfolioDepositsShort}
                            </span>
                            <span dir="ltr" className="font-mono text-slate-200">
                              {holding.stock.debtToMarketCapPct.toFixed(1)}% /{" "}
                              {holding.stock.interestDepositsToMarketCapPct.toFixed(1)}%
                            </span>
                          </div>

                          <div>
                            <span className="block text-[10px] text-slate-400">
                              {t.portfolioDividendsShort}
                            </span>
                            <span dir="ltr" className="font-mono text-slate-200">
                              {formatMoneyWithCurrency(
                                holding.annualDividends ?? 0,
                                holdingCurrency
                              )}{" "}
                              ({effectivePurificationPct.toFixed(1)}% →{" "}
                              {formatMoneyWithCurrency(
                                purificationAmount,
                                holdingCurrency
                              )}
                              )
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                isEditing
                                  ? setEditingTicker(null)
                                  : startEditing(holding)
                              }
                              className="rounded-lg border border-slate-700 bg-slate-950/60 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                            >
                              {isEditing ? t.portfolioQuickAddCancel : t.portfolioEditButton}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveHolding(holding.stock.ticker)}
                              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/20"
                            >
                              {t.portfolioRemoveButton}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Unified 354-day Hijri Hawl Status Row */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px]">
                        {hawl ? (
                          <>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-slate-400">
                                {t.portfolioHawlLabel}:
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                  hawl.status === "complete"
                                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                    : hawl.status === "approaching"
                                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                                    : "border-sky-500/30 bg-sky-500/10 text-sky-300"
                                }`}
                              >
                                {hawl.status === "complete"
                                  ? t.portfolioHawlStatusComplete
                                  : hawl.status === "approaching"
                                  ? t.portfolioHawlStatusApproaching
                                  : t.portfolioHawlStatusHolding}
                              </span>
                              <span dir="ltr" className="font-mono text-slate-200">
                                {hawl.daysHeld} / {HAWL_DAYS} {t.portfolioHawlDaysUnit}
                              </span>
                            </div>
                            {hawl.completionDate && (
                              <span className="text-slate-400">
                                {t.portfolioHawlCompletionLabel}:{" "}
                                <span dir="ltr" className="font-mono text-slate-300">
                                  {hawl.completionDate}
                                </span>
                              </span>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing(holding)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/70 px-2.5 py-0.5 text-[11px] text-slate-400 transition hover:border-emerald-500/40 hover:text-emerald-300"
                          >
                            <span>🗓️</span>
                            <span>{t.portfolioHawlMissingPrompt}</span>
                          </button>
                        )}
                      </div>

                      {/* Inline Edit Panel for Amount, Currency, Dividends, Purification %, Purchase Date & Quantity */}
                      {isEditing && (
                        <div className="mt-3 space-y-2.5 border-t border-slate-800 pt-3">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioAmountLabel}
                              </label>
                              <input
                                type="number"
                                min="0.01"
                                step="any"
                                value={editAmount}
                                onChange={(e) => setEditAmount(e.target.value)}
                                dir="ltr"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioCurrencyLabel}
                              </label>
                              <select
                                value={editCurrency}
                                onChange={(e) =>
                                  setEditCurrency(e.target.value as PortfolioCurrency)
                                }
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              >
                                <option value="USD">$ USD</option>
                                <option value="THB">฿ THB</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioDividendsLabel}
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={editDividends}
                                onChange={(e) => setEditDividends(e.target.value)}
                                dir="ltr"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioCustomPctLabel}
                              </label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                value={editCustomPct}
                                onChange={(e) => setEditCustomPct(e.target.value)}
                                placeholder={String(holding.stock.nonCompliantRevenuePct)}
                                dir="ltr"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioPurchaseDateLabel}
                              </label>
                              <input
                                type="date"
                                value={editPurchaseDate}
                                onChange={(e) => setEditPurchaseDate(e.target.value)}
                                dir="ltr"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                {t.portfolioQuantityLabel}
                              </label>
                              <input
                                type="number"
                                min="0.0001"
                                step="any"
                                value={editQuantity}
                                onChange={(e) => setEditQuantity(e.target.value)}
                                placeholder={t.portfolioQuantityPlaceholder}
                                dir="ltr"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                              />
                            </div>
                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={() => saveEditing(holding.stock.ticker)}
                                className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30"
                              >
                                {t.portfolioSaveButton}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
