import { NextRequest, NextResponse } from "next/server";
import { fetchLiveStock, LiveScreenError, TICKER_REGEX } from "@/lib/liveScreen";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { screenStock } from "@/lib/shariah";

const SCREEN_RATE_LIMIT = 60; // max 60 screens per minute per IP
const SCREEN_WINDOW_MS = 60 * 1000;

// In Next.js App Router, exporting a GET function inside `app/api/.../route.ts`
// creates a server-side HTTP GET endpoint (here: GET /api/screen?ticker=SYMBOL).
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`screen:${ip}`, SCREEN_RATE_LIMIT, SCREEN_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  // 1. Read and validate the ?ticker= query parameter from the request URL
  const ticker = request.nextUrl.searchParams.get("ticker")?.trim().toUpperCase() || "";

  if (!ticker || !TICKER_REGEX.test(ticker)) {
    return NextResponse.json(
      { error: "Please provide a valid ticker symbol (e.g., /api/screen?ticker=GOOGL)." },
      { status: 400 }
    );
  }

  try {
    // 2. Fetch live Yahoo Finance data via our shared helper
    const stock = await fetchLiveStock(ticker);

    // 3. Run our Shariah screening engine and return both the stock and its result
    const result = screenStock(stock);
    return NextResponse.json({ stock, result });
  } catch (error) {
    if (error instanceof LiveScreenError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      {
        error: `Unable to fetch data for "${ticker}" from Yahoo Finance right now. Please try again shortly.`,
      },
      { status: 502 }
    );
  }
}
