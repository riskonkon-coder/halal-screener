import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// Instantiate the Yahoo Finance client once on the server
const yahooFinance = new YahooFinance();

// Precious metal & Thai gold bar constants
const TROY_OZ_GRAMS = 31.1034768;
const THAI_GOLD_BAR_GRAMS = 15.244;
const THAI_GOLD_PURITY = 0.965;

// Safe fallback values used if external requests fail or time out
const FALLBACK_PRICE_PER_BAHT_THB = 43000;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_COOLDOWN_MS = 60 * 1000; // minimum 60s between forced refreshes
const FETCH_TIMEOUT_MS = 6000; // 6 seconds
const GOLD_RATE_LIMIT = 30; // max 30 requests per minute per IP
const GOLD_WINDOW_MS = 60 * 1000;

interface GoldPricePayload {
  pricePerBahtThb: number;
  goldUsdPerOz: number | null;
  usdToThb: number | null;
  updatedAt: string;
  source: "live" | "cache" | "fallback";
}

// In-memory server cache to avoid hammering upstream quote APIs
let cachedData: {
  payload: GoldPricePayload;
  fetchedAt: number;
  expiresAt: number;
} | null = null;

// Helper: wraps a promise with a timeout so slow upstream APIs never stall the UI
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

// Helper: extracts a valid positive price from a Yahoo Finance quote response
function extractValidPrice(quote: unknown): number | null {
  if (!quote || typeof quote !== "object") return null;
  const price = (quote as { regularMarketPrice?: unknown }).regularMarketPrice;
  return typeof price === "number" && Number.isFinite(price) && price > 0
    ? price
    : null;
}

// Fetches live gold spot/futures (USD/oz) and USD/THB FX rate via Yahoo Finance
async function fetchLiveThaiGoldPrice(): Promise<GoldPricePayload> {
  const [goldQuote, fxQuote] = await withTimeout(
    Promise.all([
      yahooFinance.quote("GC=F"),
      yahooFinance.quote("THB=X"),
    ]),
    FETCH_TIMEOUT_MS
  );

  const goldUsdPerOz = extractValidPrice(goldQuote);
  const usdToThb = extractValidPrice(fxQuote);

  if (!goldUsdPerOz || !usdToThb) {
    throw new Error("Missing valid gold or FX quote");
  }

  // Convert USD per Troy oz -> THB per 1 Baht of 96.5% Thai gold bar (15.244g)
  const usdPerGram = goldUsdPerOz / TROY_OZ_GRAMS;
  const rawBahtPrice = usdPerGram * THAI_GOLD_BAR_GRAMS * THAI_GOLD_PURITY * usdToThb;
  const pricePerBahtThb = Math.round(rawBahtPrice);

  return {
    pricePerBahtThb,
    goldUsdPerOz: Number(goldUsdPerOz.toFixed(2)),
    usdToThb: Number(usdToThb.toFixed(4)),
    updatedAt: new Date().toISOString(),
    source: "live",
  };
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`gold-price:${ip}`, GOLD_RATE_LIMIT, GOLD_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const wantsRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const now = Date.now();

  // Enforce a cooldown on ?refresh=1 so callers cannot bypass cache on every request
  const canForceRefresh =
    wantsRefresh &&
    (!cachedData || now - cachedData.fetchedAt >= REFRESH_COOLDOWN_MS);

  // Return cached data if still fresh and not allowed to force-refresh
  if (!canForceRefresh && cachedData && now < cachedData.expiresAt) {
    return NextResponse.json(
      { ...cachedData.payload, source: "cache" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
        },
      }
    );
  }

  try {
    const livePayload = await fetchLiveThaiGoldPrice();
    cachedData = {
      payload: livePayload,
      fetchedAt: now,
      expiresAt: now + CACHE_TTL_MS,
    };

    return NextResponse.json(livePayload, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
      },
    });
  } catch {
    // If we have a stale cache, prefer it over the static fallback
    if (cachedData) {
      return NextResponse.json({
        ...cachedData.payload,
        source: "cache",
      });
    }

    // Safe fallback so the Zakat Calculator UI never crashes
    const fallbackPayload: GoldPricePayload = {
      pricePerBahtThb: FALLBACK_PRICE_PER_BAHT_THB,
      goldUsdPerOz: null,
      usdToThb: null,
      updatedAt: new Date().toISOString(),
      source: "fallback",
    };

    return NextResponse.json(fallbackPayload);
  }
}
