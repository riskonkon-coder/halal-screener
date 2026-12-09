import { NextRequest, NextResponse } from "next/server";
import type { Stock } from "@/data/stocks";
import { screenStock } from "@/lib/shariah";

// Keywords used to flag sectors/industries that are not Shariah-compliant
const NON_HALAL_KEYWORDS = [
  "bank",
  "financial",
  "alcohol",
  "brewer",
  "winer",
  "distill",
  "tobacco",
  "gambl",
  "casino",
  "adult",
  "pork",
  "weapon",
  "defense",
];

// Minimal TypeScript shapes for the Financial Modeling Prep (FMP) API responses
interface FmpProfile {
  symbol?: string;
  companyName?: string;
  sector?: string;
  industry?: string;
  country?: string;
  exchange?: string;
  marketCap?: number;
  mktCap?: number;
}

interface FmpBalanceSheet {
  totalDebt?: number;
  cashAndShortTermInvestments?: number;
}

// Helper: returns false if the company's sector or industry matches a non-halal keyword
function isCoreBusinessHalal(sector: string, industry: string): boolean {
  const combined = `${sector} ${industry}`.toLowerCase();
  return !NON_HALAL_KEYWORDS.some((keyword) => combined.includes(keyword));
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

  // 2. process.env reads secret environment variables from .env.local on the server.
  // Because this file runs only on the server, the API key is never exposed to the browser.
  const apiKey = process.env.FMP_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing FMP_API_KEY in .env.local. Add a free Financial Modeling Prep API key to screen live global tickers.",
      },
      { status: 400 }
    );
  }

  try {
    const encodedTicker = encodeURIComponent(ticker);
    const encodedKey = encodeURIComponent(apiKey);

    // 3. Fetch company profile and latest balance sheet in parallel
    const [profileRes, balanceRes] = await Promise.all([
      fetch(
        `https://financialmodelingprep.com/stable/profile?symbol=${encodedTicker}&apikey=${encodedKey}`,
        { cache: "no-store" }
      ),
      fetch(
        `https://financialmodelingprep.com/stable/balance-sheet-statement?symbol=${encodedTicker}&limit=1&apikey=${encodedKey}`,
        { cache: "no-store" }
      ),
    ]);

    if (!profileRes.ok) {
      return NextResponse.json(
        { error: `Failed to fetch company profile for "${ticker}" (HTTP ${profileRes.status}).` },
        { status: 502 }
      );
    }

    const profileData: FmpProfile[] = await profileRes.json();
    const profile = Array.isArray(profileData) ? profileData[0] : undefined;

    if (!profile) {
      return NextResponse.json(
        { error: `Ticker "${ticker}" was not found. Check the symbol and try again.` },
        { status: 404 }
      );
    }

    // Balance sheet is optional fallback (ratios default to 0 if unavailable)
    let balanceSheet: FmpBalanceSheet | undefined;
    if (balanceRes.ok) {
      const balanceData: FmpBalanceSheet[] = await balanceRes.json();
      balanceSheet = Array.isArray(balanceData) ? balanceData[0] : undefined;
    }

    // 4. Map FMP data into our Stock shape
    const sector = profile.sector || "Unknown";
    const industry = profile.industry || "";
    const marketCap = Number(profile.marketCap ?? profile.mktCap ?? 0);
    const coreBusinessHalal = isCoreBusinessHalal(sector, industry);

    const stock: Stock = {
      ticker: profile.symbol || ticker,
      name: profile.companyName || ticker,
      sector,
      market: profile.country || profile.exchange || "Global",
      coreBusinessHalal,
      businessNote: `${industry || sector}. Note: segment revenue requires manual 10-K verification.`,
      nonCompliantRevenuePct: 0,
      debtToMarketCapPct: toMarketCapPct(balanceSheet?.totalDebt, marketCap),
      interestDepositsToMarketCapPct: toMarketCapPct(
        balanceSheet?.cashAndShortTermInvestments,
        marketCap
      ),
    };

    // 5. Run our Shariah screening engine and return both the stock and its result
    const result = screenStock(stock);
    return NextResponse.json({ stock, result });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach Financial Modeling Prep right now. Please try again shortly." },
      { status: 502 }
    );
  }
}
