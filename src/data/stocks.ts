// Annual revenue & net income point for the 3-4 year trend chart
export interface AnnualFinancialPoint {
  year: string;
  revenue: number;
  netIncome: number;
}

// Optional fundamental financial health metrics (populated by live Yahoo Finance screening)
export interface StockFinancials {
  marketCap?: number;
  peRatio?: number;
  forwardPe?: number;
  roePct?: number; // Return on Equity % (TTM)
  profitMarginPct?: number; // Net Profit Margin % (TTM)
  revenueGrowthPct?: number; // Revenue Growth % (YoY)
  dividendYieldPct?: number; // Dividend Yield % (TTM)
  freeCashFlow?: number; // Free Cash Flow (TTM)
  debtToEquityPct?: number; // Debt-to-Equity % (D/E)
  fiftyTwoWeekLow?: number;
  fiftyTwoWeekHigh?: number;
  annualHistory?: AnnualFinancialPoint[]; // up to 4 most recent years (oldest -> newest)
}

// TypeScript interface: defines the exact shape every stock object must follow
export interface Stock {
  ticker: string;
  name: string;
  sector: string;
  market: string; // e.g., "US", "EU", "Saudi"
  coreBusinessHalal: boolean; // true if the company's main business is Shariah-permissible
  businessNote: string; // short explanation of the company's core business
  nonCompliantRevenuePct: number; // % of revenue from non-compliant sources (0-100)
  debtToMarketCapPct: number; // interest-bearing debt / market cap % (0-100)
  interestDepositsToMarketCapPct: number; // interest-bearing deposits / market cap % (0-100)
  price?: number; // live market price when fetched from Yahoo Finance
  currency?: string; // currency code for the live price (e.g., "USD", "SAR")
  changePct?: number; // daily percentage change vs. previous close
  financials?: StockFinancials; // optional fundamental metrics & multi-year history
}

