"use client";

import type { Locale } from "@/lib/i18n";
import type { AllocationSlice, PortfolioCurrency } from "@/lib/portfolio";

interface PortfolioAllocationProps {
  locale: Locale;
  currency: PortfolioCurrency;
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
    thaiStock: string;
    globalStock: string;
    crypto: string;
    empty: string;
  }
> = {
  en: {
    title: "Asset Allocation",
    subtitle: "Portfolio weight breakdown by asset class and individual holding.",
    byClass: "By Asset Class",
    byHolding: "By Individual Holding",
    thaiStock: "Thai Stocks (SET)",
    globalStock: "Global Stocks",
    crypto: "Cryptocurrency",
    empty: "Add buy transactions to see your portfolio allocation.",
  },
  th: {
    title: "สัดส่วนการลงทุน (Asset Allocation)",
    subtitle: "แสดงสัดส่วนเปอร์เซ็นต์ (%) แยกตามประเภทสินทรัพย์และรายสินทรัพย์",
    byClass: "แยกตามประเภทสินทรัพย์",
    byHolding: "แยกตามรายสินทรัพย์",
    thaiStock: "หุ้นไทย (SET)",
    globalStock: "หุ้นต่างประเทศ",
    crypto: "คริปโตเคอร์เรนซี",
    empty: "เพิ่มรายการซื้อเพื่อดูสัดส่วนการลงทุนของคุณ",
  },
  ar: {
    title: "توزيع الأصول",
    subtitle: "نسبة توزيع المحفظة حسب فئة الأصل وكل أصل على حدة.",
    byClass: "حسب فئة الأصل",
    byHolding: "حسب كل أصل",
    thaiStock: "الأسهم التايلاندية (SET)",
    globalStock: "الأسهم العالمية",
    crypto: "العملات الرقمية",
    empty: "أضف معاملات شراء لعرض توزيع أصول المحفظة.",
  },
};

export default function PortfolioAllocation({
  locale,
  classAllocation,
  holdingAllocation,
  formatMoney,
}: PortfolioAllocationProps) {
  const c = COPY[locale];

  const getClassLabel = (id: string) => {
    if (id === "thai_stock") return c.thaiStock;
    if (id === "global_stock") return c.globalStock;
    return c.crypto;
  };

  if (classAllocation.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-5 text-center text-xs text-slate-400">
        {c.empty}
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
      <div>
        <h3 className="text-sm font-bold text-white">{c.title}</h3>
        <p className="mt-0.5 text-xs text-slate-400">{c.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Breakdown by Asset Class */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-300">{c.byClass}</p>

          {/* Stacked visual bar */}
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
            {classAllocation.map((slice) => (
              <div
                key={slice.id}
                style={{ width: `${Math.max(slice.pct, 1)}%` }}
                className={`${slice.colorClass} transition-all`}
                title={`${getClassLabel(slice.id)}: ${slice.pct.toFixed(1)}%`}
              />
            ))}
          </div>

          <div className="space-y-2">
            {classAllocation.map((slice) => (
              <div
                key={slice.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${slice.colorClass}`}
                  />
                  <span className="text-xs font-medium text-slate-200">
                    {getClassLabel(slice.id)}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400">
                    {formatMoney(slice.value)}
                  </span>
                  <span className="w-12 text-right font-bold text-white">
                    {slice.pct.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown by Individual Holding */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-300">{c.byHolding}</p>
          <div className="space-y-2.5">
            {holdingAllocation.map((slice) => (
              <div key={slice.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    {slice.label}
                  </span>
                  <span className="text-slate-400">
                    {formatMoney(slice.value)} ·{" "}
                    <strong className="text-white">
                      {slice.pct.toFixed(1)}%
                    </strong>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${Math.max(slice.pct, 1)}%` }}
                    className={`h-full rounded-full ${slice.colorClass} transition-all`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
