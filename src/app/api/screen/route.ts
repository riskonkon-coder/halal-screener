import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import type { AnnualFinancialPoint, Stock, StockFinancials } from "@/data/stocks";
import { screenStock } from "@/lib/shariah";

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

// Helper: safely divides a balance-sheet value by market cap and returns a percentage
function toMarketCapPct(amount: number | undefined, marketCap: number): number {
  if (!amount || !Number.isFinite(amount) || marketCap <= 0) {
    return 0;
  }
  return Number(((amount / marketCap) * 100).toFixed(2));
}

// In Next.js App Router, exporting a GET function inside `app/api/.../route.ts`
// creates a server-side HTTP GET endpoint (here: GET /api/screen?ticker=SYMBOL).
export async function GET(request: NextRequest) {
  // 1. Read the ?ticker= query parameter from the request URL
  const ticker = request.nextUrl.searchParams.get("ticker")?.trim().toUpperCase();

  if (!ticker) {
    return NextResponse.json(
      { error: "Please provide a ticker symbol (e.g., /api/screen?ticker=GOOGL)." },
      { status: 400 }
    );
  }

  try {
    // 2. Fetch company profile, market cap, financial ratios, and annual income history
    const summary = await yahooFinance.quoteSummary(ticker, {
      modules: [
        "assetProfile",
        "summaryDetail",
        "financialData",
        "price",
        "incomeStatementHistory",
      ],
    });

    const profile = summary.assetProfile;
    const detail = summary.summaryDetail;
    const financial = summary.financialData;
    const price = summary.price;
    const incomeHistory = summary.incomeStatementHistory?.incomeStatementHistory;

    if (!profile && !detail && !financial) {
      return NextResponse.json(
        { error: `Ticker "${ticker}" was not found. Check the symbol and try again.` },
        { status: 404 }
      );
    }

    // 3. Normalize financial-statement currency (e.g. CNY) into market-cap currency (e.g. USD)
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

    // 4. Map Yahoo Finance fields into our Stock shape
    const sector = profile?.sector || "Unknown";
    const industry = profile?.industry || "";
    const marketCap = Number(detail?.marketCap ?? price?.marketCap ?? 0);
    const coreBusiness = checkCoreBusiness(sector, industry);
    const totalDebtInMarketCurrency =
      financial?.totalDebt !== undefined ? financial.totalDebt * fxRate : undefined;
    const totalCashInMarketCurrency =
      financial?.totalCash !== undefined ? financial.totalCash * fxRate : undefined;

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
      roePct: toFiniteNumber(financial?.returnOnEquity, 100),
      profitMarginPct: toFiniteNumber(financial?.profitMargins, 100),
      revenueGrowthPct: toFiniteNumber(financial?.revenueGrowth, 100),
      dividendYieldPct: toFiniteNumber(detail?.dividendYield, 100),
      freeCashFlow:
        typeof financial?.freeCashflow === "number" &&
        Number.isFinite(financial.freeCashflow)
          ? financial.freeCashflow * fxRate
          : undefined,
      annualHistory: annualHistory.length > 0 ? annualHistory : undefined,
    };

    const stock: Stock = {
      ticker: price?.symbol || ticker,
      name: price?.longName || price?.shortName || ticker,
      sector,
      market: profile?.country || price?.exchangeName || "Global",
      coreBusinessHalal: coreBusiness.halal,
      businessNote,
      nonCompliantRevenuePct: 0,
      debtToMarketCapPct: toMarketCapPct(totalDebtInMarketCurrency, marketCap),
      interestDepositsToMarketCapPct: toMarketCapPct(totalCashInMarketCurrency, marketCap),
      price: marketPrice,
      currency: marketCurrency,
      changePct,
      financials,
    };

    // 5. Run our Shariah screening engine and return both the stock and its result
    const result = screenStock(stock);
    return NextResponse.json({ stock, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const isNotFound = message.toLowerCase().includes("not found");

    return NextResponse.json(
      {
        error: isNotFound
          ? `Ticker "${ticker}" was not found. Check the symbol and try again.`
          : `Unable to fetch data for "${ticker}" from Yahoo Finance right now. Please try again shortly.`,
      },
      { status: isNotFound ? 404 : 502 }
    );
  }
}
