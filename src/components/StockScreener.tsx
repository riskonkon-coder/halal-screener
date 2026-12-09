// 'use client' tells Next.js this component runs in the browser so it can use
// interactive features like React state (useState) and onClick/onChange events.
"use client";

import { useState } from "react";
import type { Stock } from "@/data/stocks";
import {
  MAX_DEBT_RATIO,
  MAX_DEPOSIT_RATIO,
  MAX_NON_COMPLIANT_REVENUE,
  screenStock,
} from "@/lib/shariah";

// Allowed values for the status filter buttons
type StatusFilter = "All" | "Halal" | "Not Halal";

const FILTER_OPTIONS: StatusFilter[] = ["All", "Halal", "Not Halal"];

interface StockScreenerProps {
  stocks: Stock[];
}

export default function StockScreener({ stocks }: StockScreenerProps) {
  // Store the watchlist in state so newly screened live stocks can be added to it
  const [watchlist, setWatchlist] = useState<Stock[]>(stocks);

  // useState stores values that change over time and automatically re-renders
  // the UI whenever the user types, filters, or clicks a stock card.
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

  // State for the Live Global Ticker Lookup bar
  const [liveTicker, setLiveTicker] = useState("");
  const [isScreening, setIsScreening] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Calls our Next.js backend API route (/api/screen?ticker=...) to fetch & screen a live stock
  async function handleLiveLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const symbol = liveTicker.trim().toUpperCase();
    if (!symbol) return;

    setIsScreening(true);
    setLookupError(null);

    try {
      const response = await fetch(`/api/screen?ticker=${encodeURIComponent(symbol)}`);
      const data = await response.json();

      if (!response.ok) {
        setLookupError(data.error || "Could not screen that ticker.");
        return;
      }

      // Open the existing detail modal with the live-screened stock
      setSelectedStock(data.stock as Stock);
      setLiveTicker("");
    } catch {
      setLookupError("Network error while contacting /api/screen. Please try again.");
    } finally {
      setIsScreening(false);
    }
  }

  // Adds a live-screened stock to the top of the watchlist if it isn't already there
  function handleAddToWatchlist(stockToAdd: Stock) {
    setWatchlist((prev) => {
      const alreadyExists = prev.some(
        (item) => item.ticker.toUpperCase() === stockToAdd.ticker.toUpperCase()
      );
      return alreadyExists ? prev : [stockToAdd, ...prev];
    });
  }

  // Pair each stock with its dynamically computed Shariah screening result
  const screenedStocks = watchlist.map((stock) => ({
    stock,
    result: screenStock(stock),
  }));

  // .filter() creates a new array containing only the stocks that pass both
  // the status filter and the search query check.
  const filteredStocks = screenedStocks.filter(({ stock, result }) => {
    // 1. Check if the computed status matches the selected status button
    const matchesStatus =
      statusFilter === "All" || result.status === statusFilter;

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
  const selectedResult = selectedStock ? screenStock(selectedStock) : null;
  const isSelectedInWatchlist = selectedStock
    ? watchlist.some(
        (item) => item.ticker.toUpperCase() === selectedStock.ticker.toUpperCase()
      )
    : false;

  return (
    <div>
      {/* Live Global Ticker Lookup bar */}
      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Live Global Ticker Lookup
            </h2>
            <p className="text-xs text-slate-400">
              Screen any public company live via Yahoo Finance (Global Markets).
            </p>
          </div>

          <form onSubmit={handleLiveLookup} className="flex w-full gap-2 sm:w-auto">
            <input
              type="text"
              value={liveTicker}
              onChange={(e) => setLiveTicker(e.target.value)}
              placeholder="e.g., GOOGL, META, ORCL"
              aria-label="Live global ticker symbol"
              className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2 font-mono text-sm uppercase text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60 sm:w-52"
            />
            <button
              type="submit"
              disabled={isScreening || liveTicker.trim() === ""}
              className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isScreening ? "Screening..." : "Screen Live Stock"}
            </button>
          </form>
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

      {/* Search input and status filter buttons */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Real-time search input */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by ticker, company, or sector..."
          aria-label="Search stocks"
          className="w-full rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60 sm:max-w-sm"
        />

        {/* Filter buttons: All, Halal, Not Halal */}
        <div className="flex items-center gap-2" role="group" aria-label="Filter by Shariah status">
          {FILTER_OPTIONS.map((option) => {
            const isActive = statusFilter === option;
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
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count of matching stocks */}
      <p className="mb-4 text-sm text-slate-400">
        Showing <span className="font-medium text-slate-200">{filteredStocks.length}</span> of{" "}
        {watchlist.length} stocks
      </p>

      {/* Empty state if no stocks match, otherwise render the responsive grid */}
      {filteredStocks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">No matching stocks found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try a different ticker, company name, sector, or status filter.
          </p>
        </div>
      ) : (
        <section
          aria-label="Screened Stocks"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3"
        >
          {filteredStocks.map(({ stock, result }) => {
            const isHalal = result.status === "Halal";

            return (
              <button
                key={stock.ticker}
                type="button"
                onClick={() => setSelectedStock(stock)}
                className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-left transition hover:border-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              >
                {/* Top row: ticker symbol on the left, computed status badge on the right */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xl font-semibold text-white">
                    {stock.ticker}
                  </span>

                  {/* Emerald badge for Halal, rose badge for Not Halal */}
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      isHalal
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {result.status}
                  </span>
                </div>

                {/* Company name */}
                <h2 className="mt-4 text-base font-medium text-slate-200">
                  {stock.name}
                </h2>

                {/* Sector and market region */}
                <div className="mt-2 flex items-center justify-between text-sm text-slate-400">
                  <span>{stock.sector}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {stock.market}
                  </span>
                </div>
              </button>
            );
          })}
        </section>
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
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            {/* Modal header: company info, overall badge, and close button */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 id="modal-title" className="font-mono text-2xl font-bold text-white">
                    {selectedStock.ticker}
                  </h2>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                      selectedResult.status === "Halal"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {selectedResult.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300">{selectedStock.name}</p>
                <p className="text-xs text-slate-400">
                  {selectedStock.sector} · {selectedStock.market}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStock(null)}
                aria-label="Close modal"
                className="rounded-lg border border-slate-800 px-2.5 py-1 text-sm text-slate-400 transition hover:border-slate-700 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* 4 Shariah Screening Checks */}
            <div className="mt-5 space-y-4">
              {/* Check 1: Core Business Activity */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-200">
                    1. Core Business Activity
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      selectedResult.checks.coreBusiness
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {selectedResult.checks.coreBusiness ? "PASS" : "FAIL"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedStock.businessNote}
                </p>
              </div>

              {/* Checks 2-4: Financial Ratios with Percentage Bars */}
              {[
                {
                  label: "2. Non-Compliant Revenue",
                  value: selectedStock.nonCompliantRevenuePct,
                  limit: MAX_NON_COMPLIANT_REVENUE,
                  passed: selectedResult.checks.nonCompliantRevenue,
                },
                {
                  label: "3. Interest-Bearing Debt / Market Cap",
                  value: selectedStock.debtToMarketCapPct,
                  limit: MAX_DEBT_RATIO,
                  passed: selectedResult.checks.debtRatio,
                },
                {
                  label: "4. Interest-Bearing Deposits / Market Cap",
                  value: selectedStock.interestDepositsToMarketCapPct,
                  limit: MAX_DEPOSIT_RATIO,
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
                      {check.passed ? "PASS" : "FAIL"}
                    </span>
                  </div>

                  {/* Numeric value vs. allowed threshold */}
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                    <span>Current: {check.value.toFixed(1)}%</span>
                    <span>Limit: &lt; {check.limit}%</span>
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

            {/* Option to save a live-screened stock to the current watchlist */}
            {!isSelectedInWatchlist && (
              <div className="mt-5 flex justify-end border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => handleAddToWatchlist(selectedStock)}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  + Add {selectedStock.ticker} to Watchlist
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
