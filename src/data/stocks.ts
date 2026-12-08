// TypeScript interface: defines the exact shape every stock object must follow
export interface Stock {
  ticker: string;
  name: string;
  sector: string;
  market: string; // e.g., "US", "EU", "Saudi"
  status: "Halal" | "Not Halal"; // Union type: only these two exact strings are allowed
}

// Sample global stocks for Stage 2 (6 Halal, 2 Not Halal)
export const SAMPLE_STOCKS: Stock[] = [
  {
    ticker: "AAPL",
    name: "Apple Inc.",
    sector: "Technology",
    market: "US",
    status: "Halal",
  },
  {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors",
    market: "US",
    status: "Halal",
  },
  {
    ticker: "TSLA",
    name: "Tesla, Inc.",
    sector: "Automotive & Energy",
    market: "US",
    status: "Halal",
  },
  {
    ticker: "ASML",
    name: "ASML Holding N.V.",
    sector: "Semiconductors",
    market: "EU",
    status: "Halal",
  },
  {
    ticker: "MSFT",
    name: "Microsoft Corporation",
    sector: "Technology",
    market: "US",
    status: "Halal",
  },
  {
    ticker: "2222.SR",
    name: "Saudi Aramco",
    sector: "Energy",
    market: "Saudi",
    status: "Halal",
  },
  {
    ticker: "JPM",
    name: "JPMorgan Chase & Co.",
    sector: "Conventional Banking",
    market: "US",
    status: "Not Halal",
  },
  {
    ticker: "BUD",
    name: "Anheuser-Busch InBev",
    sector: "Alcohol & Beverages",
    market: "EU",
    status: "Not Halal",
  },
];
