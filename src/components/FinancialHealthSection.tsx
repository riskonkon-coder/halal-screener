"use client";

import type { StockFinancials } from "@/data/stocks";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

interface FinancialHealthSectionProps {
  financials?: StockFinancials;
  currency?: string;
  locale: Locale;
}

// Formats large numbers compactly (e.g., $3.2T, $45.2B, -$1.4B, SAR 12.8B)
function formatCompactCurrency(value: number, currency?: string): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const prefix = !currency || currency === "USD" ? "$" : `${currency} `;

  if (abs >= 1e12) return `${sign}${prefix}${(abs / 1e12).toFixed(1)}T`;
  if (abs >= 1e9) return `${sign}${prefix}${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}${prefix}${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}${prefix}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${prefix}${abs.toFixed(0)}`;
}

// Formats a percentage to 1 decimal place, or returns the localized N/A fallback
function formatPct(value: number | undefined, fallback: string): string {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return `${value.toFixed(1)}%`;
}

export default function FinancialHealthSection({
  financials,
  currency,
  locale,
}: FinancialHealthSectionProps) {
  const t = TRANSLATIONS[locale];
  const na = t.metricNotAvailable;

  // Format 52-week range (e.g. "$164.1 - $237.2") or N/A if unavailable
  const has52WeekRange =
    financials?.fiftyTwoWeekLow !== undefined &&
    financials?.fiftyTwoWeekHigh !== undefined &&
    Number.isFinite(financials.fiftyTwoWeekLow) &&
    Number.isFinite(financials.fiftyTwoWeekHigh);
  const currencyPrefix = !currency || currency === "USD" ? "$" : `${currency} `;
  const range52WeekValue = has52WeekRange
    ? `${currencyPrefix}${financials!.fiftyTwoWeekLow!.toFixed(1)} - ${currencyPrefix}${financials!.fiftyTwoWeekHigh!.toFixed(1)}`
    : na;

  // 10 key financial health metrics with explicit timeframe labels (YoY / TTM / Forward)
  const metrics = [
    {
      label: t.metricRevenueGrowth,
      value: formatPct(financials?.revenueGrowthPct, na),
      isPositive:
        financials?.revenueGrowthPct !== undefined
          ? financials.revenueGrowthPct >= 0
          : null,
    },
    {
      label: t.metricProfitMargin,
      value: formatPct(financials?.profitMarginPct, na),
      isPositive:
        financials?.profitMarginPct !== undefined
          ? financials.profitMarginPct >= 0
          : null,
    },
    {
      label: t.metricRoe,
      value: formatPct(financials?.roePct, na),
      isPositive:
        financials?.roePct !== undefined ? financials.roePct >= 0 : null,
    },
    {
      label: t.metricPeRatio,
      value:
        financials?.peRatio !== undefined && Number.isFinite(financials.peRatio)
          ? `${financials.peRatio.toFixed(1)}x`
          : na,
      isPositive: null,
    },
    {
      label: t.metricForwardPe,
      value:
        financials?.forwardPe !== undefined &&
        Number.isFinite(financials.forwardPe)
          ? `${financials.forwardPe.toFixed(1)}x`
          : na,
      isPositive: null,
    },
    {
      label: t.metricDividendYield,
      value: formatPct(financials?.dividendYieldPct, na),
      isPositive: null,
    },
    {
      label: t.metricFreeCashFlow,
      value:
        financials?.freeCashFlow !== undefined &&
        Number.isFinite(financials.freeCashFlow)
          ? formatCompactCurrency(financials.freeCashFlow, currency)
          : na,
      isPositive:
        financials?.freeCashFlow !== undefined
          ? financials.freeCashFlow >= 0
          : null,
    },
    {
      label: t.metricDebtToEquity,
      value: formatPct(financials?.debtToEquityPct, na),
      isPositive: null,
    },
    {
      label: t.metricMarketCap,
      value:
        financials?.marketCap !== undefined &&
        Number.isFinite(financials.marketCap)
          ? formatCompactCurrency(financials.marketCap, currency)
          : na,
      isPositive: null,
    },
    {
      label: t.metric52WeekRange,
      value: range52WeekValue,
      isPositive: null,
    },
  ];

  // Prepare 3-4 year Revenue vs. Net Income trend chart when 2+ years exist
  const history = financials?.annualHistory ?? [];
  const showChart = history.length >= 2;
  const maxAbsValue = showChart
    ? Math.max(
        ...history.flatMap((pt) => [Math.abs(pt.revenue), Math.abs(pt.netIncome)]),
        1
      )
    : 1;

  return (
    <section className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
        {t.financialHealthTitle}
      </h3>

      {/* Compact Key Metrics grid */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5"
          >
            <div className="truncate text-[11px] text-slate-400">
              {metric.label}
            </div>
            <div
              dir="ltr"
              className={`mt-1 font-mono text-sm font-semibold ${
                metric.value === na
                  ? "text-slate-500"
                  : metric.isPositive === false
                    ? "text-rose-400"
                    : metric.isPositive === true
                      ? "text-emerald-400"
                      : "text-slate-100"
              }`}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Lightweight CSS Bar Chart: 3-4 Year Revenue vs. Net Income Trend */}
      {showChart && (
        <div className="mt-4 border-t border-slate-800/80 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              {t.trendChartTitle}
            </span>
            {/* Chart Legend */}
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-emerald-500" />
                {t.legendRevenue}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-sky-400" />
                {t.legendNetIncome}
              </span>
            </div>
          </div>

          {/* Keep chart bars & numeric labels LTR even in Arabic RTL mode */}
          <div
            dir="ltr"
            className="mt-3 grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))`,
            }}
          >
            {history.map((point) => {
              const revPct = Math.max(
                Math.round((Math.abs(point.revenue) / maxAbsValue) * 100),
                6
              );
              const niPct = Math.max(
                Math.round((Math.abs(point.netIncome) / maxAbsValue) * 100),
                6
              );
              const isNetLoss = point.netIncome < 0;

              return (
                <div
                  key={point.year}
                  className="flex flex-col items-center rounded-lg border border-slate-800/60 bg-slate-900/40 px-2 py-2.5"
                >
                  {/* Paired vertical bars */}
                  <div className="flex h-24 w-full items-end justify-center gap-2">
                    {/* Revenue bar */}
                    <div className="flex h-full w-6 flex-col items-center justify-end">
                      <div
                        title={`${t.legendRevenue}: ${formatCompactCurrency(point.revenue, currency)}`}
                        className="w-full rounded-t bg-emerald-500/90 transition-all"
                        style={{ height: `${revPct}%` }}
                      />
                    </div>

                    {/* Net Income bar (rose when negative net loss) */}
                    <div className="flex h-full w-6 flex-col items-center justify-end">
                      <div
                        title={`${t.legendNetIncome}: ${formatCompactCurrency(point.netIncome, currency)}`}
                        className={`w-full rounded-t transition-all ${
                          isNetLoss ? "bg-rose-400/90" : "bg-sky-400/90"
                        }`}
                        style={{ height: `${niPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Year label */}
                  <span className="mt-2 font-mono text-[11px] font-semibold text-slate-300">
                    {point.year}
                  </span>

                  {/* Compact numeric values */}
                  <div className="mt-0.5 flex flex-col items-center font-mono text-[10px] leading-tight">
                    <span className="text-emerald-400">
                      {formatCompactCurrency(point.revenue, currency)}
                    </span>
                    <span className={isNetLoss ? "text-rose-400" : "text-sky-400"}>
                      {formatCompactCurrency(point.netIncome, currency)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
