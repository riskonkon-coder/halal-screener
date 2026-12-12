import YahooFinance from "yahoo-finance2";
import type { AnnualFinancialPoint, Stock, StockFinancials } from "@/data/stocks";

// Instantiate the Yahoo Finance client once on the server
const yahooFinance = new YahooFinance();

// Sectors that are non-compliant by default (e.g., conventional finance)
const NON_HALAL_SECTORS = ["financial services"];

// Industry keywords used to flag non-Shariah-compliant core businesses
// Checked only against `industry` (not `longBusinessSummary`) to avoid false positives on tech stocks
const NON_HALAL_INDUSTRY_KEYWORDS = [
  "bank",
  "credit services",
  "capital markets",
  "insurance",
  "aerospace & defense",
  "tobacco",
  "gambl",
  "resorts & casinos",
  "casino",
  "brewer",
  "winer",
  "distill",
  "adult entertainment",
  "pork",
];

// Custom error with an HTTP status code so API routes can return accurate responses
export class LiveScreenError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "LiveScreenError";
    this.status = status;
  }
}

// Helper: checks sector and industry to determine if the core business is Shariah-compliant
function checkCoreBusiness(
  sector: string,
  industry: string
): { halal: boolean; reason?: string } {
  const normalizedSector = sector.toLowerCase();
  if (NON_HALAL_SECTORS.some((s) => normalizedSector.includes(s))) {
    return { halal: false, reason: `Flagged sector: ${sector}` };
  }

  const normalizedIndustry = industry.toLowerCase();
  if (NON_HALAL_INDUSTRY_KEYWORDS.some((kw) => normalizedIndustry.includes(kw))) {
    return { halal: false, reason: `Flagged industry: ${industry}` };
  }

  return { halal: true };
}

// Helper: returns a finite number rounded to 2 decimals, or undefined if missing
function toFiniteNumber(value: unknown, multiplier = 1): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return Number((value * multiplier).toFixed(2));
}

// Concise country/market labels so card sector text is never truncated or squashed
const COUNTRY_LABELS: Record<string, string> = {
  "united states": "US",
  "united states of america": "US",
  "united kingdom": "UK",
  "saudi arabia": "Saudi",
  thailand: "TH",
  netherlands: "NL",
  germany: "DE",
  japan: "JP",
  china: "CN",
  "hong kong": "HK",
  singapore: "SG",
  canada: "CA",
  france: "FR",
  switzerland: "CH",
  "south korea": "KR",
  malaysia: "MY",
  indonesia: "ID",
  "united arab emirates": "UAE",
  australia: "AU",
  india: "IN",
  belgium: "BE",
};

// Helper: normalizes verbose Yahoo Finance country/exchange strings into short badges
export function normalizeMarketLabel(rawMarket?: string, ticker?: string): string {
  const cleaned = rawMarket?.trim();
  if (cleaned) {
    const mapped = COUNTRY_LABELS[cleaned.toLowerCase()];
    if (mapped) return mapped;
    return cleaned;
  }
  if (ticker?.toUpperCase().endsWith(".BK")) return "TH";
  if (ticker?.toUpperCase().endsWith(".SR")) return "Saudi";
  return "Global";
}

// Helper: safely divides a balance-sheet value by market cap and returns a percentage
function toMarketCapPct(amount: number | undefined, marketCap: number): number {
  if (!amount || !Number.isFinite(amount) || marketCap <= 0) {
    return 0;
  }
  return Number(((amount / marketCap) * 100).toFixed(2));
}

// Helper: extracts standard FCF (operatingCashFlow - |capitalExpenditure|) from the latest valid cash-flow entry
function computeStandardFcf(entries: unknown): number | undefined {
  if (!Array.isArray(entries)) return undefined;

  // Iterate from newest to oldest to find the most recent entry with both fields
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i] as {
      operatingCashFlow?: unknown;
      capitalExpenditure?: unknown;
    } | null;

    if (
      typeof entry?.operatingCashFlow === "number" &&
      Number.isFinite(entry.operatingCashFlow) &&
      typeof entry?.capitalExpenditure === "number" &&
      Number.isFinite(entry.capitalExpenditure)
    ) {
      return entry.operatingCashFlow - Math.abs(entry.capitalExpenditure);
    }
  }

  return undefined;
}

