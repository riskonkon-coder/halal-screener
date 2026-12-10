import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// Instantiate Yahoo Finance client once on the server
const yahooFinance = new YahooFinance();

// Strict allowlist of supported cryptocurrencies and their Yahoo Finance tickers
export const SUPPORTED_CRYPTO_META: Record<
  string,
  { name: string; yahooTicker: string; fallbackUsd: number }
> = {
  BTC: { name: "Bitcoin", yahooTicker: "BTC-USD", fallbackUsd: 95000 },
  ETH: { name: "Ethereum", yahooTicker: "ETH-USD", fallbackUsd: 3200 },
  SOL: { name: "Solana", yahooTicker: "SOL-USD", fallbackUsd: 180 },
  BNB: { name: "BNB", yahooTicker: "BNB-USD", fallbackUsd: 620 },
  XRP: { name: "XRP", yahooTicker: "XRP-USD", fallbackUsd: 2.1 },
  ADA: { name: "Cardano", yahooTicker: "ADA-USD", fallbackUsd: 0.85 },
  DOGE: { name: "Dogecoin", yahooTicker: "DOGE-USD", fallbackUsd: 0.28 },
  USDT: { name: "Tether", yahooTicker: "USDT-USD", fallbackUsd: 1.0 },
};

const ALLOWED_SYMBOLS = Object.keys(SUPPORTED_CRYPTO_META);
const FALLBACK_USD_TO_THB = 34.5;

// Caching, timeout, and rate-limit settings
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const REFRESH_COOLDOWN_MS = 60 * 1000; // minimum 60s between forced refreshes
const FETCH_TIMEOUT_MS = 6000; // 6 seconds
const CRYPTO_RATE_LIMIT = 40; // max 40 requests per minute per IP
const CRYPTO_WINDOW_MS = 60 * 1000;

export interface CryptoPriceItem {
  symbol: string;
  name: string;
  priceUsd: number;
  priceThb: number;
  changePct24h: number | null;
}

export interface CryptoPricePayload {
  prices: Record<string, CryptoPriceItem>;
  usdToThb: number;
  updatedAt: string;
  source: "live" | "cache" | "fallback";
}

// In-memory server cache for all allowlisted crypto prices
let cachedData: {
  payload: CryptoPricePayload;
  fetchedAt: number;
  expiresAt: number;
} | null = null;

// Helper: rejects if upstream takes longer than ms
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Upstream timeout")), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// Helper: safely extracts a positive numeric price from a Yahoo quote object
function extractValidPrice(quote: unknown): number | null {
  if (!quote || typeof quote !== "object") return null;
  const price = (quote as { regularMarketPrice?: unknown }).regularMarketPrice;
  return typeof price === "number" && Number.isFinite(price) && price > 0
    ? price
    : null;
}

// Helper: safely extracts 24h percentage change from a Yahoo quote object
function extractChangePct(quote: unknown): number | null {
  if (!quote || typeof quote !== "object") return null;
  const pct = (quote as { regularMarketChangePercent?: unknown })
    .regularMarketChangePercent;
  return typeof pct === "number" && Number.isFinite(pct)
    ? Number(pct.toFixed(2))
    : null;
}

