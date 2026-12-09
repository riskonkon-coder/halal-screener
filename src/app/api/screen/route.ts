import { NextRequest, NextResponse } from "next/server";
import { fetchLiveStock, LiveScreenError } from "@/lib/liveScreen";
import { screenStock } from "@/lib/shariah";

// In Next.js App Router, exporting a GET function inside `app/api/.../route.ts`
// creates a server-side HTTP GET endpoint (here: GET /api/screen?ticker=SYMBOL).
export async function GET(request: NextRequest) {
  // 1. Read the ?ticker= query parameter from the request URL
  const ticker = request.nextUrl.searchParams.get("ticker")?.trim().toUpperCase() || "";

  if (!ticker) {
    return NextResponse.json(
      { error: "Please provide a ticker symbol (e.g., /api/screen?ticker=GOOGL)." },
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
