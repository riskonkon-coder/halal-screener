import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Renders a minimal dark-themed HTML confirmation page
function renderHtmlPage(title: string, message: string, status = 200): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} · Global Halal Stock Screener</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:24px;">
    <main style="max-width:440px;width:100%;background:#18181b;border:1px solid #27272a;border-radius:16px;padding:28px;text-align:center;">
      <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#10b981;">
        Global Halal Stock Screener
      </p>
      <h1 style="margin:0 0 12px 0;font-size:20px;color:#ffffff;">${title}</h1>
      <p style="margin:0 0 24px 0;font-size:14px;line-height:1.6;color:#a1a1aa;">${message}</p>
      <a href="/" style="display:inline-block;background:#10b981;color:#09090b;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">
        Back to Screener
      </a>
    </main>
  </body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

// GET /api/alerts/unsubscribe?token=... — removes a status alert subscription
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();

  if (!token) {
    return renderHtmlPage(
      "Invalid Unsubscribe Link",
      "The unsubscribe token is missing. Please use the link from your alert email.",
      400
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("halal_alerts")
      .delete()
      .eq("unsubscribe_token", token);

    if (error) {
      console.error("Supabase unsubscribe error:", error);
      return renderHtmlPage(
        "Something Went Wrong",
        "We could not process your unsubscribe request right now. Please try again later.",
        500
      );
    }

    return renderHtmlPage(
      "Alert Unsubscribed",
      "You have been unsubscribed and will no longer receive Shariah status-change emails for this alert."
    );
  } catch (error) {
    console.error("Unsubscribe route error:", error);
    return renderHtmlPage(
      "Service Unavailable",
      "Alert service configuration is currently unavailable. Please try again later.",
      500
    );
  }
}
