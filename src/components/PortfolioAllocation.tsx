"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { AllocationSlice, PortfolioCurrency } from "@/lib/portfolio";

interface PortfolioAllocationProps {
  locale: Locale;
  currency: PortfolioCurrency;
  totalValue: number;
  classAllocation: AllocationSlice[];
  holdingAllocation: AllocationSlice[];
  formatMoney: (value: number) => string;
}

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    byClass: string;
    byHolding: string;
    totalValue: string;
    thaiStock: string;
    globalStock: string;
    crypto: string;
    empty: string;
  }
> = {
  en: {
    title: "Asset Allocation",
    subtitle: "Interactive portfolio weight breakdown by asset class or individual holding.",
    byClass: "By Asset Class",
    byHolding: "By Individual Holding",
    totalValue: "Total Value",
    thaiStock: "Thai Stocks (SET)",
    globalStock: "Global Stocks",
    crypto: "Cryptocurrency",
    empty: "Add buy transactions to see your portfolio allocation.",
  },
  th: {
    title: "สัดส่วนการลงทุน (Asset Allocation)",
    subtitle: "แผนภูมิโดนัทแสดงสัดส่วนพอร์ตแยกตามประเภทสินทรัพย์หรือรายสินทรัพย์",
    byClass: "แยกตามประเภทสินทรัพย์",
    byHolding: "แยกตามรายสินทรัพย์",
    totalValue: "มูลค่ารวม",
    thaiStock: "หุ้นไทย (SET)",
    globalStock: "หุ้นต่างประเทศ",
    crypto: "คริปโตเคอร์เรนซี",
    empty: "เพิ่มรายการซื้อเพื่อดูสัดส่วนการลงทุนของคุณ",
  },
  ar: {
    title: "توزيع الأصول",
    subtitle: "مخطط دائري تفاعلي لنسبة توزيع المحفظة حسب فئة الأصل أو كل أصل على حدة.",
    byClass: "حسب فئة الأصل",
    byHolding: "حسب كل أصل",
    totalValue: "إجمالي القيمة",
    thaiStock: "الأسهم التايلاندية (SET)",
    globalStock: "الأسهم العالمية",
    crypto: "العملات الرقمية",
    empty: "أضف معاملات شراء لعرض توزيع أصول المحفظة.",
  },
};

export default function PortfolioAllocation({
  locale,
  totalValue,
  classAllocation,
  holdingAllocation,
  formatMoney,
}: PortfolioAllocationProps) {
  const c = COPY[locale];
  const [mode, setMode] = useState<"class" | "holding">("class");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const getSliceLabel = (slice: AllocationSlice) => {
    if (mode === "holding") return slice.label;
    if (slice.id === "thai_stock") return c.thaiStock;
    if (slice.id === "global_stock") return c.globalStock;
    return c.crypto;
  };

  if (classAllocation.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-5 text-center text-xs text-slate-400">
        {c.empty}
      </div>
    );
  }

  const slices = mode === "class" ? classAllocation : holdingAllocation;
  const activeSlice = slices.find((s) => s.id === hoveredId) ?? null;

  // SVG Donut geometry: radius 72 inside a 200x200 viewBox
  const radius = 72;
  const circumference = 2 * Math.PI * radius;

  // Precompute stroke-dasharray and stroke-dashoffset for each slice
  let cumulativePct = 0;
  const segments = slices.map((slice) => {
    const startPct = cumulativePct;
    cumulativePct += slice.pct;
    const dashLength = (slice.pct / 100) * circumference;
    const dashOffset = -(startPct / 100) * circumference;
    return {
      slice,
      dashLength,
      dashOffset,
    };
  });

  return (
    <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
      {/* Header + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white">{c.title}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{c.subtitle}</p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode("class");
              setHoveredId(null);
            }}
            className={`rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "class"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {c.byClass}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("holding");
              setHoveredId(null);
            }}
            className={`rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "holding"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {c.byHolding}
          </button>
        </div>
      </div>

      {/* Interactive Donut Chart + Legend */}
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[220px_1fr]">
        {/* Responsive SVG Donut */}
        <div className="relative mx-auto flex h-52 w-52 items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full -rotate-90 overflow-visible"
            role="img"
            aria-label={c.title}
          >
            {/* Background track ring */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#1e293b"
              strokeWidth="22"
            />
            {segments.map(({ slice, dashLength, dashOffset }) => {
              const isHovered = hoveredId === slice.id;
              const isDimmed = hoveredId !== null && !isHovered;
              return (
                <circle
                  key={slice.id}
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={slice.colorHex}
                  strokeWidth={isHovered ? 26 : 22}
                  strokeDasharray={`${Math.max(dashLength - 1.5, 0)} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  className="cursor-pointer transition-all duration-200"
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onMouseEnter={() => setHoveredId(slice.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
          </svg>

          {/* Center readout: shows hovered slice tooltip or Total Portfolio Value */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            {activeSlice ? (
              <>
                <span className="max-w-[120px] truncate text-[11px] font-semibold text-slate-300">
                  {getSliceLabel(activeSlice)}
                </span>
                <span
                  dir="ltr"
                  className="mt-0.5 font-mono text-sm font-bold text-white"
                >
                  {formatMoney(activeSlice.value)}
                </span>
                <span className="mt-0.5 rounded-full bg-slate-800/90 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                  {activeSlice.pct.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <span className="text-[11px] font-medium text-slate-400">
                  {c.totalValue}
                </span>
                <span
                  dir="ltr"
                  className="mt-0.5 font-mono text-sm font-bold text-white"
                >
                  {formatMoney(totalValue)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Interactive Legend List */}
        <div className="space-y-2">
          {slices.map((slice) => {
            const isHovered = hoveredId === slice.id;
            return (
              <div
                key={slice.id}
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                  isHovered
                    ? "border-emerald-500/50 bg-slate-900"
                    : "border-slate-800/80 bg-slate-900/60 hover:border-slate-700"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.colorHex }}
                  />
                  <span className="truncate text-xs font-semibold text-slate-200">
                    {getSliceLabel(slice)}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <span dir="ltr" className="font-mono text-slate-400">
                    {formatMoney(slice.value)}
                  </span>
                  <span
                    dir="ltr"
                    className="w-12 text-right font-mono font-bold text-white"
                  >
                    {slice.pct.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
