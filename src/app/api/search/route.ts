import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// Instantiate the Yahoo Finance client once on the server
const yahooFinance = new YahooFinance();
const SEARCH_RATE_LIMIT = 60; // max 60 requests per minute per IP
const SEARCH_WINDOW_MS = 60 * 1000;

export interface SearchSuggestion {
  symbol: string;
  name: string;
  exchange: string;
}

// GET /api/search?q=... — returns matching public equity suggestions for autocomplete
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`search:${ip}`, SEARCH_RATE_LIMIT, SEARCH_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly.", results: [] },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  // Trim and cap query length to prevent oversized upstream requests
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 40);

  // Skip very short queries to avoid noisy results and unnecessary API calls
  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const searchResult = await yahooFinance.search(query, {
      quotesCount: 6,
      newsCount: 0,
    });

    // Keep only equity listings and map to a clean, minimal shape for the dropdown
    const results: SearchSuggestion[] = (searchResult.quotes ?? [])
      .filter(
        (quote) =>
          "quoteType" in quote &&
          quote.quoteType === "EQUITY" &&
          "symbol" in quote &&
          typeof quote.symbol === "string"
      )
      .map((quote) => {
        const q = quote as {
          symbol: string;
          longname?: string;
          shortname?: string;
          exchDisp?: string;
          exchange?: string;
        };
        return {
          symbol: q.symbol,
          name: q.longname || q.shortname || q.symbol,
          exchange: q.exchDisp || q.exchange || "",
        };
      });

    return NextResponse.json({ results });
  } catch {
    // Return an empty list safely so autocomplete never breaks the UI
    return NextResponse.json({ results: [] });
  }
}