// Helper: fetches standard FCF from TTM cash flow statement first, then latest annual
async function fetchStandardFreeCashFlow(ticker: string): Promise<number | undefined> {
  // Look back 2 years so both trailing (TTM) and latest annual statements are included
  const period1 = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);

  for (const type of ["trailing", "annual"] as const) {
    try {
      const series = await yahooFinance.fundamentalsTimeSeries(ticker, {
        period1,
        type,
        module: "cash-flow",
      });
      const fcf = computeStandardFcf(series);
      if (fcf !== undefined) {
        return fcf;
      }
    } catch {
      // Ignore cash-flow lookup failures and try the next source/fallback
    }
  }

  return undefined;
}

// Helper: safely divides a balance-sheet value by total assets and returns a percentage, or undefined if unavailable
function toTotalAssetsPct(
  amount: number | undefined,
  totalAssets: number | undefined
): number | undefined {
  if (
    amount === undefined ||
    !Number.isFinite(amount) ||
    totalAssets === undefined ||
    !Number.isFinite(totalAssets) ||
    totalAssets <= 0
  ) {
    return undefined;
  }
  return Number(((amount / totalAssets) * 100).toFixed(2));
}

// Helper: extracts latest Total Assets & Accounts Receivable from fundamentalsTimeSeries balance-sheet entries
function extractBalanceSheetFromSeries(entries: unknown): {
  totalAssets?: number;
  accountsReceivable?: number;
} {
  if (!Array.isArray(entries)) return {};

  let totalAssets: number | undefined;
  let accountsReceivable: number | undefined;

  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i] as Record<string, unknown> | null;
    if (!entry) continue;

    if (
      totalAssets === undefined &&
      typeof entry.totalAssets === "number" &&
      Number.isFinite(entry.totalAssets) &&
      entry.totalAssets > 0
    ) {
      totalAssets = entry.totalAssets;
    }

    if (accountsReceivable === undefined) {
      const rawRec =
        entry.accountsReceivable ??
        entry.receivables ??
        entry.grossAccountsReceivable;
      if (typeof rawRec === "number" && Number.isFinite(rawRec) && rawRec >= 0) {
        accountsReceivable = rawRec;
      }
    }

    if (totalAssets !== undefined && accountsReceivable !== undefined) break;
  }

  return { totalAssets, accountsReceivable };
}

// Helper: fetches Total Assets & Accounts Receivable from quarterly/annual balance-sheet time series
async function fetchBalanceSheetMetrics(ticker: string): Promise<{
  totalAssets?: number;
  accountsReceivable?: number;
}> {
  const period1 = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);
  let totalAssets: number | undefined;
  let accountsReceivable: number | undefined;

  for (const type of ["quarterly", "annual"] as const) {
    try {
      const series = await yahooFinance.fundamentalsTimeSeries(ticker, {
        period1,
        type,
        module: "balance-sheet",
      });
      const extracted = extractBalanceSheetFromSeries(series);
      if (totalAssets === undefined && extracted.totalAssets !== undefined) {
        totalAssets = extracted.totalAssets;
      }
      if (
        accountsReceivable === undefined &&
        extracted.accountsReceivable !== undefined
      ) {
        accountsReceivable = extracted.accountsReceivable;
      }
      if (totalAssets !== undefined && accountsReceivable !== undefined) {
        break;
      }
    } catch {
      // Ignore balance-sheet lookup failures and fall back to quoteSummary modules
    }
  }

  return { totalAssets, accountsReceivable };
}

// Allowed ticker symbol format (e.g. AAPL, PTT.BK, BRK-B, ^GSPC, GC=F)
export const TICKER_REGEX = /^[A-Z0-9.^=-]{1,15}$/;

