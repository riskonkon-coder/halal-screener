import { NextRequest, NextResponse } from "next/server";
import { fetchLiveStock, LiveScreenError } from "@/lib/liveScreen";
import {
  screenStock,
  SHARIAH_STANDARD_LIST,
  type ShariahStandard,
} from "@/lib/shariah";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Basic email validation pattern
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/alerts — subscribe an email to status-change alerts for a ticker + standard
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const rawEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawTicker = typeof body?.ticker === "string" ? body.ticker.trim().toUpperCase() : "";
    const rawStandard = typeof body?.standard === "string" ? body.standard.trim().toUpperCase() : "AAOIFI";

    // 1. Validate inputs
    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!rawTicker) {
      return NextResponse.json(
        { error: "Please provide a valid ticker symbol." },
        { status: 400 }
      );
    }

    const standard: ShariahStandard = SHARIAH_STANDARD_LIST.includes(
      rawStandard as ShariahStandard
    )
      ? (rawStandard as ShariahStandard)
      : "AAOIFI";

    // 2. Fetch fresh live stock data and evaluate under the selected Shariah standard
    const stock = await fetchLiveStock(rawTicker);
    const result = screenStock(stock, standard);
    const isHalal = result.status === "Halal";

    // 3. Upsert subscription into Supabase `public.halal_alerts`
    const supabase = getSupabaseAdmin();
    const { error: dbError } = await supabase.from("halal_alerts").upsert(
      {
        email: rawEmail,
        ticker: stock.ticker.toUpperCase(),
        standard,
        last_halal: isHalal,
        last_debt_pct: stock.debtToMarketCapPct,
        last_deposits_pct: stock.interestDepositsToMarketCapPct,
        last_checked_at: new Date().toISOString(),
      },
      {
        onConflict: "email,ticker,standard",
      }
    );

    if (dbError) {
      console.error("Supabase upsert error:", dbError);
      return NextResponse.json(
        { error: "Unable to save your alert right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      status: result.status,
      ticker: stock.ticker.toUpperCase(),
      standard,
    });
  } catch (error) {
    if (error instanceof LiveScreenError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unexpected error while subscribing to alerts.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
