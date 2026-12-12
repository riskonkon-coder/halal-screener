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
    bulkScreener: string;
    stockDetail: string;
    zakat: string;
    portfolio: string;
    shariahGuide: string;
    signIn: string;
    signOut: string;
    synced: string;
    syncing: string;
    syncError: string;
    syncRetryHint: string;
  }
> = {
  en: {
    screener: "Screener",
    bulkScreener: "Bulk Screener",
    stockDetail: "Stock Detail",
    zakat: "Zakat",
    portfolio: "Portfolio & Watchlist",
    shariahGuide: "Shariah Guide",
    signIn: "Sign In",
    signOut: "Sign Out",
    synced: "Synced to Cloud",
    syncing: "Syncing...",
    syncError: "Sync Error",
    syncRetryHint: "Click to retry sync",
  },
  th: {
    screener: "คัดกรองหุ้น",
    bulkScreener: "คัดกรองหลายหุ้น",
    stockDetail: "รายละเอียดหุ้น",
    zakat: "คำนวณซะกาต",
    portfolio: "พอร์ต & รายการโปรด",
    shariahGuide: "คู่มือชะรีอะฮ์",
    signIn: "เข้าสู่ระบบ",
    signOut: "ออกจากระบบ",
    synced: "ซิงค์คลาวด์แล้ว",
    syncing: "กำลังซิงค์...",
    syncError: "ซิงค์ไม่สำเร็จ",
    syncRetryHint: "คลิกเพื่อลองซิงค์อีกครั้ง",
  },
  ar: {
    screener: "فاحص الأسهم",
    bulkScreener: "الفحص الجماعي",
    stockDetail: "تفاصيل السهم",
    zakat: "الزكاة",
    portfolio: "المحفظة والمراقبة",
    shariahGuide: "الدليل الشرعي",
    signIn: "تسجيل الدخول",
    signOut: "تسجيل الخروج",
    synced: "متزامن سحابياً",
    syncing: "جارٍ المزامنة...",
    syncError: "خطأ في المزامنة",
    syncRetryHint: "انقر لإعادة المحاولة",
  },
};

export default function Navbar() {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    portfolioHoldings,
    user,
    authLoading,
    syncStatus,
    syncError,
    retrySync,
    openAuthModal,
    signOut,
  } = useAppContext();

  const labels = NAV_LABELS[locale];
  const isRtl = locale === "ar";
  // Only count owned portfolio holdings — keep Watchlist separate
  const portfolioCount = portfolioHoldings.length;

  const navItems = [
    { href: "/", label: labels.screener, match: (p: string) => p === "/" },
    {
      href: "/bulk-screener",
      label: labels.bulkScreener,
      match: (p: string) => p.startsWith("/bulk-screener"),
    },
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

        {/* Right controls: Optional Cloud Auth + Language switcher */}
        <div className="order-2 flex flex-wrap items-center gap-2 sm:order-3">
          {!authLoading &&
            (user ? (
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span
                  title={user.email ?? ""}
                  className="max-w-[130px] truncate text-xs font-medium text-slate-200"
                >
                  {user.email}
                </span>
                {syncStatus === "error" ? (
                  <button
                    type="button"
                    onClick={() => void retrySync()}
                    title={
                      syncError
                        ? `${syncError} — ${labels.syncRetryHint}`
                        : labels.syncRetryHint
                    }
                    className="hidden cursor-pointer items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300 transition hover:bg-rose-500/25 md:inline-flex"
                  >
                    ● {labels.syncError}
                  </button>
                ) : (
                  <span
                    className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold md:inline-flex ${
                      syncStatus === "syncing"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    ●{" "}
                    {syncStatus === "syncing" ? labels.syncing : labels.synced}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-md border border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  {labels.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                {labels.signIn}
              </button>
            ))}

          <div
            role="group"
            aria-label="Language"
            className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-1"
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
      </div>
    </header>
  );
}
