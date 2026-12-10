"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_OPTIONS, type Locale } from "@/lib/i18n";
import { useAppContext } from "@/context/AppContext";

// Localized top navigation labels across EN, TH, and AR
const NAV_LABELS: Record<
  Locale,
  {
    screener: string;
    stockDetail: string;
    zakat: string;
    portfolio: string;
    shariahGuide: string;
  }
> = {
  en: {
    screener: "Screener",
    stockDetail: "Stock Detail",
    zakat: "Zakat",
    portfolio: "Portfolio & Watchlist",
    shariahGuide: "Shariah Guide",
  },
  th: {
    screener: "คัดกรองหุ้น",
    stockDetail: "รายละเอียดหุ้น",
    zakat: "คำนวณซะกาต",
    portfolio: "พอร์ต & รายการโปรด",
    shariahGuide: "คู่มือชะรีอะฮ์",
  },
  ar: {
    screener: "فاحص الأسهم",
    stockDetail: "تفاصيل السهم",
    zakat: "الزكاة",
    portfolio: "المحفظة والمراقبة",
    shariahGuide: "الدليل الشرعي",
  },
};

export default function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, portfolioHoldings } = useAppContext();

  const labels = NAV_LABELS[locale];
  const isRtl = locale === "ar";
  // Only count owned portfolio holdings — keep Watchlist separate
  const portfolioCount = portfolioHoldings.length;

  const navItems = [
    { href: "/", label: labels.screener, match: (p: string) => p === "/" },
    {
      href: "/stock/AAPL",
      label: labels.stockDetail,
      match: (p: string) => p.startsWith("/stock/"),
    },
    {
      href: "/zakat",
      label: labels.zakat,
      match: (p: string) => p.startsWith("/zakat"),
    },
    {
      href: "/portfolio",
      label: labels.portfolio,
      match: (p: string) => p.startsWith("/portfolio"),
      badge: portfolioCount > 0 ? portfolioCount : undefined,
    },
    {
      href: "/shariah-guide",
      label: labels.shariahGuide,
      match: (p: string) => p.startsWith("/shariah-guide"),
    },
  ];

  return (
    <header
      dir={isRtl ? "rtl" : "ltr"}
      className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-bold tracking-tight text-white transition hover:text-emerald-300"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-sm text-emerald-400 ring-1 ring-emerald-500/30">
            ⚖️
          </span>
          <span>Mizan Invest</span>
        </Link>

        {/* Primary route links */}
        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full flex-wrap items-center gap-1 sm:order-2 sm:w-auto"
        >
          {navItems.map((item) => {
            const isActive = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Language switcher */}
        <div
          role="group"
          aria-label="Language"
          className="order-2 flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-1 sm:order-3"
        >
          {LOCALE_OPTIONS.map((opt) => {
            const isActive = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLocale(opt.code)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