// Fetches live Yahoo Finance data for a ticker and maps it into our Stock shape
export async function fetchLiveStock(rawTicker: string): Promise<Stock> {
  const ticker = rawTicker.trim().toUpperCase();

  if (!ticker || !TICKER_REGEX.test(ticker)) {
    throw new LiveScreenError(
      "Please provide a valid ticker symbol (e.g., AAPL or PTT.BK).",
      400
    );
  }

  try {
    // 1. Fetch company profile, market cap, key statistics, financial ratios, annual income history, standard FCF, and balance sheet
    const [summary, standardFreeCashFlow, seriesBalanceSheet] = await Promise.all([
      yahooFinance.quoteSummary(ticker, {
        modules: [
          "assetProfile",
          "summaryDetail",
          "defaultKeyStatistics",
          "financialData",
          "price",
          "incomeStatementHistory",
          "balanceSheetHistoryQuarterly",
          "balanceSheetHistory",
        ],
      }),
      fetchStandardFreeCashFlow(ticker),
      fetchBalanceSheetMetrics(ticker),
    ]);

    const profile = summary.assetProfile;
    const detail = summary.summaryDetail;
    const keyStats = summary.defaultKeyStatistics;
    const financial = summary.financialData;
    const price = summary.price;
    const incomeHistory = summary.incomeStatementHistory?.incomeStatementHistory;
    const quarterlyStatements =
      summary.balanceSheetHistoryQuarterly?.balanceSheetStatements ?? [];
    const annualStatements =
      summary.balanceSheetHistory?.balanceSheetStatements ?? [];
    const latestBalanceSheet = quarterlyStatements[0] ?? annualStatements[0];

    if (!profile && !detail && !financial) {
      throw new LiveScreenError(
        `Ticker "${ticker}" was not found. Check the symbol and try again.`,
        404
      );
    }

    // 2. Normalize financial-statement currency (e.g. CNY) into market-cap currency (e.g. USD)
    const marketCurrency = price?.currency;
    const financialCurrency = financial?.financialCurrency;
    let fxRate = 1;

    if (marketCurrency && financialCurrency && financialCurrency !== marketCurrency) {
      const fxPair = `${financialCurrency}${marketCurrency}=X`;
      try {
        // Fetch live exchange rate so debt/cash match marketCap's currency
        const fxQuote = await yahooFinance.quote(fxPair);
        const rate = fxQuote?.regularMarketPrice;
        if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) {
          fxRate = rate;
        } else {
          console.warn(`FX rate unavailable for ${fxPair}; using unconverted financials.`);
        }
      } catch (fxError) {
        console.warn(`FX lookup failed for ${fxPair}; using unconverted financials.`, fxError);
      }
    }

    // 3. Map Yahoo Finance fields into our Stock shape
    const sector = profile?.sector || "Unknown";
    const industry = profile?.industry || "";
    const marketCap = Number(detail?.marketCap ?? price?.marketCap ?? 0);
    const coreBusiness = checkCoreBusiness(sector, industry);
    const totalDebtInMarketCurrency =
      financial?.totalDebt !== undefined ? financial.totalDebt * fxRate : undefined;
    const totalCashInMarketCurrency =
      financial?.totalCash !== undefined ? financial.totalCash * fxRate : undefined;

    // Extract real Total Assets & Accounts Receivable (prefer fundamentalsTimeSeries, fallback to quoteSummary balance sheet)
    const bsRecord = latestBalanceSheet as unknown as
      | Record<string, unknown>
      | undefined;
    const rawTotalAssets =
      seriesBalanceSheet.totalAssets ??
      (typeof bsRecord?.totalAssets === "number" &&
      Number.isFinite(bsRecord.totalAssets) &&
      bsRecord.totalAssets > 0
        ? bsRecord.totalAssets
        : undefined);
    const rawAccountsReceivable =
      seriesBalanceSheet.accountsReceivable ??
      (typeof bsRecord?.netReceivables === "number" &&
      Number.isFinite(bsRecord.netReceivables) &&
      bsRecord.netReceivables >= 0
        ? bsRecord.netReceivables
        : undefined);

    const totalAssetsInMarketCurrency =
      rawTotalAssets !== undefined ? rawTotalAssets * fxRate : undefined;
    const accountsReceivableInMarketCurrency =
      rawAccountsReceivable !== undefined
        ? rawAccountsReceivable * fxRate
        : undefined;

    // FTSE (Assets) ratios — never fabricated; stay undefined (N/A) if Total Assets or inputs are missing
    const debtToTotalAssetsPct = toTotalAssetsPct(
      totalDebtInMarketCurrency,
      totalAssetsInMarketCurrency
    );
    const cashAndDepositsToTotalAssetsPct = toTotalAssetsPct(
      totalCashInMarketCurrency,
      totalAssetsInMarketCurrency
    );
    const receivablesAndCashToTotalAssetsPct =
      accountsReceivableInMarketCurrency !== undefined &&
      totalCashInMarketCurrency !== undefined
        ? toTotalAssetsPct(
            accountsReceivableInMarketCurrency + totalCashInMarketCurrency,
            totalAssetsInMarketCurrency
          )
        : undefined;

    // Show the flagged sector/industry reason when non-compliant, otherwise show the company's industry/sector
    const businessNote = coreBusiness.halal
      ? `${industry || sector}. Note: segment revenue requires manual 10-K verification.`
      : `${coreBusiness.reason}. Note: segment revenue requires manual 10-K verification.`;

    // Compute live market price and daily % change when available
    const marketPrice =
      typeof price?.regularMarketPrice === "number" &&
      Number.isFinite(price.regularMarketPrice)
        ? price.regularMarketPrice
        : undefined;
    const prevClose =
      typeof price?.regularMarketPreviousClose === "number" &&
      Number.isFinite(price.regularMarketPreviousClose)
        ? price.regularMarketPreviousClose
        : undefined;
    const changePct =
      marketPrice !== undefined && prevClose !== undefined && prevClose > 0
        ? Number((((marketPrice - prevClose) / prevClose) * 100).toFixed(2))
        : undefined;

    // Extract up to 4 most recent annual income statements (sorted oldest -> newest)
    const annualHistory: AnnualFinancialPoint[] = Array.isArray(incomeHistory)
      ? incomeHistory
          .map((item) => {
            const endDate = item?.endDate ? new Date(item.endDate) : null;
            const year =
              endDate && !Number.isNaN(endDate.getTime())
                ? String(endDate.getFullYear())
                : null;
            const revenue =
              typeof item?.totalRevenue === "number" && Number.isFinite(item.totalRevenue)
                ? item.totalRevenue * fxRate
                : null;
            const netIncome =
              typeof item?.netIncome === "number" && Number.isFinite(item.netIncome)
                ? item.netIncome * fxRate
                : null;
            if (!year || revenue === null || netIncome === null) return null;
            return { year, revenue, netIncome };
          })
          .filter((entry): entry is AnnualFinancialPoint => entry !== null)
          .sort((a, b) => Number(a.year) - Number(b.year))
          .slice(-4)
      : [];

    // Assemble optional Financial Health metrics safely (missing fields stay undefined)
    const financials: StockFinancials = {
      marketCap: marketCap > 0 ? marketCap : undefined,
      peRatio: toFiniteNumber(detail?.trailingPE),
      // Fallback to defaultKeyStatistics when summaryDetail.forwardPE is unavailable
      forwardPe: toFiniteNumber(detail?.forwardPE ?? keyStats?.forwardPE),
      roePct: toFiniteNumber(financial?.returnOnEquity, 100),
      profitMarginPct: toFiniteNumber(financial?.profitMargins, 100),
      revenueGrowthPct: toFiniteNumber(financial?.revenueGrowth, 100),
      dividendYieldPct: toFiniteNumber(detail?.dividendYield, 100),
      // Prefer standard FCF (operatingCashFlow - |capEx|) over Yahoo's levered financialData.freeCashflow
      freeCashFlow:
        standardFreeCashFlow !== undefined
          ? standardFreeCashFlow * fxRate
          : typeof financial?.freeCashflow === "number" &&
              Number.isFinite(financial.freeCashflow)
            ? financial.freeCashflow * fxRate
            : undefined,
      debtToEquityPct: toFiniteNumber(financial?.debtToEquity),
      totalAssets: totalAssetsInMarketCurrency,
      accountsReceivable: accountsReceivableInMarketCurrency,
      fiftyTwoWeekLow: toFiniteNumber(detail?.fiftyTwoWeekLow),
      fiftyTwoWeekHigh: toFiniteNumber(detail?.fiftyTwoWeekHigh),
      annualHistory: annualHistory.length > 0 ? annualHistory : undefined,
    };

    return {
      ticker: price?.symbol || ticker,
      name: price?.longName || price?.shortName || ticker,
      sector,
      market: normalizeMarketLabel(profile?.country || price?.exchangeName, ticker),
      coreBusinessHalal: coreBusiness.halal,
      businessNote,
      nonCompliantRevenuePct: 0,
      debtToMarketCapPct: toMarketCapPct(totalDebtInMarketCurrency, marketCap),
      interestDepositsToMarketCapPct: toMarketCapPct(totalCashInMarketCurrency, marketCap),
      debtToTotalAssetsPct,
      cashAndDepositsToTotalAssetsPct,
      receivablesAndCashToTotalAssetsPct,
      price: marketPrice,
      currency: marketCurrency,
      changePct,
      financials,
    };
  } catch (error) {
    if (error instanceof LiveScreenError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : "";
    const isNotFound = message.toLowerCase().includes("not found");

    throw new LiveScreenError(
      isNotFound
        ? `Ticker "${ticker}" was not found. Check the symbol and try again.`
        : `Unable to fetch data for "${ticker}" from Yahoo Finance right now. Please try again shortly.`,
      isNotFound ? 404 : 502
    );
  }
}
