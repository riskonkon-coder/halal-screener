// 'use client' tells Next.js this component runs in the browser so it can use
// interactive features like React state (useState) and onClick/onChange events.
"use client";

import { useCallback, useEffect, useState } from "react";
import type { Stock } from "@/data/stocks";
import type { TickerSearchItem } from "@/app/api/search-tickers/route";
import {
  formatLimitLabel,
  screenStock,
  SHARIAH_STANDARD_LIST,
  type ShariahStandard,
} from "@/lib/shariah";
import { LOCALE_OPTIONS, TRANSLATIONS, type Locale } from "@/lib/i18n";
import { resolveThaiAliasToSymbol } from "@/lib/thaiAliases";
import PurificationCalculator from "./PurificationCalculator";
import FinancialHealthSection from "./FinancialHealthSection";
import CompareModal from "./CompareModal";
import FeatureVoteCard from "./FeatureVoteCard";
import MethodologyFooter from "./MethodologyFooter";
import ShariahGuideModal from "./ShariahGuideModal";
import ZakatCalculatorModal from "./ZakatCalculatorModal";
import PortfolioScanner, {
  estimateAnnualDividends,
  PORTFOLIO_STORAGE_KEY,
  type PortfolioHolding,
} from "./PortfolioScanner";

// Allowed values for the status filter buttons
type StatusFilter = "All" | "Halal" | "Not Halal" | "Watchlist" | "Portfolio";

const FILTER_OPTIONS: StatusFilter[] = [
  "All",
  "Halal",
  "Not Halal",
  "Watchlist",
  "Portfolio",
];

// One-click example tickers spanning Thailand, US, China/HK, and Vietnam
const QUICK_TRY_TICKERS: { symbol: string; market: string }[] = [
  { symbol: "PTT.BK", market: "TH" },
  { symbol: "ADVANC.BK", market: "TH" },
  { symbol: "NVDA", market: "US" },
  { symbol: "TSLA", market: "US" },
  { symbol: "0700.HK", market: "HK" },
  { symbol: "FPT.VN", market: "VN" },
];

// Keys used to persist user preferences in browser localStorage
const WATCHLIST_STORAGE_KEY = "halal-screener-watchlist";
const LOCALE_STORAGE_KEY = "halal-screener-locale";

interface StockScreenerProps {
  stocks: Stock[];
}

