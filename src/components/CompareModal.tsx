"use client";

import type { Stock } from "@/data/stocks";
import {
  formatLimitLabel,
  screenStock,
  SHARIAH_STANDARDS,
  type ShariahStandard,
} from "@/lib/shariah";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";
import { getEthicalFlags } from "@/lib/ethicalFlags";
import EthicalFlagBadges from "./EthicalFlagBadges";

interface CompareModalProps {
  // Exactly two stocks to compare side by side
  stocks: [Stock, Stock];
  // Currently active Shariah standard (AAOIFI, DJIM, or STRICT)
  standard: ShariahStandard;
  // Active UI language
  locale: Locale;
  onClose: () => void;
}

export default function CompareModal({
  stocks,
  standard,
  locale,
  onClose,
}: CompareModalProps) {
  const [stockA, stockB] = stocks;
  const t = TRANSLATIONS[locale];

  // Evaluate both stocks dynamically under the active Shariah standard
  const resultA = screenStock(stockA, standard);
  const resultB = screenStock(stockB, standard);
  const activeConfig = SHARIAH_STANDARDS[standard];

  // Determine which stock has the strictly lower (safer) debt and deposits ratio
  const lowerDebt: "A" | "B" | null =
    stockA.debtToMarketCapPct < stockB.debtToMarketCapPct
      ? "A"
      : stockB.debtToMarketCapPct < stockA.debtToMarketCapPct
        ? "B"
        : null;

  const lowerDeposits: "A" | "B" | null =
    stockA.interestDepositsToMarketCapPct < stockB.interestDepositsToMarketCapPct
      ? "A"
      : stockB.interestDepositsToMarketCapPct <
          stockA.interestDepositsToMarketCapPct
        ? "B"
        : null;

  // Structured ratio rows so both columns stay aligned and easy to read
  const ratioRows = [
    {
      label: t.checkNonCompliantRevenue,
      limit: activeConfig.maxNonCompliantRevenue,
      valA: stockA.nonCompliantRevenuePct,
      passA: resultA.checks.nonCompliantRevenue,
      valB: stockB.nonCompliantRevenuePct,
      passB: resultB.checks.nonCompliantRevenue,
      saferSide: null as "A" | "B" | null,
    },
    {
      label: t.checkDebtRatio,
      limit: activeConfig.maxDebtRatio,
      valA: stockA.debtToMarketCapPct,
      passA: resultA.checks.debtRatio,
      valB: stockB.debtToMarketCapPct,
      passB: resultB.checks.debtRatio,
      saferSide: lowerDebt,
    },
    {
      label: t.checkDepositRatio,
      limit: activeConfig.maxDepositRatio,
      valA: stockA.interestDepositsToMarketCapPct,
      passA: resultA.checks.depositRatio,
      valB: stockB.interestDepositsToMarketCapPct,
      passB: resultB.checks.depositRatio,
      saferSide: lowerDeposits,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      {/* Prevent clicks inside the modal panel from closing it */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
      >
        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2
              id="compare-modal-title"
              className="text-lg font-bold text-white sm:text-xl"
            >
              {t.compareModalTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {t.compareModalEvaluatedUnder}{" "}
              <span dir="ltr" className="inline-block font-semibold text-emerald-400">
                {t.standardLabels[standard]}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.compareModalCloseAria}
            className="rounded-lg border border-slate-800 px-2.5 py-1 text-sm text-slate-400 transition hover:border-slate-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Stock header cards: 2 columns side-by-side */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { stock: stockA, result: resultA },
            { stock: stockB, result: resultB },
          ].map(({ stock, result }) => {
            const isHalal = result.status === "Halal";
            const ethicalFlags = getEthicalFlags(stock, standard, result);
            return (
              <div
                key={stock.ticker}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="font-mono text-xl font-bold text-white">
                    {stock.ticker}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      isHalal
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {isHalal ? t.statusHalal : t.statusNotHalal}
                  </span>
                </div>

                <p className="mt-1.5 text-sm font-medium text-slate-200">
                  <span dir="ltr" className="inline-block max-w-full truncate">
                    {stock.name}
                  </span>
                </p>
                <p className="text-xs text-slate-400">
                  {stock.sector} · {stock.market}
                </p>

                {/* Live price & daily % change if available */}
                {stock.price !== undefined && (
                  <div dir="ltr" className="mt-2.5 inline-flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-slate-100">
                      {stock.currency ? `${stock.currency} ` : ""}
                      {stock.price.toFixed(2)}
                    </span>
                    {stock.changePct !== undefined && (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium ${
                          stock.changePct >= 0
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {stock.changePct >= 0 ? "+" : ""}
                        {stock.changePct.toFixed(2)}%
                      </span>
                    )}
                  </div>
                )}

                {/* Ethical & borderline advisory badges */}
                <EthicalFlagBadges
                  flags={ethicalFlags}
                  locale={locale}
                  compact
                />
              </div>
            );
          })}
        </div>

        {/* Comparison criteria rows */}
        <div className="mt-5 space-y-3">
          {/* 1. Core Business Activity */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t.checkCoreBusiness}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { stock: stockA, passed: resultA.checks.coreBusiness },
                { stock: stockB, passed: resultB.checks.coreBusiness },
              ].map(({ stock, passed }) => (
                <div
                  key={stock.ticker}
                  className="rounded-lg border border-slate-800/80 bg-slate-900/60 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono text-xs font-semibold text-slate-300">
                      {stock.ticker}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        passed ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {passed ? t.passLabel : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {stock.businessNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 2-4. Financial Ratio Rows */}
          {ratioRows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {row.label}
                </span>
                <span className="text-xs text-slate-500">
                  {t.limitLabel}:{" "}
                  <span dir="ltr" className="inline-block">
                    {formatLimitLabel(row.limit)}
                  </span>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    side: "A" as const,
                    stock: stockA,
                    value: row.valA,
                    passed: row.passA,
                  },
                  {
                    side: "B" as const,
                    stock: stockB,
                    value: row.valB,
                    passed: row.passB,
                  },
                ].map(({ side, stock, value, passed }) => {
                  const isSafer = row.saferSide === side;
                  return (
                    <div
                      key={stock.ticker}
                      className={`rounded-lg border p-3 transition ${
                        isSafer
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "border-slate-800/80 bg-slate-900/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span dir="ltr" className="font-mono text-xs font-semibold text-slate-300">
                            {stock.ticker}
                          </span>
                          {/* Subtle highlight badge for the lower/safer ratio */}
                          {isSafer && (
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                              {t.compareModalLowerSafer}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            passed ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {passed ? t.passLabel : t.failLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex items-baseline justify-between">
                        <span dir="ltr" className="font-mono text-base font-bold text-white">
                          {value.toFixed(1)}%
                        </span>
                      </div>

                      {/* Percentage bar capped at 100% width */}
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            passed ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.min(value, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {/* Financial Health comparison (shown when either stock has live financial metrics) */}
        {(stockA.financials || stockB.financials) && (
          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t.compareFinancialHealthTitle}
            </div>

            <div className="mt-3 space-y-2.5">
              {[
                {
                  label: t.metricRevenueGrowth,
                  valA: stockA.financials?.revenueGrowthPct,
                  valB: stockB.financials?.revenueGrowthPct,
                },
                {
                  label: t.metricProfitMargin,
                  valA: stockA.financials?.profitMarginPct,
                  valB: stockB.financials?.profitMarginPct,
                },
                {
                  label: t.metricRoe,
                  valA: stockA.financials?.roePct,
                  valB: stockB.financials?.roePct,
                },
                {
                  label: t.metricDividendYield,
                  valA: stockA.financials?.dividendYieldPct,
                  valB: stockB.financials?.dividendYieldPct,
                },
              ].map((metric) => {
                // Highlight the higher value when both stocks have valid numbers
                const higherSide: "A" | "B" | null =
                  metric.valA !== undefined && metric.valB !== undefined
                    ? metric.valA > metric.valB
                      ? "A"
                      : metric.valB > metric.valA
                        ? "B"
                        : null
                    : null;

                return (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-3"
                  >
                    <div className="text-xs font-medium text-slate-300">
                      {metric.label}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      {[
                        { side: "A" as const, stock: stockA, val: metric.valA },
                        { side: "B" as const, stock: stockB, val: metric.valB },
                      ].map(({ side, stock, val }) => {
                        const isHigher = higherSide === side;
                        return (
                          <div
                            key={stock.ticker}
                            className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 ${
                              isHigher
                                ? "border-emerald-500/40 bg-emerald-500/5"
                                : "border-slate-800/70 bg-slate-950/50"
                            }`}
                          >
                            <span
                              dir="ltr"
                              className="font-mono text-[11px] font-semibold text-slate-400"
                            >
                              {stock.ticker}
                            </span>
                            <span
                              dir="ltr"
                              className={`font-mono text-xs font-bold ${
                                val === undefined
                                  ? "text-slate-500"
                                  : val < 0
                                    ? "text-rose-400"
                                    : isHigher
                                      ? "text-emerald-400"
                                      : "text-slate-100"
                              }`}
                            >
                              {val !== undefined
                                ? `${val.toFixed(1)}%`
                                : t.metricNotAvailable}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
