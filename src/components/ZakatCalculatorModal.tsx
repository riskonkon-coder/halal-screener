"use client";

import { useEffect, useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import type { PortfolioHolding } from "./PortfolioScanner";

type ZakatCurrency = "THB" | "USD" | "SAR";
type NisabStandard = "gold" | "silver";
type CalendarBasis = "lunar" | "solar";
type StockHoldingIntent = "trading" | "longTerm" | "companyPays";

interface ZakatStockEntry {
  id: string;
  ticker: string;
  marketValue: string;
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

// AAOIFI Standard No. 35 constants
const GOLD_NISAB_GRAMS = 85;
const SILVER_NISAB_GRAMS = 595;
const LUNAR_ZAKAT_RATE = 0.025; // 2.5%
const SOLAR_ZAKAT_RATE = 0.02577; // 2.577%

interface ZakatCalculatorModalProps {
  locale: Locale;
  portfolioHoldings: PortfolioHolding[];
  onClose: () => void;
}

// Safely parses a numeric string input, returning 0 for empty or invalid values
function parseAmount(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function ZakatCalculatorModal({
  locale,
  portfolioHoldings,
  onClose,
}: ZakatCalculatorModalProps) {
  const z = TRANSLATIONS[locale].zakatCalculator;
  const isRtl = locale === "ar";

  // Step 1: Nisab & Calendar Basis
  const [currency, setCurrency] = useState<ZakatCurrency>(
    locale === "th" ? "THB" : locale === "ar" ? "SAR" : "USD"
  );
  const [nisabStandard, setNisabStandard] = useState<NisabStandard>("gold");
  const [pricePerGram, setPricePerGram] = useState<string>(
    String(
      DEFAULT_GOLD_PRICE_PER_GRAM[
        locale === "th" ? "THB" : locale === "ar" ? "SAR" : "USD"
      ]
    )
  );
  const [calendarBasis, setCalendarBasis] = useState<CalendarBasis>("lunar");

  // Step 2: Stock Zakat entries
  const [stockEntries, setStockEntries] = useState<ZakatStockEntry[]>([]);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Step 3: Other Zakatable Assets & Short-Term Liabilities
  const [cashSavings, setCashSavings] = useState("");
  const [goldSilverValue, setGoldSilverValue] = useState("");
  const [inventoryCrypto, setInventoryCrypto] = useState("");
  const [shortTermDebts, setShortTermDebts] = useState("");

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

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

  // Computes the zakatable portion of a single stock entry
  function getStockZakatableAmount(entry: ZakatStockEntry): number {
    const value = parseAmount(entry.marketValue);
    if (entry.intent === "trading") return value;
    if (entry.intent === "companyPays") return 0;
    const pct = Math.min(100, Math.max(0, parseAmount(entry.zakatablePct)));
    return value * (pct / 100);
  }

  // --- Calculations ---
  const unitPrice = parseAmount(pricePerGram);
  const nisabThreshold =
    nisabStandard === "gold"
      ? GOLD_NISAB_GRAMS * unitPrice
      : SILVER_NISAB_GRAMS * unitPrice;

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

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={z.modalTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Sticky modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">
              {z.modalTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{z.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={z.closeAria}
            className="shrink-0 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:border-slate-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Scrollable calculator body */}
        <div className="space-y-6 overflow-y-auto px-5 py-5 text-xs text-slate-300 sm:px-6">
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

              {/* Editable Gold / Silver price per gram */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
                  {nisabStandard === "gold"
                    ? z.pricePerGramGold
                    : z.pricePerGramSilver}{" "}
                  ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={pricePerGram}
                  onChange={(e) => setPricePerGram(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                />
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
                  const rowZakatable = getStockZakatableAmount(entry);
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
                          placeholder={`${z.stockValuePlaceholder} (${currency})`}
                          className="min-w-[130px] flex-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveStockRow(entry.id)}
                          aria-label={z.removeRowAria}
                          className="rounded-md border border-slate-800 px-2 py-1.5 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          ✕
                        </button>
                      </div>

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
                  {z.goldSilverLabel} ({currency})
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
