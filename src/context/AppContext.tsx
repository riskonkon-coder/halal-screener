"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Stock } from "@/data/stocks";
import type { ShariahStandard } from "@/lib/shariah";
import type { Locale } from "@/lib/i18n";
import {
  PORTFOLIO_STORAGE_KEY,
  type PortfolioHolding,
  type PortfolioHoldingUpdate,
} from "@/components/PortfolioScanner";
import {
  TRANSACTIONS_STORAGE_KEY,
  ZAKAT_HISTORY_STORAGE_KEY,
  type PortfolioCurrency,
  type PortfolioTransaction,
  type ZakatPaymentRecord,
  type ZakatSyncPayload,
} from "@/lib/portfolio";
import CompareModal from "@/components/CompareModal";
import { TRANSLATIONS } from "@/lib/i18n";

// Storage keys shared across all routes
const WATCHLIST_STORAGE_KEY = "halal-screener-watchlist";
const LOCALE_STORAGE_KEY = "halal-screener-locale";
const STANDARD_STORAGE_KEY = "halal-screener-standard";
const PORTFOLIO_CURRENCY_STORAGE_KEY = "halal-screener-portfolio-currency";

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  shariahStandard: ShariahStandard;
  setShariahStandard: (standard: ShariahStandard) => void;
  savedWatchlist: Stock[];
  toggleWatchlist: (stock: Stock) => void;
  isInWatchlist: (ticker: string) => boolean;
  portfolioCurrency: PortfolioCurrency;
  setPortfolioCurrency: (currency: PortfolioCurrency) => void;
  portfolioHoldings: PortfolioHolding[];
  addPortfolioHolding: (holding: PortfolioHolding) => void;
  updatePortfolioHolding: (
    ticker: string,
    updates: PortfolioHoldingUpdate
  ) => void;
  removePortfolioHolding: (ticker: string) => void;
  isInPortfolio: (ticker: string) => boolean;
  transactions: PortfolioTransaction[];
  addTransaction: (tx: Omit<PortfolioTransaction, "id">) => void;
  updateTransaction: (
    id: string,
    updates: Omit<PortfolioTransaction, "id">
  ) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (txs: PortfolioTransaction[]) => void;
  zakatHistory: ZakatPaymentRecord[];
  markZakatPaid: (record: Omit<ZakatPaymentRecord, "id">) => void;
  deleteZakatPayment: (id: string) => void;
  importZakatHistory: (records: ZakatPaymentRecord[]) => void;
  zakatSyncPayload: ZakatSyncPayload | null;
  setZakatSyncPayload: (payload: ZakatSyncPayload | null) => void;
  clearZakatSyncPayload: () => void;
  compareStocks: Stock[];
  toggleCompare: (stock: Stock) => void;
  clearCompare: () => void;
  openCompareModal: () => void;
  isHydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [shariahStandard, setShariahStandard] =
    useState<ShariahStandard>("AAOIFI");
  const [savedWatchlist, setSavedWatchlist] = useState<Stock[]>([]);
  const [portfolioCurrency, setPortfolioCurrency] =
    useState<PortfolioCurrency>("USD");
  const [portfolioHoldings, setPortfolioHoldings] = useState<
    PortfolioHolding[]
  >([]);
  const [transactions, setTransactions] = useState<PortfolioTransaction[]>([]);
  const [zakatHistory, setZakatHistory] = useState<ZakatPaymentRecord[]>([]);
  const [zakatSyncPayload, setZakatSyncPayload] =
    useState<ZakatSyncPayload | null>(null);
  const [compareStocks, setCompareStocks] = useState<Stock[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate persisted preferences from localStorage on client mount
  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (
        savedLocale === "en" ||
        savedLocale === "th" ||
        savedLocale === "ar"
      ) {
        setLocale(savedLocale);
      }

      const savedStandard = window.localStorage.getItem(STANDARD_STORAGE_KEY);
      if (
        savedStandard === "AAOIFI" ||
        savedStandard === "DJIM" ||
        savedStandard === "STRICT"
      ) {
        setShariahStandard(savedStandard);
      }

      const rawWatchlist = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (rawWatchlist) {
        const parsed = JSON.parse(rawWatchlist);
        if (Array.isArray(parsed)) setSavedWatchlist(parsed as Stock[]);
      }

      const savedPortfolioCurrency = window.localStorage.getItem(
        PORTFOLIO_CURRENCY_STORAGE_KEY
      );
      if (savedPortfolioCurrency === "THB" || savedPortfolioCurrency === "USD") {
        setPortfolioCurrency(savedPortfolioCurrency);
      }

      const rawPortfolio = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (rawPortfolio) {
        const parsed = JSON.parse(rawPortfolio);
        if (Array.isArray(parsed))
          setPortfolioHoldings(parsed as PortfolioHolding[]);
      }

      const rawTransactions = window.localStorage.getItem(
        TRANSACTIONS_STORAGE_KEY
      );
      if (rawTransactions) {
        const parsed = JSON.parse(rawTransactions);
        if (Array.isArray(parsed))
          setTransactions(parsed as PortfolioTransaction[]);
      }

      const rawZakatHistory = window.localStorage.getItem(
        ZAKAT_HISTORY_STORAGE_KEY
      );
      if (rawZakatHistory) {
        const parsed = JSON.parse(rawZakatHistory);
        if (Array.isArray(parsed))
          setZakatHistory(parsed as ZakatPaymentRecord[]);
      }
    } catch {
      // Ignore malformed storage data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Keep <html lang> and dir synced with active locale (RTL for Arabic)
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STANDARD_STORAGE_KEY, shariahStandard);
    } catch {
      // Ignore storage errors
    }
  }, [shariahStandard, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        WATCHLIST_STORAGE_KEY,
        JSON.stringify(savedWatchlist)
      );
    } catch {
      // Ignore storage errors
    }
  }, [savedWatchlist, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        PORTFOLIO_CURRENCY_STORAGE_KEY,
        portfolioCurrency
      );
    } catch {
      // Ignore storage errors
    }
  }, [portfolioCurrency, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        PORTFOLIO_STORAGE_KEY,
        JSON.stringify(portfolioHoldings)
      );
    } catch {
      // Ignore storage errors
    }
  }, [portfolioHoldings, isHydrated]);

  // Persist multi-asset buy/sell transactions in localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        TRANSACTIONS_STORAGE_KEY,
        JSON.stringify(transactions)
      );
    } catch {
      // Ignore storage errors
    }
  }, [transactions, isHydrated]);

  // Persist Zakat payment history in localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        ZAKAT_HISTORY_STORAGE_KEY,
        JSON.stringify(zakatHistory)
      );
    } catch {
      // Ignore storage errors
    }
  }, [zakatHistory, isHydrated]);

  const toggleWatchlist = useCallback((stock: Stock) => {
    setSavedWatchlist((prev) => {
      const exists = prev.some((s) => s.ticker === stock.ticker);
      return exists
        ? prev.filter((s) => s.ticker !== stock.ticker)
        : [stock, ...prev];
    });
  }, []);

  const isInWatchlist = useCallback(
    (ticker: string) => savedWatchlist.some((s) => s.ticker === ticker),
    [savedWatchlist]
  );

  const addPortfolioHolding = useCallback((holding: PortfolioHolding) => {
    setPortfolioHoldings((prev) => {
      const exists = prev.some((h) => h.stock.ticker === holding.stock.ticker);
      if (exists) {
        return prev.map((h) =>
          h.stock.ticker === holding.stock.ticker ? holding : h
        );
      }
      return [holding, ...prev];
    });
  }, []);

  const updatePortfolioHolding = useCallback(
    (ticker: string, updates: PortfolioHoldingUpdate) => {
      setPortfolioHoldings((prev) =>
        prev.map((h) =>
          h.stock.ticker === ticker ? { ...h, ...updates } : h
        )
      );
    },
    []
  );

  const removePortfolioHolding = useCallback((ticker: string) => {
    setPortfolioHoldings((prev) =>
      prev.filter((h) => h.stock.ticker !== ticker)
    );
  }, []);

  const isInPortfolio = useCallback(
    (ticker: string) =>
      portfolioHoldings.some((h) => h.stock.ticker === ticker),
    [portfolioHoldings]
  );

  // Add a new buy/sell transaction with a unique ID
  const addTransaction = useCallback((tx: Omit<PortfolioTransaction, "id">) => {
    const newTx: PortfolioTransaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      symbol: tx.symbol.trim().toUpperCase(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  // Update an existing transaction by ID
  const updateTransaction = useCallback(
    (id: string, updates: Omit<PortfolioTransaction, "id">) => {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === id
            ? { ...updates, id, symbol: updates.symbol.trim().toUpperCase() }
            : tx
        )
      );
    },
    []
  );

  // Delete a transaction by ID
  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  // Replace transactions from a validated JSON backup
  const importTransactions = useCallback((txs: PortfolioTransaction[]) => {
    setTransactions(txs);
  }, []);

  // Log a completed Zakat payment for a holding (resets its 354-day Hawl counter)
  const markZakatPaid = useCallback(
    (record: Omit<ZakatPaymentRecord, "id">) => {
      const newRecord: ZakatPaymentRecord = {
        ...record,
        id: `zakat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
      setZakatHistory((prev) => [newRecord, ...prev]);
    },
    []
  );

  // Remove a Zakat payment entry by ID
  const deleteZakatPayment = useCallback((id: string) => {
    setZakatHistory((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Replace Zakat payment history from a validated JSON backup
  const importZakatHistory = useCallback((records: ZakatPaymentRecord[]) => {
    setZakatHistory(records);
  }, []);

  // Clear one-shot Zakat sync payload after /zakat consumes it
  const clearZakatSyncPayload = useCallback(() => {
    setZakatSyncPayload(null);
  }, []);

  const toggleCompare = useCallback((stock: Stock) => {
    setCompareStocks((prev) => {
      const exists = prev.some((s) => s.ticker === stock.ticker);
      if (exists) return prev.filter((s) => s.ticker !== stock.ticker);
      if (prev.length >= 2) return prev;
      return [...prev, stock];
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareStocks([]);
    setShowCompareModal(false);
  }, []);

  const openCompareModal = useCallback(() => {
    setShowCompareModal(true);
  }, []);

  const t = TRANSLATIONS[locale];

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        shariahStandard,
        setShariahStandard,
        savedWatchlist,
        toggleWatchlist,
        isInWatchlist,
        portfolioCurrency,
        setPortfolioCurrency,
        portfolioHoldings,
        addPortfolioHolding,
        updatePortfolioHolding,
        removePortfolioHolding,
        isInPortfolio,
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        importTransactions,
        zakatHistory,
        markZakatPaid,
        deleteZakatPayment,
        importZakatHistory,
        zakatSyncPayload,
        setZakatSyncPayload,
        clearZakatSyncPayload,
        compareStocks,
        toggleCompare,
        clearCompare,
        openCompareModal,
        isHydrated,
      }}
    >
      {children}

      {/* Global Floating Compare Bar — stays available across Screener & Stock Detail */}
      {compareStocks.length > 0 && (
        <div
          dir={locale === "ar" ? "rtl" : "ltr"}
          className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-slate-900/95 px-4 py-3 shadow-2xl backdrop-blur-md"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              {t.compareBarBadge} ({compareStocks.length}/2)
            </span>
            {compareStocks.map((s) => (
              <span
                key={s.ticker}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white"
              >
                {s.ticker}
                <button
                  type="button"
                  onClick={() => toggleCompare(s)}
                  className="text-slate-400 hover:text-white"
                  aria-label={`Remove ${s.ticker}`}
                >
                  ✕
                </button>
              </span>
            ))}
            {compareStocks.length < 2 && (
              <span className="text-xs text-slate-400">
                {t.compareBarSelectMore}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {t.compareBarClear}
            </button>
            <button
              type="button"
              disabled={compareStocks.length < 2}
              onClick={() => setShowCompareModal(true)}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.compareBarCompareNow}
            </button>
          </div>
        </div>
      )}

      {/* Global Side-by-Side Comparison Modal */}
      {showCompareModal && compareStocks.length === 2 && (
        <CompareModal
          stocks={[compareStocks[0], compareStocks[1]]}
          standard={shariahStandard}
          locale={locale}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return ctx;
}
