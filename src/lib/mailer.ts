import type { ShariahStandard, ShariahStatus } from "@/lib/shariah";
import { SHARIAH_STANDARDS } from "@/lib/shariah";

export interface StatusAlertEmailParams {
  to: string;
  ticker: string;
  stockName: string;
  standard: ShariahStandard;
  oldStatus: ShariahStatus;
  newStatus: ShariahStatus;
  debtPct: number;
  depositsPct: number;
  unsubscribeToken: string;
  baseUrl?: string;
}

// Helper: escapes special HTML characters to prevent HTML injection in emails
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Helper: resolves the public site URL for links inside alert emails
function resolveBaseUrl(override?: string): string {
  if (override) return override.replace(/\/$/, "");
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return "http://localhost:3000";
}

// Sends a Shariah compliance status-change email via the Resend REST API (no SDK needed)
export async function sendStatusAlertEmail(
  params: StatusAlertEmailParams
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing RESEND_API_KEY environment variable. Unable to send status alert email."
    );
  }

  const from =
    process.env.ALERT_FROM_EMAIL ||
    "Mizan Invest <onboarding@resend.dev>";

  const baseUrl = resolveBaseUrl(params.baseUrl);
  const viewStockUrl = `${baseUrl}/?ticker=${encodeURIComponent(params.ticker)}`;
  const unsubscribeUrl = `${baseUrl}/api/alerts/unsubscribe?token=${encodeURIComponent(
    params.unsubscribeToken
  )}`;
  const standardLabel =
    SHARIAH_STANDARDS[params.standard]?.label || params.standard;

  // Escape dynamic values before interpolating them into email HTML
  const safeTicker = escapeHtml(params.ticker);
  const safeStockName = escapeHtml(params.stockName);
  const safeStandardLabel = escapeHtml(standardLabel);
  const safeOldStatus = escapeHtml(params.oldStatus);
  const safeNewStatus = escapeHtml(params.newStatus);

  const isNowHalal = params.newStatus === "Halal";
  const statusBadgeColor = isNowHalal ? "#10b981" : "#f43f5e";
  const subject = `[Mizan Invest] ${params.ticker} status changed to ${params.newStatus} (${params.standard})`;

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#09090b;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:540px;margin:0 auto;background-color:#18181b;border:1px solid #27272a;border-radius:16px;padding:24px;">
      <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#a1a1aa;">
        Mizan Invest · Status Change Alert
      </p>
      <h1 style="margin:0 0 16px 0;font-size:22px;color:#ffffff;">
        ${safeTicker} (${safeStockName})
      </h1>

      <div style="background-color:#09090b;border:1px solid #27272a;border-radius:12px;padding:16px;margin-bottom:16px;">
        <p style="margin:0 0 8px 0;font-size:13px;color:#a1a1aa;">
          Monitored Standard: <strong style="color:#ffffff;">${safeStandardLabel}</strong>
        </p>
        <p style="margin:0;font-size:15px;">
          Status changed from
          <strong style="color:#d4d4d8;">${safeOldStatus}</strong>
          &rarr;
          <span style="display:inline-block;padding:2px 10px;border-radius:999px;background-color:${statusBadgeColor};color:#ffffff;font-weight:600;font-size:13px;">
            ${safeNewStatus}
          </span>
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        <tr>
          <td style="padding:8px 0;color:#a1a1aa;border-bottom:1px solid #27272a;">Interest-Bearing Debt / Market Cap</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#ffffff;border-bottom:1px solid #27272a;">${params.debtPct.toFixed(2)}%</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#a1a1aa;">Interest-Bearing Deposits / Market Cap</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#ffffff;">${params.depositsPct.toFixed(2)}%</td>
        </tr>
      </table>

      <div style="margin-bottom:20px;">
        <a href="${viewStockUrl}" style="display:inline-block;background-color:#10b981;color:#09090b;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">
          View ${safeTicker} in Mizan Invest
        </a>
      </div>

      <p style="margin:0;font-size:12px;color:#71717a;line-height:1.5;">
        Informational screening only; always verify official financial statements.
        <br />
        No longer want alerts for ${safeTicker}?
        <a href="${unsubscribeUrl}" style="color:#a1a1aa;text-decoration:underline;">Unsubscribe in one click</a>.
      </p>
    </div>
  </body>
</html>
  `.trim();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Resend API error (${response.status}): ${errorBody || response.statusText}`
    );
  }
}