// Sample global stocks for Stage 3 (status is now calculated automatically by screenStock)
export const SAMPLE_STOCKS: Stock[] = [
  {
    ticker: "AAPL",
    name: "Apple Inc.",
    sector: "Technology",
    market: "US",
    coreBusinessHalal: true,
    businessNote: "Consumer tech, hardware & digital services",
    nonCompliantRevenuePct: 0.4,
    debtToMarketCapPct: 3.1,
    interestDepositsToMarketCapPct: 1.9,
    currency: "USD",
    financials: {
      revenueGrowthPct: 6.1,
      profitMarginPct: 24.0,
      roePct: 157.4,
      peRatio: 34.8,
      dividendYieldPct: 0.4,
      freeCashFlow: 108_800_000_000,
    },
  },
  {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors",
    market: "US",
    coreBusinessHalal: true,
    businessNote: "AI chips, GPUs & data center computing",
    nonCompliantRevenuePct: 0.2,
    debtToMarketCapPct: 0.4,
    interestDepositsToMarketCapPct: 1.2,
    currency: "USD",
    financials: {
      revenueGrowthPct: 93.6,
      profitMarginPct: 55.7,
      roePct: 123.8,
      peRatio: 52.4,
      dividendYieldPct: 0.03,
      freeCashFlow: 56_300_000_000,
    },
  },
  {
    ticker: "TSLA",
    name: "Tesla, Inc.",
    sector: "Automotive & Energy",
    market: "US",
    coreBusinessHalal: true,
    businessNote: "Electric vehicles, batteries & solar energy",
    nonCompliantRevenuePct: 0.8,
    debtToMarketCapPct: 1.6,
    interestDepositsToMarketCapPct: 3.8,
    currency: "USD",
    financials: {
      revenueGrowthPct: 7.8,
      profitMarginPct: 13.1,
      roePct: 20.4,
      peRatio: 68.5,
      dividendYieldPct: 0.0,
      freeCashFlow: 3_600_000_000,
    },
  },
  {
    ticker: "ASML",
    name: "ASML Holding N.V.",
    sector: "Semiconductors",
    market: "NL",
    coreBusinessHalal: true,
    businessNote: "Lithography systems for chip manufacturing",
    nonCompliantRevenuePct: 0.1,
    debtToMarketCapPct: 1.5,
    interestDepositsToMarketCapPct: 2.1,
    currency: "USD",
    financials: {
      revenueGrowthPct: 11.9,
      profitMarginPct: 26.8,
      roePct: 51.2,
      peRatio: 36.2,
      dividendYieldPct: 0.9,
      freeCashFlow: 4_800_000_000,
    },
  },
  {
    ticker: "MSFT",
    name: "Microsoft Corporation",
    sector: "Technology",
    market: "US",
    coreBusinessHalal: true,
    businessNote: "Cloud computing, enterprise software & AI",
    nonCompliantRevenuePct: 0.6,
    debtToMarketCapPct: 2.2,
    interestDepositsToMarketCapPct: 2.5,
    currency: "USD",
    financials: {
      revenueGrowthPct: 16.0,
      profitMarginPct: 35.6,
      roePct: 36.1,
      peRatio: 34.5,
      dividendYieldPct: 0.7,
      freeCashFlow: 72_700_000_000,
    },
  },
  {
    ticker: "2222.SR",
    name: "Saudi Aramco",
    sector: "Energy",
    market: "Saudi",
    coreBusinessHalal: true,
    businessNote: "Oil, natural gas & petrochemicals",
    nonCompliantRevenuePct: 0.5,
    debtToMarketCapPct: 4.3,
    interestDepositsToMarketCapPct: 5.1,
    currency: "SAR",
    financials: {
      revenueGrowthPct: -2.4,
      profitMarginPct: 23.1,
      roePct: 26.8,
      peRatio: 15.8,
      dividendYieldPct: 6.6,
      freeCashFlow: 318_000_000_000,
    },
  },
  {
    ticker: "BA",
    name: "The Boeing Company",
    sector: "Aerospace",
    market: "US",
    coreBusinessHalal: true,
    businessNote: "Commercial airplanes & aerospace engineering",
    nonCompliantRevenuePct: 2.4,
    debtToMarketCapPct: 46.5, // Fails the < 30% debt-to-market-cap rule
    interestDepositsToMarketCapPct: 8.2,
    currency: "USD",
    financials: {
      revenueGrowthPct: -1.5,
      profitMarginPct: -11.2,
      roePct: -28.5,
      peRatio: 0.0,
      dividendYieldPct: 0.0,
      freeCashFlow: -12_400_000_000,
    },
  },
  {
    ticker: "JPM",
    name: "JPMorgan Chase & Co.",
    sector: "Conventional Banking",
    market: "US",
    coreBusinessHalal: false,
    businessNote: "Conventional interest-based banking & lending",
    nonCompliantRevenuePct: 68.0,
    debtToMarketCapPct: 54.0,
    interestDepositsToMarketCapPct: 41.0,
    currency: "USD",
    financials: {
      revenueGrowthPct: 6.5,
      profitMarginPct: 33.4,
      roePct: 17.1,
      peRatio: 12.8,
      dividendYieldPct: 2.1,
      freeCashFlow: 42_000_000_000,
    },
  },
  {
    ticker: "BUD",
    name: "Anheuser-Busch InBev",
    sector: "Alcohol & Beverages",
    market: "EU",
    coreBusinessHalal: false,
    businessNote: "Brewing & distribution of alcoholic beverages",
    nonCompliantRevenuePct: 89.0,
    debtToMarketCapPct: 62.0,
    interestDepositsToMarketCapPct: 6.4,
    currency: "USD",
    financials: {
      revenueGrowthPct: 2.8,
      profitMarginPct: 10.2,
      roePct: 7.4,
      peRatio: 18.6,
      dividendYieldPct: 1.5,
      freeCashFlow: 8_900_000_000,
    },
  },
];