// Builds a safe fallback payload if upstream requests fail
function buildFallbackPayload(): CryptoPricePayload {
  const prices: Record<string, CryptoPriceItem> = {};
  for (const sym of ALLOWED_SYMBOLS) {
    const meta = SUPPORTED_CRYPTO_META[sym];
    prices[sym] = {
      symbol: sym,
      name: meta.name,
      priceUsd: meta.fallbackUsd,
      priceThb: Number((meta.fallbackUsd * FALLBACK_USD_TO_THB).toFixed(2)),
      changePct24h: null,
    };
  }
  return {
    prices,
    usdToThb: FALLBACK_USD_TO_THB,
    updatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

// Fetches live prices for all allowlisted cryptocurrencies + USD/THB FX rate
async function fetchLiveCryptoPrices(): Promise<CryptoPricePayload> {
  const yahooTickers = ALLOWED_SYMBOLS.map(
    (s) => SUPPORTED_CRYPTO_META[s].yahooTicker
  );

  // Fetch all crypto quotes and USD/THB FX rate in parallel with a timeout
  const results = await withTimeout(
    Promise.allSettled([
      yahooFinance.quote("THB=X"),
      ...yahooTickers.map((t) => yahooFinance.quote(t)),
    ]),
    FETCH_TIMEOUT_MS
  );

  const fxResult = results[0];
  const liveFx =
    fxResult.status === "fulfilled" ? extractValidPrice(fxResult.value) : null;
  const usdToThb = liveFx ?? FALLBACK_USD_TO_THB;

  const prices: Record<string, CryptoPriceItem> = {};
  let liveCount = 0;

  ALLOWED_SYMBOLS.forEach((sym, index) => {
    const meta = SUPPORTED_CRYPTO_META[sym];
    const res = results[index + 1];
    const quote = res.status === "fulfilled" ? res.value : null;
    const priceUsd = extractValidPrice(quote);

    if (priceUsd !== null) {
      liveCount += 1;
      prices[sym] = {
        symbol: sym,
        name: meta.name,
        priceUsd: Number(priceUsd.toFixed(priceUsd >= 10 ? 2 : 4)),
        priceThb: Number((priceUsd * usdToThb).toFixed(2)),
        changePct24h: extractChangePct(quote),
      };
    } else {
      prices[sym] = {
        symbol: sym,
        name: meta.name,
        priceUsd: meta.fallbackUsd,
        priceThb: Number((meta.fallbackUsd * usdToThb).toFixed(2)),
        changePct24h: null,
      };
    }
  });

  if (liveCount === 0) {
    throw new Error("No live crypto quotes returned");
  }

  return {
    prices,
    usdToThb: Number(usdToThb.toFixed(4)),
    updatedAt: new Date().toISOString(),
    source: "live",
  };
}

// Filters a full payload down to only the requested allowlisted symbols
function filterPayloadBySymbols(
  payload: CryptoPricePayload,
  symbols: string[]
): CryptoPricePayload {
  const filtered: Record<string, CryptoPriceItem> = {};
  for (const sym of symbols) {
    if (payload.prices[sym]) {
      filtered[sym] = payload.prices[sym];
    }
  }
  return { ...payload, prices: filtered };
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(
    `crypto-price:${ip}`,
    CRYPTO_RATE_LIMIT,
    CRYPTO_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  // Validate optional ?symbols=BTC,ETH query parameter against strict allowlist
  const rawSymbols = request.nextUrl.searchParams.get("symbols");
  let requestedSymbols = ALLOWED_SYMBOLS;

  if (rawSymbols !== null && rawSymbols.trim() !== "") {
    const parsed = rawSymbols
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    if (parsed.length === 0 || parsed.length > ALLOWED_SYMBOLS.length) {
      return NextResponse.json(
        { error: "Invalid symbols parameter." },
        { status: 400 }
      );
    }

    const invalid = parsed.filter((s) => !SUPPORTED_CRYPTO_META[s]);
    if (invalid.length > 0) {
      return NextResponse.json(
        {
          error: `Unsupported crypto symbol(s): ${invalid.join(", ")}`,
          allowedSymbols: ALLOWED_SYMBOLS,
        },
        { status: 400 }
      );
    }

    requestedSymbols = Array.from(new Set(parsed));
  }

  const wantsRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const now = Date.now();

  // Enforce cooldown on ?refresh=1 so callers cannot bypass cache every request
  const canForceRefresh =
    wantsRefresh &&
    (!cachedData || now - cachedData.fetchedAt >= REFRESH_COOLDOWN_MS);

  if (!canForceRefresh && cachedData && now < cachedData.expiresAt) {
    return NextResponse.json(
      filterPayloadBySymbols(
        { ...cachedData.payload, source: "cache" },
        requestedSymbols
      ),
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=120",
        },
      }
    );
  }

  try {
    const livePayload = await fetchLiveCryptoPrices();
    cachedData = {
      payload: livePayload,
      fetchedAt: now,
      expiresAt: now + CACHE_TTL_MS,
    };

    return NextResponse.json(
      filterPayloadBySymbols(livePayload, requestedSymbols),
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=120",
        },
      }
    );
  } catch {
    // Prefer stale cache over static fallback if available
    if (cachedData) {
      return NextResponse.json(
        filterPayloadBySymbols(
          { ...cachedData.payload, source: "cache" },
          requestedSymbols
        )
      );
    }

    return NextResponse.json(
      filterPayloadBySymbols(buildFallbackPayload(), requestedSymbols)
    );
  }
}
