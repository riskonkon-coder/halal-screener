import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { Stock } from "@/data/stocks";
import { fetchLiveStock } from "@/lib/liveScreen";
import { sendStatusAlertEmail } from "@/lib/mailer";
import { screenStock, type ShariahStandard } from "@/lib/shariah";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Shape of a row in public.halal_alerts
interface HalalAlertRow {
  id: string;
  email: string;
  ticker: string;
  standard: ShariahStandard;
  last_halal: boolean;
  last_debt_pct: number | null;
  last_deposits_pct: number | null;
  unsubscribe_token: string;
}

// Constant-time comparison for Bearer token authentication
function isValidBearerToken(authHeader: string | null, secret: string): boolean {
  if (!authHeader) return false;
  const expected = Buffer.from(`Bearer ${secret}`, "utf8");
  const provided = Buffer.from(authHeader, "utf8");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

// GET /api/cron/check-alerts — weekly Vercel Cron job that checks all alert subscriptions
export async function GET(request: NextRequest) {
  // 1. Verify Bearer token matches CRON_SECRET using constant-time comparison
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || !isValidBearerToken(authHeader, cronSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();

    // 2. Load all active alert subscriptions
    const { data, error: fetchError } = await supabase
      .from("halal_alerts")
      .select(
        "id, email, ticker, standard, last_halal, last_debt_pct, last_deposits_pct, unsubscribe_token"
      );

    if (fetchError) {
      console.error("Cron check-alerts query error:", fetchError);
      return NextResponse.json(
        { error: "Failed to query alert subscriptions." },
        { status: 500 }
      );
    }

    const rows = (data ?? []) as HalalAlertRow[];
    if (rows.length === 0) {
      return NextResponse.json({ checked: 0, notified: 0, errors: 0 });
    }

    // 3. Deduplicate unique tickers to minimize Yahoo Finance calls
    const uniqueTickers = Array.from(
      new Set(rows.map((row) => row.ticker.trim().toUpperCase()))
    );

    const stockCache = new Map<string, Stock>();
    let errors = 0;

    for (const ticker of uniqueTickers) {
      try {
        const liveStock = await fetchLiveStock(ticker);
        stockCache.set(ticker, liveStock);
      } catch (err) {
        errors += 1;
        console.error(`Cron live screen failed for ${ticker}:`, err);
      }
    }

    // 4. Evaluate each subscription against its saved Shariah standard
    let checked = 0;
    let notified = 0;
    const nowIso = new Date().toISOString();

    for (const row of rows) {
      const normalizedTicker = row.ticker.trim().toUpperCase();
      const stock = stockCache.get(normalizedTicker);
      if (!stock) {
        continue;
      }

      checked += 1;
      const result = screenStock(stock, row.standard);
      const newIsHalal = result.status === "Halal";

      // Only send an email when the compliance status has flipped
      if (newIsHalal !== row.last_halal) {
        try {
          await sendStatusAlertEmail({
            to: row.email,
            ticker: normalizedTicker,
            stockName: stock.name,
            standard: row.standard,
            oldStatus: row.last_halal ? "Halal" : "Not Halal",
            newStatus: result.status,
            debtPct: stock.debtToMarketCapPct,
            depositsPct: stock.interestDepositsToMarketCapPct,
            unsubscribeToken: row.unsubscribe_token,
          });

          // Update stored baseline after email is sent
          const { error: updateError } = await supabase
            .from("halal_alerts")
            .update({
              last_halal: newIsHalal,
              last_debt_pct: stock.debtToMarketCapPct,
              last_deposits_pct: stock.interestDepositsToMarketCapPct,
              last_checked_at: nowIso,
            })
            .eq("id", row.id);

          if (updateError) {
            errors += 1;
            console.error(`Failed to update alert ${row.id}:`, updateError);
          } else {
            notified += 1;
          }
        } catch (emailErr) {
          errors += 1;
          console.error(`Failed to send alert email for ${row.id}:`, emailErr);
        }
      }
    }

    return NextResponse.json({ checked, notified, errors });
  } catch (error) {
    console.error("Cron check-alerts unexpected error:", error);
    return NextResponse.json(
      { error: "Cron check-alerts failed." },
      { status: 500 }
    );
  }
}
