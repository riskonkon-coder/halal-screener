import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Strict UUID format used by Supabase unsubscribe_token values
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Helper: checks that a token is a valid UUID string
function isValidToken(token: string | null | undefined): token is string {
  return typeof token === "string" && UUID_REGEX.test(token);
}

// Renders a minimal dark-themed HTML page with optional custom body action
function renderHtmlPage(
  title: string,
  message: string,
  status = 200,
  actionHtml?: string
): NextResponse {
  const defaultAction = `<a href="/" style="display:inline-block;background:#10b981;color:#09090b;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">
        Back to Mizan Invest
      </a>`;

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} · Mizan Invest</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:24px;">
    <main style="max-width:440px;width:100%;background:#18181b;border:1px solid #27272a;border-radius:16px;padding:28px;text-align:center;">
      <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#10b981;">
        Mizan Invest
      </p>
      <h1 style="margin:0 0 12px 0;font-size:20px;color:#ffffff;">${title}</h1>
      <p style="margin:0 0 24px 0;font-size:14px;line-height:1.6;color:#a1a1aa;">${message}</p>
      ${actionHtml ?? defaultAction}
    </main>
  </body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

// GET /api/alerts/unsubscribe?token=... — shows a confirmation button so link scanners/prefetchers cannot accidentally unsubscribe users
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();

  if (!isValidToken(token)) {
    return renderHtmlPage(
      "Invalid Unsubscribe Link",
      "The unsubscribe link is missing or invalid. Please use the link from your alert email.",
      400
    );
  }

  // Token is strictly validated as a UUID, so it is safe to embed in the hidden form field
  const confirmFormHtml = `<form method="POST" action="/api/alerts/unsubscribe" style="margin:0;">
        <input type="hidden" name="token" value="${token}" />
        <button type="submit" style="cursor:pointer;border:none;background:#10b981;color:#09090b;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">
          Confirm Unsubscribe
        </button>
      </form>`;

  return renderHtmlPage(
    "Confirm Unsubscribe",
    "Click the button below to stop receiving Shariah status-change emails for this alert.",
    200,
    confirmFormHtml
  );
}

// POST /api/alerts/unsubscribe — performs the actual deletion after explicit user confirmation
export async function POST(request: NextRequest) {
  let token = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (!token) {
    const formData = await request.formData().catch(() => null);
    const formToken = formData?.get("token");
    if (typeof formToken === "string") {
      token = formToken.trim();
    }
  }

  if (!isValidToken(token)) {
    return renderHtmlPage(
      "Invalid Unsubscribe Link",
      "The unsubscribe token is missing or invalid. Please use the link from your alert email.",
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
