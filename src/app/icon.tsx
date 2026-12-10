import { ImageResponse } from "next/og";

// Route segment metadata for the 32x32 browser tab favicon
export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

// Generates a crisp 32x32 emerald-and-slate Mizan balance scale favicon
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          background: "linear-gradient(135deg, #0f172a 0%, #064e3b 100%)",
          border: "1px solid rgba(52, 211, 153, 0.55)",
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Center pillar & base */}
          <path d="M12 4v15" />
          <path d="M8 19h8" />
          {/* Balance beam */}
          <path d="M5 7h14" />
          {/* Left and right scale pans */}
          <path d="M5 7l-2.5 5.5a3 3 0 0 0 5 0L5 7Z" />
          <path d="M19 7l-2.5 5.5a3 3 0 0 0 5 0L19 7Z" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
