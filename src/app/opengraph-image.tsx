import { ImageResponse } from "next/og";

// Route segment metadata for Next.js Open Graph image generation
export const alt =
  "Mizan Invest — Halal Stock Screening (AAOIFI • DJIM • Strict) & Zakat Calculator";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Generates a 1200x630 dark-slate & emerald social preview card for Facebook, X, and LINE
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.22), transparent 48%), linear-gradient(135deg, #020617 0%, #0f172a 55%, #064e3b 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top pill badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.45)",
              color: "#6ee7b7",
              fontSize: "22px",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "999px",
                background: "#34d399",
              }}
            />
            Shariah-Compliant Equity Screening
          </div>
        </div>

        {/* Main brand lockup: Mizan balance scale mark + headline & subtitle */}
        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <div
              style={{
                width: "84px",
                height: "84px",
                borderRadius: "22px",
                background: "rgba(6, 78, 59, 0.65)",
                border: "2px solid rgba(52, 211, 153, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="52"
                height="52"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4v15" />
                <path d="M8 19h8" />
                <path d="M5 7h14" />
                <path d="M5 7l-2.5 5.5a3 3 0 0 0 5 0L5 7Z" />
                <path d="M19 7l-2.5 5.5a3 3 0 0 0 5 0L19 7Z" />
              </svg>
            </div>
            <div
              style={{
                fontSize: "76px",
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                color: "#ffffff",
              }}
            >
              Mizan Invest
            </div>
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 500,
              lineHeight: 1.35,
              color: "#cbd5e1",
            }}
          >
            Halal Stock Screening (AAOIFI • DJIM • Strict) &amp; Zakat Calculator
          </div>
        </div>

        {/* Bottom feature badges */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          {[
            "US • Global • Thai SET (.BK)",
            "Tathir Purification",
            "EN • TH • AR",
          ].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "12px 22px",
                borderRadius: "14px",
                background: "rgba(15, 23, 42, 0.78)",
                border: "1px solid rgba(148, 163, 184, 0.28)",
                color: "#e2e8f0",
                fontSize: "22px",
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
