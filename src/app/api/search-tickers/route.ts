import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { findThaiStockAliases, hasThaiCharacters } from "@/lib/thaiAliases";

// Instantiate the Yahoo Finance client once on the server
const yahooFinance = new YahooFinance();
const SEARCH_RATE_LIMIT = 60; // max 60 requests per minute per IP
const SEARCH_WINDOW_MS = 60 * 1000;

export interface TickerSearchItem {
  symbol: string;
  shortname: string;
  longname: string;
  exchange: string;
  exchDisp: string;
}

// Lightweight 5-minute bounded in-memory cache to reduce Yahoo Finance rate-limit pressure
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const searchCache = new Map<
  string,
  { expiresAt: number; results: TickerSearchItem[] }
>();

// Helper: inserts into searchCache while bounding total memory usage
function setCachedSearch(key: string, results: TickerSearchItem[]): void {
  if (searchCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    results,
  });
}

// Normalizes raw Yahoo Finance exchange codes/names into clean country/exchange badges
function normalizeExchangeLabel(
  symbol: string,
  exchange: string,
  exchDisp: string
): string {
  const upperSymbol = symbol.toUpperCase();
  const upperExch = exchange.toUpperCase();
  const lowerDisp = exchDisp.toLowerCase();

  if (
    upperExch === "SET" ||
    lowerDisp.includes("bangkok") ||
    upperSymbol.endsWith(".BK")
  ) {
    return "TH";
  }
  if (
    upperExch === "HKG" ||
    lowerDisp.includes("hong kong") ||
    upperSymbol.endsWith(".HK")
  ) {
    return "HK";
  }
  if (
    upperExch === "VNM" ||
    lowerDisp.includes("vietnam") ||
    lowerDisp.includes("ho chi minh") ||
    lowerDisp.includes("hanoi") ||
    upperSymbol.endsWith(".VN")
  ) {
    return "VN";
  }
  if (
    ["NMS", "NGM", "NCM", "NYQ", "ASE", "PCX", "BTS"].includes(upperExch) ||
    lowerDisp.includes("nasdaq") ||
    lowerDisp.includes("nyse")
  ) {
    return "US";
  }

  return exchDisp || exchange || "";
}

// GET /api/search-tickers?q=<query> — live equity & ETF autocomplete via Yahoo Finance
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(
    `search-tickers:${ip}`,
    SEARCH_RATE_LIMIT,
    SEARCH_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly.", results: [] },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.trim().slice(0, 40);

  // Require at least 2 characters to avoid noisy results and wasted API calls
  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  // Return cached results if still fresh
  const cacheKey = query.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ results: cached.results });
  }

  // Match local Thai SET aliases first (supports Thai script like "ปตท", "เอไอเอส", etc.)
  const thaiMatches: TickerSearchItem[] = findThaiStockAliases(query)
    .slice(0, 6)
    .map((item) => ({
      symbol: item.symbol,
      shortname: item.nameTh,
      longname: `${item.nameTh} — ${item.nameEn}`,
      exchange: "SET",
      exchDisp: "TH",
    }));

  // If the user typed Thai script, return local Thai alias matches immediately
  if (hasThaiCharacters(query)) {
    setCachedSearch(cacheKey, thaiMatches);
    return NextResponse.json({ results: thaiMatches });
  }

  try {
    const searchResult = await yahooFinance.search(query, {
      quotesCount: 8,
      newsCount: 0,
    });

    // Keep only equities and ETFs, mapped to a clean, predictable shape
    const yahooResults: TickerSearchItem[] = (searchResult.quotes ?? [])
      .filter(
        (quote) =>
          "quoteType" in quote &&
          (quote.quoteType === "EQUITY" || quote.quoteType === "ETF") &&
          "symbol" in quote &&
          typeof quote.symbol === "string"
      )
      .map((quote) => {
        const q = quote as {
          symbol: string;
          shortname?: string;
          longname?: string;
          exchange?: string;
          exchDisp?: string;
        };
        const exchange = q.exchange ?? "";
        const rawExchDisp = q.exchDisp ?? "";
        return {
          symbol: q.symbol,
          shortname: q.shortname ?? q.longname ?? q.symbol,
          longname: q.longname ?? q.shortname ?? q.symbol,
          exchange,
          exchDisp: normalizeExchangeLabel(q.symbol, exchange, rawExchDisp),
        };
      });

    // Prepend matching Thai aliases ahead of Yahoo results (deduplicated by symbol)
    const seenSymbols = new Set(thaiMatches.map((m) => m.symbol.toUpperCase()));
    const results: TickerSearchItem[] = [
      ...thaiMatches,
      ...yahooResults.filter(
        (item) => !seenSymbols.has(item.symbol.toUpperCase())
      ),
    ].slice(0, 8);

    // Store in the 5-minute bounded in-memory cache
    setCachedSearch(cacheKey, results);

    return NextResponse.json({ results });
  } catch {
    // Fall back to any local Thai alias matches if Yahoo Finance is unreachable
    return NextResponse.json({ results: thaiMatches });
  }
}
