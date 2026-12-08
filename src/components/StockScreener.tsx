// 'use client' tells Next.js this component runs in the browser so it can use
// interactive features like React state (useState) and onClick/onChange events.
"use client";

import { useState } from "react";
import type { Stock } from "@/data/stocks";

// Allowed values for the status filter buttons
type StatusFilter = "All" | "Halal" | "Not Halal";

const FILTER_OPTIONS: StatusFilter[] = ["All", "Halal", "Not Halal"];

interface StockScreenerProps {
  stocks: Stock[];
}

export default function StockScreener({ stocks }: StockScreenerProps) {
  // useState stores values that change over time and automatically re-renders
  // the UI whenever the user types in the search box or clicks a filter button.
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // .filter() creates a new array containing only the stocks that pass both
  // the status filter and the search query check.
  const filteredStocks = stocks.filter((stock) => {
    // 1. Check if the stock matches the selected status button
    const matchesStatus =
      statusFilter === "All" || stock.status === statusFilter;

    // 2. Check if the search text appears in the ticker, company name, or sector
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      stock.ticker.toLowerCase().includes(query) ||
      stock.name.toLowerCase().includes(query) ||
      stock.sector.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  return (
    <div>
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
        {stocks.length} stocks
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
          {filteredStocks.map((stock) => {
            const isHalal = stock.status === "Halal";

            return (
              <article
                key={stock.ticker}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-emerald-500/50"
              >
                {/* Top row: ticker symbol on the left, status badge on the right */}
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
                    {stock.status}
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
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