export default function StockScreener({ stocks }: StockScreenerProps) {
  // Persisted watchlist of bookmarked stocks (starts empty to match SSR HTML)
  const [savedWatchlist, setSavedWatchlist] = useState<Stock[]>([]);
  // Persisted portfolio holdings (starts empty to match SSR HTML)
  const [portfolioHoldings, setPortfolioHoldings] = useState<PortfolioHolding[]>([]);
  // Inline quick-add state inside the Stock Detail Modal
  const [showQuickAddPortfolio, setShowQuickAddPortfolio] = useState(false);
  const [quickAddAmount, setQuickAddAmount] = useState("");
  // No-login email status alert state inside the Stock Detail Modal
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);
  // Active UI language (defaults to English for hydration-safe SSR)
  const [locale, setLocale] = useState<Locale>("en");
  // Tracks whether we have loaded saved data from localStorage on the client
  const [isHydrated, setIsHydrated] = useState(false);

  const t = TRANSLATIONS[locale];
  const isRtl = locale === "ar";

  // useState stores values that change over time and automatically re-renders
  // the UI whenever the user types, filters, or clicks a stock card.
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [shariahStandard, setShariahStandard] =
    useState<ShariahStandard>("AAOIFI");
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

  // State for Side-by-Side Comparison mode (max 2 stocks)
  const [compareStocks, setCompareStocks] = useState<Stock[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  // State for the Shariah Methodology & Fiqh Evidence Guide modal
  const [showShariahGuide, setShowShariahGuide] = useState(false);
  // State for the AAOIFI Standard 35 Zakat Calculator modal
  const [showZakatModal, setShowZakatModal] = useState(false);

  // State for the Live Global Ticker Lookup bar & autocomplete dropdown
  const [liveTicker, setLiveTicker] = useState("");
  const [isScreening, setIsScreening] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<TickerSearchItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  // Tracks which autocomplete item is highlighted for keyboard navigation (-1 = none)
  const [activeIndex, setActiveIndex] = useState(-1);
  const [copiedTicker, setCopiedTicker] = useState<string | null>(null);

  // Clear alert feedback when switching stocks or Shariah standards
  useEffect(() => {
    setAlertSuccess(null);
    setAlertError(null);
  }, [selectedStock?.ticker, shariahStandard]);

  // Submits a no-login status-change email alert for the currently selected stock
  async function handleSubscribeAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStock) return;

    const trimmedEmail = alertEmail.trim();
    if (!trimmedEmail) return;

    setAlertSubmitting(true);
    setAlertError(null);
    setAlertSuccess(null);

    try {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          ticker: selectedStock.ticker,
          standard: shariahStandard,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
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

  // Load saved watchlist & language from localStorage once mounted in the browser
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedWatchlist(parsed as Stock[]);
        }
      }
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "en" || savedLocale === "th" || savedLocale === "ar") {
        setLocale(savedLocale);
      }
      const rawPortfolio = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (rawPortfolio) {
        const parsedPortfolio = JSON.parse(rawPortfolio);
        if (Array.isArray(parsedPortfolio)) {
          setPortfolioHoldings(parsedPortfolio as PortfolioHolding[]);
        }
      }
    } catch {
      // Ignore malformed storage data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sync watchlist changes back to localStorage only after initial hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        WATCHLIST_STORAGE_KEY,
        JSON.stringify(savedWatchlist)
      );
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [savedWatchlist, isHydrated]);

  // Sync portfolio changes back to localStorage only after initial hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        PORTFOLIO_STORAGE_KEY,
        JSON.stringify(portfolioHoldings)
      );
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [portfolioHoldings, isHydrated]);

  // Sync document direction (RTL for Arabic, LTR otherwise), lang, and localStorage
  useEffect(() => {
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [locale, isHydrated]);

  // Reusable helper: calls /api/screen?ticker=... and opens the modal on success.
  // If direct lookup fails (e.g. user hit Enter on a company name before autocomplete loaded),
  // it falls back to /api/search?q=... and automatically screens the top match.
  const screenLiveTicker = useCallback(async (rawInput: string) => {
    const trimmed = rawInput.trim();
    // Resolve Thai company names/aliases (e.g. "ปตท" -> "PTT.BK") before live screening
    const resolvedThaiSymbol = resolveThaiAliasToSymbol(trimmed);
    const symbol = (resolvedThaiSymbol ?? trimmed).toUpperCase();
    if (!symbol) return;

    setIsScreening(true);
    setLookupError(null);
    setShowSuggestions(false);
    setActiveIndex(-1);

    try {
      const response = await fetch(`/api/screen?ticker=${encodeURIComponent(symbol)}`);
      const data = await response.json();

      if (response.ok) {
        // Open the existing detail modal with the live-screened stock
        setSelectedStock(data.stock as Stock);
        setLiveTicker("");
        setSuggestions([]);
        return;
      }

      // Fast-Enter smart fallback: resolve company name or missing .BK suffix via /api/search-tickers
      const searchRes = await fetch(
        `/api/search-tickers?q=${encodeURIComponent(trimmed)}`
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const results: TickerSearchItem[] = Array.isArray(searchData.results)
          ? (searchData.results as TickerSearchItem[])
          : [];

        // If user typed a raw ticker without a dot suffix (e.g. "PTT"), prefer a matching Thai .BK equity
        const hasDotSuffix = symbol.includes(".");
        const thaiMatch = !hasDotSuffix
          ? results.find(
              (item) => item.symbol.toUpperCase() === `${symbol}.BK`
            ) ?? results.find((item) => item.symbol.toUpperCase().endsWith(".BK"))
          : undefined;
        const fallbackMatch = thaiMatch ?? results[0];

        if (fallbackMatch && fallbackMatch.symbol.toUpperCase() !== symbol) {
          const retryRes = await fetch(
            `/api/screen?ticker=${encodeURIComponent(fallbackMatch.symbol)}`
          );
          const retryData = await retryRes.json();

          if (retryRes.ok) {
            setSelectedStock(retryData.stock as Stock);
            setLiveTicker("");
            setSuggestions([]);
            return;
          }
          setLookupError(retryData.error || t.liveLookupErrorGeneric);
          return;
        }
      }

      setLookupError(data.error || t.liveLookupErrorGeneric);
    } catch {
      setLookupError(t.liveLookupErrorNetwork);
    } finally {
      setIsScreening(false);
    }
  }, [t.liveLookupErrorGeneric, t.liveLookupErrorNetwork]);

  // On initial mount, auto-screen if a ?ticker=... query param is present in the URL
  useEffect(() => {
    const tickerParam = new URLSearchParams(window.location.search).get("ticker");
    if (tickerParam && tickerParam.trim()) {
      void screenLiveTicker(tickerParam);
    }
  }, [screenLiveTicker]);

  // Debounced autocomplete: fetches company suggestions 300ms after the user stops typing
  useEffect(() => {
    const query = liveTicker.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search-tickers?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.results)
          ? (data.results as TickerSearchItem[])
          : [];
        setSuggestions(items);
        setShowSuggestions(items.length > 0);
        // Auto-highlight the top match unless the user already typed an exact ticker symbol
        const hasExactTicker = items.some(
          (item) => item.symbol.toUpperCase() === query.toUpperCase()
        );
        setActiveIndex(items.length > 0 && !hasExactTicker ? 0 : -1);
      } catch {
        // Ignore aborted or failed autocomplete requests
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [liveTicker]);

  // Handles form submission for the Live Global Ticker Lookup bar
  async function handleLiveLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await screenLiveTicker(liveTicker);
  }

  // Copies a shareable ?ticker=... link to the clipboard and shows a brief confirmation
  async function handleCopyShareLink(ticker: string) {
    const shareUrl = `${window.location.origin}/?ticker=${encodeURIComponent(ticker)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedTicker(ticker);
      window.setTimeout(() => {
        setCopiedTicker((current) => (current === ticker ? null : current));
      }, 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  // Helper to check if a ticker is currently saved in the user's watchlist
  function isInWatchlist(ticker: string) {
    return savedWatchlist.some(
      (item) => item.ticker.toUpperCase() === ticker.toUpperCase()
    );
  }

  // Toggles a stock in or out of the persistent watchlist
  function handleToggleWatchlist(stockToToggle: Stock) {
    setSavedWatchlist((prev) => {
      const exists = prev.some(
        (item) => item.ticker.toUpperCase() === stockToToggle.ticker.toUpperCase()
      );
      if (exists) {
        return prev.filter(
          (item) => item.ticker.toUpperCase() !== stockToToggle.ticker.toUpperCase()
        );
      }
      return [stockToToggle, ...prev];
    });
  }

  // Helper to check if a ticker is currently selected for comparison
  function isInCompare(ticker: string) {
    return compareStocks.some(
      (item) => item.ticker.toUpperCase() === ticker.toUpperCase()
    );
  }

  // Toggles a stock in or out of the 2-stock comparison tray
  function handleToggleCompare(stockToToggle: Stock) {
    setCompareStocks((prev) => {
      const exists = prev.some(
        (item) => item.ticker.toUpperCase() === stockToToggle.ticker.toUpperCase()
      );
      if (exists) {
        return prev.filter(
          (item) => item.ticker.toUpperCase() !== stockToToggle.ticker.toUpperCase()
        );
      }
      // Cap selection at 2 stocks
      if (prev.length >= 2) return prev;
      return [...prev, stockToToggle];
    });
  }

  // Checks if a ticker is already in the user's portfolio
  function isInPortfolio(ticker: string) {
    return portfolioHoldings.some(
      (item) => item.stock.ticker.toUpperCase() === ticker.toUpperCase()
    );
  }

  // Adds a new holding or replaces an existing holding with the same ticker
  function handleAddHolding(newHolding: PortfolioHolding) {
    setPortfolioHoldings((prev) => {
      const filtered = prev.filter(
        (item) =>
          item.stock.ticker.toUpperCase() !== newHolding.stock.ticker.toUpperCase()
      );
      return [newHolding, ...filtered];
    });
  }

  // Updates amount, dividends, or custom purification % for an existing holding
  function handleUpdateHolding(
    ticker: string,
    updates: {
      amount: number;
      annualDividends?: number;
      customNonCompliantPct?: number;
    }
  ) {
    setPortfolioHoldings((prev) =>
      prev.map((item) =>
        item.stock.ticker.toUpperCase() === ticker.toUpperCase()
          ? { ...item, ...updates }
          : item
      )
    );
  }

  // Removes a holding from the portfolio by ticker
  function handleRemoveHolding(ticker: string) {
    setPortfolioHoldings((prev) =>
      prev.filter(
        (item) => item.stock.ticker.toUpperCase() !== ticker.toUpperCase()
      )
    );
  }

  // Handles the compact "+ Portfolio" quick-add form inside the Stock Detail Modal
  function handleQuickAddPortfolio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedStock) return;
    const parsedAmount = Number(quickAddAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return;

    handleAddHolding({
      stock: selectedStock,
      amount: parsedAmount,
      annualDividends: estimateAnnualDividends(selectedStock, parsedAmount),
    });
    setQuickAddAmount("");
    setShowQuickAddPortfolio(false);
  }

  // Combine saved live stocks with built-in sample stocks (deduplicated by ticker)
  const combinedStocks: Stock[] = [
    ...savedWatchlist.filter(
      (saved) =>
        !stocks.some(
          (builtIn) => builtIn.ticker.toUpperCase() === saved.ticker.toUpperCase()
        )
    ),
    ...stocks,
  ];

  // Pair each stock with its dynamically computed Shariah screening result
  const screenedStocks = combinedStocks.map((stock) => ({
    stock,
    result: screenStock(stock, shariahStandard),
  }));

  // .filter() creates a new array containing only the stocks that pass both
  // the status filter and the search query check.
  const filteredStocks = screenedStocks.filter(({ stock, result }) => {
    // 1. Check if the stock matches the selected filter tab
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Watchlist"
        ? isInWatchlist(stock.ticker)
        : result.status === statusFilter);

    // 2. Check if the search text appears in the ticker, company name, or sector
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      stock.ticker.toLowerCase().includes(query) ||
      stock.name.toLowerCase().includes(query) ||
      stock.sector.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  // Compute screening details for the currently selected stock (if modal is open)
  const selectedResult = selectedStock
    ? screenStock(selectedStock, shariahStandard)
    : null;
  const isSelectedInWatchlist = selectedStock
    ? isInWatchlist(selectedStock.ticker)
    : false;
  const isSelectedInCompare = selectedStock
    ? isInCompare(selectedStock.ticker)
    : false;
  const isSelectedInPortfolio = selectedStock
    ? isInPortfolio(selectedStock.ticker)
    : false;

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`mx-auto max-w-5xl ${compareStocks.length > 0 ? "pb-24" : ""}`}
    >
      {/* Page Header: title, subtitle, and compact language switcher */}
      <header className="mb-10 flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {/* Brand lockup: minimal emerald-and-slate Mizan (balance scale) emblem + title */}
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-gradient-to-br from-slate-900 to-emerald-950/90 shadow-sm shadow-emerald-950/50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-emerald-400"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Center pillar & base */}
                <path d="M12 4v15" />
                <path d="M8 19h8" />
                {/* Balance beam */}
                <path d="M5 7h14" />
                {/* Left scale pan */}
                <path d="M5 7l-2.5 5.5a3 3 0 0 0 5 0L5 7Z" />
                {/* Right scale pan */}
                <path d="M19 7l-2.5 5.5a3 3 0 0 0 5 0L19 7Z" />
              </svg>
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.appTitle}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            {t.appSubtitle}
          </p>
        </div>

        {/* Compact segmented language toggle (EN | ไทย | العربية) */}
        <div
          role="group"
          aria-label={t.languageLabel}
          dir="ltr"
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-800 bg-slate-900/80 p-1"
        >
          {LOCALE_OPTIONS.map((opt) => {
            const isActive = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLocale(opt.code)}
                aria-pressed={isActive}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-300 shadow-sm ring-1 ring-emerald-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Live Global Ticker Lookup bar */}
      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              {t.liveLookupTitle}
            </h2>
            <p className="text-xs text-slate-400">{t.liveLookupDesc}</p>
          </div>

          <form onSubmit={handleLiveLookup} className="flex w-full gap-2 sm:w-auto">
            {/* Wrapper is relative so the autocomplete dropdown anchors directly beneath the input */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={liveTicker}
                onChange={(e) => setLiveTicker(e.target.value)}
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
                    // Select and screen the highlighted suggestion immediately
                    e.preventDefault();
                    const picked = suggestions[activeIndex];
                    if (picked) {
                      setLiveTicker(picked.symbol);
                      setShowSuggestions(false);
                      setActiveIndex(-1);
                      void screenLiveTicker(picked.symbol);
                    }
                  }
                }}
                placeholder={t.liveLookupPlaceholder}
                aria-label={t.liveLookupAria}
                autoComplete="off"
                className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
              />

              {/* Autocomplete suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label={t.suggestionsAria}
                  className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-2xl"
                >
                  {suggestions.map((item, index) => {
                    const isHighlighted = index === activeIndex;
                    return (
                      <li
                        key={`${item.symbol}-${item.exchange}`}
                        role="option"
                        aria-selected={isHighlighted}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onMouseDown={(e) => {
                            // Prevent input blur from hiding the dropdown before selection runs
                            e.preventDefault();
                            setLiveTicker(item.symbol);
                            setShowSuggestions(false);
                            setActiveIndex(-1);
                            void screenLiveTicker(item.symbol);
                          }}
                          className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start transition ${
                            isHighlighted ? "bg-slate-800/90" : "hover:bg-slate-900"
                          }`}
                        >
                          <div className="min-w-0">
                            <span
                              dir="ltr"
                              className="inline-block rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300"
                            >
                              {item.symbol}
                            </span>
                            <div
                              dir="ltr"
                              className="mt-1 max-w-full truncate text-xs text-slate-300"
                            >
                              {item.longname || item.shortname}
                            </div>
                          </div>
                          {(item.exchDisp || item.exchange) && (
                            <span
                              dir="ltr"
                              className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300"
                            >
                              {item.exchDisp || item.exchange}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <button
              type="submit"
              disabled={isScreening || liveTicker.trim() === ""}
              className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isScreening ? t.liveLookupLoading : t.liveLookupButton}
            </button>
          </form>
        </div>

        {/* Helper text + one-click Asian/US Quick-Try Example Chips */}
        <p className="mt-2.5 text-[11px] text-slate-400">
          {t.liveLookupHelper}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500">
            {t.liveLookupQuickTry}
          </span>
          {QUICK_TRY_TICKERS.map((chip) => (
            <button
              key={chip.symbol}
              type="button"
              disabled={isScreening}
              onClick={() => {
                setLiveTicker(chip.symbol);
                void screenLiveTicker(chip.symbol);
              }}
              dir="ltr"
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950/80 px-2 py-1 font-mono text-[11px] text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{chip.symbol}</span>
              <span className="rounded bg-slate-800 px-1 text-[9px] font-sans font-semibold text-slate-400">
                {chip.market}
              </span>
            </button>
          ))}
        </div>

        {/* Clean error banner when API key is missing or ticker lookup fails */}
        {lookupError && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
          >
            {lookupError}
          </div>
        )}
      </div>

      {/* Shariah Standard Switcher (AAOIFI / DJIM / Strict) */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              {t.shariahStandardTitle}
            </span>
            {/* High-trust trigger badge to open the Shariah Guide & Fiqh Evidence modal */}
            <button
              type="button"
              onClick={() => setShowShariahGuide(true)}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-500/20"
            >
              <span aria-hidden="true">📖</span>
              <span>{t.shariahGuideButton}</span>
            </button>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">{t.shariahStandardDesc}</p>
        </div>

        {/* Segmented switcher bar */}
        <div
          role="group"
          aria-label={t.shariahStandardAria}
          className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-slate-950/80 p-1"
        >
          {SHARIAH_STANDARD_LIST.map((standardId) => {
            const isActive = shariahStandard === standardId;

            return (
              <button
                key={standardId}
                type="button"
                onClick={() => setShariahStandard(standardId)}
                aria-pressed={isActive}
                dir="ltr"
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-300 shadow-sm ring-1 ring-emerald-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t.standardLabels[standardId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search input and status filter buttons */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Real-time search input */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
          className="w-full rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60 sm:max-w-sm"
        />

        {/* Filter buttons: All, Halal, Not Halal, Watchlist */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.filterAria}
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = statusFilter === option;
            const label =
              option === "All"
                ? t.filterAll
                : option === "Halal"
                  ? t.filterHalal
                  : option === "Not Halal"
                    ? t.filterNotHalal
                    : option === "Watchlist"
                      ? `${t.filterWatchlist} (${savedWatchlist.length})`
                      : `${t.filterPortfolio} (${portfolioHoldings.length})`;

            return (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                  isActive
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}

          {/* Prominent Zakat Calculator trigger button next to Watchlist & Portfolio */}
          <button
            type="button"
            onClick={() => setShowZakatModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-400/60 hover:bg-amber-500/20"
          >
            <span aria-hidden="true">🕌</span>
            <span>{t.zakatButton}</span>
          </button>
        </div>
      </div>

      {/* Show Portfolio Scanner when Portfolio tab is active, otherwise show Screener grid */}
      {statusFilter === "Portfolio" ? (
        <PortfolioScanner
          holdings={portfolioHoldings}
          availableStocks={combinedStocks}
          standard={shariahStandard}
          locale={locale}
          onAddHolding={handleAddHolding}
          onUpdateHolding={handleUpdateHolding}
          onRemoveHolding={handleRemoveHolding}
          onSelectStock={(stock) => {
            setShowQuickAddPortfolio(false);
            setSelectedStock(stock);
          }}
        />
      ) : (
        <>
          {/* Count of matching stocks */}
          <p className="mb-4 text-sm text-slate-400">
            {t.showingPrefix}{" "}
            <span className="font-medium text-slate-200">{filteredStocks.length}</span>{" "}
            {t.showingOf} {combinedStocks.length} {t.showingSuffix}
          </p>

          {/* Empty state if no stocks match, otherwise render the responsive grid */}
          {filteredStocks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            {statusFilter === "Watchlist" && savedWatchlist.length === 0
              ? t.emptyWatchlistTitle
              : t.emptySearchTitle}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {statusFilter === "Watchlist" && savedWatchlist.length === 0
              ? t.emptyWatchlistDesc
              : t.emptySearchDesc}
          </p>
        </div>
      ) : (
        <section
          aria-label={t.screenedStocksAria}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3"
        >
          {filteredStocks.map(({ stock, result }) => {
            const isHalal = result.status === "Halal";
            const isSaved = isInWatchlist(stock.ticker);
            const isCompared = isInCompare(stock.ticker);
            const compareLimitReached = !isCompared && compareStocks.length >= 2;

            return (
              <div
                key={stock.ticker}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedStock(stock)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedStock(stock);
                  }
                }}
                className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-start transition hover:border-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              >
                {/* Top row: ticker symbol on the start, status badge + bookmark star on the end */}
                <div className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="font-mono text-xl font-semibold text-white">
                    {stock.ticker}
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Emerald badge for Halal, rose badge for Not Halal */}
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        isHalal
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                      }`}
                    >
                      {isHalal ? t.statusHalal : t.statusNotHalal}
                    </span>

                    {/* Watchlist star toggle button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation(); // Don't open the modal when clicking the star
                        handleToggleWatchlist(stock);
                      }}
                      aria-label={
                        isSaved
                          ? `Remove ${stock.ticker} from watchlist`
                          : `Save ${stock.ticker} to watchlist`
                      }
                      aria-pressed={isSaved}
                      className={`rounded-lg border px-2 py-1 text-sm leading-none transition ${
                        isSaved
                          ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                          : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-amber-300"
                      }`}
                    >
                      {isSaved ? "★" : "☆"}
                    </button>
                  </div>
                </div>

                {/* Company name (dir="ltr" + inline-block prevents RTL punctuation inversion like ".Apple Inc") */}
                <h2 className="mt-4 text-base font-medium text-slate-200">
                  <span dir="ltr" className="inline-block max-w-full truncate">
                    {stock.name}
                  </span>
                </h2>

                {/* Sector, market region, and Compare toggle */}
                <div className="mt-2 flex items-center justify-between gap-2 text-sm text-slate-400">
                  <span className="truncate">{stock.sector}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                      {stock.market}
                    </span>
                    <button
                      type="button"
                      disabled={compareLimitReached}
                      onClick={(e) => {
                        e.stopPropagation(); // Don't open the detail modal
                        handleToggleCompare(stock);
                      }}
                      aria-pressed={isCompared}
                      title={
                        compareLimitReached
                          ? t.compareLimitTitle
                          : isCompared
                            ? `${t.compareSelected} (${stock.ticker})`
                            : `${t.compareButton} (${stock.ticker})`
                      }
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                        isCompared
                          ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                          : "border-slate-700 bg-slate-950/60 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                      }`}
                    >
                      {isCompared ? t.compareSelected : t.compareButton}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
        </>
      )}

      {/* Detail Breakdown Modal: shown only when a stock card is clicked */}
      {selectedStock && selectedResult && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={() => setSelectedStock(null)} // Clicking the dark backdrop closes the modal
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          {/* stopPropagation prevents clicks inside the modal box from closing it */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            {/* Modal header: company info, live price, share button, and close button */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 id="modal-title" dir="ltr" className="font-mono text-2xl font-bold text-white">
                    {selectedStock.ticker}
                  </h2>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                      selectedResult.status === "Halal"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {selectedResult.status === "Halal"
                      ? t.statusHalal
                      : t.statusNotHalal}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  <span dir="ltr" className="inline-block">
                    {selectedStock.name}
                  </span>
                </p>
                <p className="text-xs text-slate-400">
                  {selectedStock.sector} · {selectedStock.market}
                </p>

                {/* Live price & daily % change badge (shown when fetched from Yahoo Finance) */}
                {selectedStock.price !== undefined && (
                  <div dir="ltr" className="mt-2.5 inline-flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-slate-100">
                      {selectedStock.currency ? `${selectedStock.currency} ` : ""}
                      {selectedStock.price.toFixed(2)}
                    </span>
                    {selectedStock.changePct !== undefined && (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium ${
                          selectedStock.changePct >= 0
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {selectedStock.changePct >= 0 ? "+" : ""}
                        {selectedStock.changePct.toFixed(2)}%
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {/* Copy shareable ?ticker=... link */}
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink(selectedStock.ticker)}
                  className="rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  {copiedTicker === selectedStock.ticker
                    ? t.copiedButton
                    : t.shareButton}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStock(null)}
                  aria-label={t.closeModalAria}
                  className="rounded-lg border border-slate-800 px-2.5 py-1 text-sm text-slate-400 transition hover:border-slate-700 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* 4 Shariah Screening Checks */}
            <div className="mt-5 space-y-4">
              {/* Check 1: Core Business Activity */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-200">
                    {t.checkCoreBusiness}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      selectedResult.checks.coreBusiness
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {selectedResult.checks.coreBusiness
                      ? t.passLabel
                      : t.failLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedStock.businessNote}
                </p>
              </div>

              {/* Checks 2-4: Financial Ratios with Percentage Bars */}
              {[
                {
                  label: t.checkNonCompliantRevenue,
                  value: selectedStock.nonCompliantRevenuePct,
                  limit: selectedResult.thresholds.maxNonCompliantRevenue,
                  passed: selectedResult.checks.nonCompliantRevenue,
                },
                {
                  label: t.checkDebtRatio,
                  value: selectedStock.debtToMarketCapPct,
                  limit: selectedResult.thresholds.maxDebtRatio,
                  passed: selectedResult.checks.debtRatio,
                },
                {
                  label: t.checkDepositRatio,
                  value: selectedStock.interestDepositsToMarketCapPct,
                  limit: selectedResult.thresholds.maxDepositRatio,
                  passed: selectedResult.checks.depositRatio,
                },
              ].map((check) => (
                <div
                  key={check.label}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-200">{check.label}</span>
                    <span
                      className={`text-xs font-semibold ${
                        check.passed ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {check.passed ? t.passLabel : t.failLabel}
                    </span>
                  </div>

                  {/* Numeric value vs. allowed threshold */}
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {t.currentLabel}:{" "}
                      <span dir="ltr" className="inline-block">
                        {check.value.toFixed(1)}%
                      </span>
                    </span>
                    <span>
                      {t.limitLabel}:{" "}
                      <span dir="ltr" className="inline-block">
                        {formatLimitLabel(check.limit)}
                      </span>
                    </span>
                  </div>

                  {/* Visual percentage bar (capped at 100% width) */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        check.passed ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                      style={{ width: `${Math.min(check.value, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Health Key Metrics & 3-4 Year Revenue/Net Income Trend Chart */}
            <FinancialHealthSection
              financials={selectedStock.financials}
              currency={selectedStock.currency}
              locale={locale}
            />

            {/* Collapsible Dividend Purification Calculator (key resets inputs per stock) */}
            <PurificationCalculator
              key={selectedStock.ticker}
              defaultNonCompliantPct={selectedStock.nonCompliantRevenuePct}
              locale={locale}
            />

            {/* Compact No-Login Status Change Email Alert card */}
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  {t.alertTitle}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {t.alertMonitoringPrefix}{" "}
                  <span dir="ltr" className="font-mono font-semibold text-slate-200">
                    {selectedStock.ticker}
                  </span>{" "}
                  {t.alertMonitoringUnder}{" "}
                  <span className="font-medium text-emerald-400">
                    {t.standardLabels[shariahStandard]}
                  </span>
                </span>
              </div>

              <form
                onSubmit={handleSubscribeAlert}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder={t.alertEmailPlaceholder}
                  aria-label={t.alertEmailAria}
                  dir="ltr"
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60"
                />
                <button
                  type="submit"
                  disabled={alertSubmitting || !alertEmail.trim()}
                  className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {alertSubmitting ? t.alertSubmitting : t.alertButton}
                </button>
              </form>

              <p className="mt-2 text-[11px] text-slate-500">
                {t.alertBetaNote}
              </p>

              {alertSuccess && (
                <p className="mt-2 text-xs text-emerald-400">{alertSuccess}</p>
              )}
              {alertError && (
                <p className="mt-2 text-xs text-rose-400">{alertError}</p>
              )}
            </div>

            {/* Compact inline "+ Portfolio" quick-add form inside the modal */}
            {showQuickAddPortfolio && (
              <form
                onSubmit={handleQuickAddPortfolio}
                className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3"
              >
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={quickAddAmount}
                  onChange={(e) => setQuickAddAmount(e.target.value)}
                  placeholder={t.portfolioQuickAddPlaceholder}
                  dir="ltr"
                  autoFocus
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60"
                />
                <button
                  type="submit"
                  disabled={!quickAddAmount || Number(quickAddAmount) <= 0}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t.portfolioQuickAddConfirm}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickAddPortfolio(false);
                    setQuickAddAmount("");
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 transition hover:text-white"
                >
                  {t.portfolioQuickAddCancel}
                </button>
              </form>
            )}

            {/* Portfolio + Compare + Watchlist action buttons inside the modal */}
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setShowQuickAddPortfolio((prev) => !prev)}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                  isSelectedInPortfolio
                    ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                    : "border-slate-700 bg-slate-950/60 text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
                }`}
              >
                {isSelectedInPortfolio ? t.inPortfolio : t.addToPortfolio}
              </button>

              <button
                type="button"
                disabled={!isSelectedInCompare && compareStocks.length >= 2}
                onClick={() => handleToggleCompare(selectedStock)}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                  isSelectedInCompare
                    ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                    : "border-slate-700 bg-slate-950/60 text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                }`}
              >
                {isSelectedInCompare ? t.addedToCompare : t.addToCompare}
              </button>

              <button
                type="button"
                onClick={() => handleToggleWatchlist(selectedStock)}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                  isSelectedInWatchlist
                    ? "border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25"
                    : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                }`}
              >
                {isSelectedInWatchlist
                  ? `★ ${t.savedInWatchlist}`
                  : `☆ ${t.saveToWatchlist}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating bottom comparison bar (shown when 1 or 2 stocks are selected) */}
      {compareStocks.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/95 px-4 py-3 shadow-2xl backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                {t.compareBarBadge}
              </span>
              <span className="font-semibold text-white">
                {compareStocks.length === 2 ? (
                  <span dir="ltr" className="inline-block font-mono">
                    {compareStocks[0].ticker} vs {compareStocks[1].ticker}
                  </span>
                ) : (
                  <>
                    <span dir="ltr" className="inline-block font-mono">
                      {compareStocks[0].ticker}
                    </span>{" "}
                    · {t.compareBarSelectMore}
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCompareStocks([]);
                  setShowCompareModal(false);
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                {t.compareBarClear}
              </button>
              <button
                type="button"
                disabled={compareStocks.length < 2}
                onClick={() => setShowCompareModal(true)}
                className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.compareBarCompareNow}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && compareStocks.length === 2 && (
        <CompareModal
          stocks={[compareStocks[0], compareStocks[1]]}
          standard={shariahStandard}
          locale={locale}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {/* Shariah Methodology & Fiqh Evidence Guide Modal */}
      {showShariahGuide && (
        <ShariahGuideModal
          locale={locale}
          onClose={() => setShowShariahGuide(false)}
        />
      )}

      {/* AAOIFI Standard 35 Zakat Calculator Modal */}
      {showZakatModal && (
        <ZakatCalculatorModal
          locale={locale}
          portfolioHoldings={portfolioHoldings}
          onClose={() => setShowZakatModal(false)}
        />
      )}

      {/* v4.0 Market Validation & Feature Vote Card */}
      <FeatureVoteCard locale={locale} />

      {/* AAOIFI Standard 21 Methodology & Disclaimer Footer */}
      <MethodologyFooter
        locale={locale}
        onOpenGuide={() => setShowShariahGuide(true)}
      />
    </div>
  );
}
