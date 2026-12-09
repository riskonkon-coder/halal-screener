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
  roePct?: number; // Return on Equity %
  profitMarginPct?: number; // Net Profit Margin %
  revenueGrowthPct?: number;
  dividendYieldPct?: number;
  freeCashFlow?: number;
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
  },
  {
    ticker: "ASML",
    name: "ASML Holding N.V.",
    sector: "Semiconductors",
    market: "EU",
    coreBusinessHalal: true,
    businessNote: "Lithography systems for chip manufacturing",
    nonCompliantRevenuePct: 0.1,
    debtToMarketCapPct: 1.5,
    interestDepositsToMarketCapPct: 2.1,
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
  },
];
