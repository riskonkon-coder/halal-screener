"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import {
  computePortfolioSummary,
  parseImportedTransactions,
  type AssetClass,
  type LivePriceEntry,
  type PortfolioCurrency,
  type PortfolioTransaction,
} from "@/lib/portfolio";
import PortfolioAllocation from "./PortfolioAllocation";
import TransactionModal from "./TransactionModal";

interface PortfolioTrackerProps {
  locale: Locale;
  transactions: PortfolioTransaction[];
  onAddTransaction: (tx: Omit<PortfolioTransaction, "id">) => void;
  onUpdateTransaction: (
    id: string,
    updates: Omit<PortfolioTransaction, "id">
  ) => void;
  onDeleteTransaction: (id: string) => void;
  onImportTransactions: (txs: PortfolioTransaction[]) => void;
}

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    addTx: string;
    refreshPrices: string;
    refreshing: string;
    exportJson: string;
    importJson: string;
    importSuccess: string;
    importError: string;
    fxLabel: string;
    totalValue: string;
    totalCost: string;
    unrealizedPnl: string;
    realizedPnl: string;
    holdingsTitle: string;
    historyTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    colAsset: string;
    colQty: string;
    colAvgBuy: string;
    colCurrentPrice: string;
    colValue: string;
    colUnrealized: string;
    colRealized: string;
    colDuration: string;
    colDate: string;
    colSide: string;
    colPrice: string;
    colFee: string;
    colNotes: string;
    colActions: string;
    buy: string;
    sell: string;
    edit: string;
    delete: string;
    days: string;
    liveTag: string;
    costTag: string;
    thaiStock: string;
    globalStock: string;
    crypto: string;
  }
> = {
  en: {
    title: "Multi-Asset Investment & P&L Tracker",
    subtitle:
      "Track Thai SET stocks, Global stocks, and Cryptocurrencies with live prices, P&L, and local JSON backup.",
    addTx: "+ Record Transaction",
    refreshPrices: "Refresh Prices",
    refreshing: "Updating...",
    exportJson: "Export JSON",
    importJson: "Import JSON",
    importSuccess: "Transactions imported successfully.",
    importError: "Invalid JSON backup file.",
    fxLabel: "FX",
    totalValue: "Total Portfolio Value",
    totalCost: "Total Cost Basis",
    unrealizedPnl: "Unrealized P&L",
    realizedPnl: "Realized P&L",
    holdingsTitle: "Current Holdings & P&L",
    historyTitle: "Transaction History",
    emptyTitle: "No transactions recorded yet",
    emptyDesc:
      "Record your first Buy transaction for a Thai stock, Global stock, or Crypto to start tracking P&L and allocation.",
    colAsset: "Asset",
    colQty: "Qty",
    colAvgBuy: "Avg Buy",
    colCurrentPrice: "Current Price",
    colValue: "Value",
    colUnrealized: "Unrealized P&L",
    colRealized: "Realized P&L",
    colDuration: "Bought / Held",
    colDate: "Date",
    colSide: "Side",
    colPrice: "Price",
    colFee: "Fee",
    colNotes: "Notes",
    colActions: "Actions",
    buy: "Buy",
    sell: "Sell",
    edit: "Edit",
    delete: "Delete",
    days: "d",
    liveTag: "Live",
    costTag: "Last Tx",
    thaiStock: "SET",
    globalStock: "Global",
    crypto: "Crypto",
  },
  th: {
    title: "ติดตามพอร์ตการลงทุนและกำไร/ขาดทุน (หุ้น & คริปโต)",
    subtitle:
      "ติดตามหุ้นไทย (SET) หุ้นต่างประเทศ และคริปโต พร้อมราคาตลาดล่าสุด กำไร/ขาดทุน และสำรองข้อมูล JSON",
    addTx: "+ บันทึกซื้อ/ขาย",
    refreshPrices: "อัปเดตราคา",
    refreshing: "กำลังอัปเดต...",
    exportJson: "ส่งออก JSON",
    importJson: "นำเข้า JSON",
    importSuccess: "นำเข้าข้อมูลรายการสำเร็จแล้ว",
    importError: "ไฟล์สำรอง JSON ไม่ถูกต้อง",
    fxLabel: "อัตราแลกเปลี่ยน",
    totalValue: "มูลค่าพอร์ตรวม",
    totalCost: "ต้นทุนรวม (Cost Basis)",
    unrealizedPnl: "กำไร/ขาดทุนยังไม่รับรู้",
    realizedPnl: "กำไร/ขาดทุนที่รับรู้แล้ว",
    holdingsTitle: "สินทรัพย์ที่ถือครองและกำไร/ขาดทุน",
    historyTitle: "ประวัติการซื้อ/ขาย",
    emptyTitle: "ยังไม่มีรายการซื้อ/ขายที่บันทึกไว้",
    emptyDesc:
      "กดปุ่มบันทึกซื้อ/ขาย เพื่อเริ่มติดตามต้นทุน กำไร/ขาดทุน และสัดส่วนพอร์ตของคุณ",
    colAsset: "สินทรัพย์",
    colQty: "จำนวน",
    colAvgBuy: "ทุนเฉลี่ย",
    colCurrentPrice: "ราคาปัจจุบัน",
    colValue: "มูลค่า",
    colUnrealized: "กำไรยังไม่รับรู้",
    colRealized: "กำไรรับรู้แล้ว",
    colDuration: "วันที่ซื้อ / ถือครอง",
    colDate: "วันที่",
    colSide: "ประเภท",
    colPrice: "ราคา",
    colFee: "ค่าธรรมเนียม",
    colNotes: "หมายเหตุ",
    colActions: "จัดการ",
    buy: "ซื้อ",
    sell: "ขาย",
    edit: "แก้ไข",
    delete: "ลบ",
    days: "วัน",
    liveTag: "ราคาสด",
    costTag: "ราคาล่าสุด",
    thaiStock: "หุ้นไทย",
    globalStock: "หุ้นนอก",
    crypto: "คริปโต",
  },
  ar: {
    title: "متتبع الاستثمار والأرباح والخسائر (أسهم وعملات رقمية)",
    subtitle:
      "تتبع الأسهم التايلاندية والعالمية والعملات الرقمية بأسعار مباشرة مع نسخ احتياطي بصيغة JSON.",
    addTx: "+ تسجيل معاملة",
    refreshPrices: "تحديث الأسعار",
    refreshing: "جارٍ التحديث...",
    exportJson: "تصدير JSON",
    importJson: "استيراد JSON",
    importSuccess: "تم استيراد المعاملات بنجاح.",
    importError: "ملف JSON غير صالح.",
    fxLabel: "سعر الصرف",
    totalValue: "إجمالي قيمة المحفظة",
    totalCost: "إجمالي التكلفة",
    unrealizedPnl: "الربح/الخسارة غير المحققة",
    realizedPnl: "الربح/الخسارة المحققة",
    holdingsTitle: "الأصول الحالية والأرباح والخسائر",
    historyTitle: "سجل المعاملات",
    emptyTitle: "لا توجد معاملات مسجلة بعد",
    emptyDesc:
      "سجل أول معاملة شراء لأسهم أو عملات رقمية لبدء تتبع الأرباح وتوزيع الأصول.",
    colAsset: "الأصل",
    colQty: "الكمية",
    colAvgBuy: "متوسط الشراء",
    colCurrentPrice: "السعر الحالي",
    colValue: "القيمة",
    colUnrealized: "غير محقق",
    colRealized: "محقق",
    colDuration: "تاريخ الشراء / المدة",
    colDate: "التاريخ",
    colSide: "النوع",
    colPrice: "السعر",
    colFee: "الرسوم",
    colNotes: "ملاحظات",
    colActions: "إجراءات",
    buy: "شراء",
    sell: "بيع",
    edit: "تعديل",
    delete: "حذف",
    days: "يوم",
    liveTag: "مباشر",
    costTag: "آخر سعر",
    thaiStock: "SET",
    globalStock: "عالمي",
    crypto: "كريبتو",
  },
};

export default function PortfolioTracker({
  locale,
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onImportTransactions,
}: PortfolioTrackerProps) {
  const c = COPY[locale];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayCurrency, setDisplayCurrency] =
    useState<PortfolioCurrency>("THB");
  const [usdToThb, setUsdToThb] = useState<number>(34.5);
  const [livePrices, setLivePrices] = useState<Record<string, LivePriceEntry>>(
    {}
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState<PortfolioTransaction | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Unique stock symbols present in user's transactions
  const stockSymbols = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      if (tx.assetType === "stock") set.add(tx.symbol.trim().toUpperCase());
    }
    return Array.from(set);
  }, [transactions]);

  // Fetch live crypto prices (+ USD/THB FX rate) and live stock quotes
  const fetchAllLivePrices = useCallback(
    async (forceRefresh = false) => {
      setIsRefreshing(true);
      try {
        const nextPrices: Record<string, LivePriceEntry> = {};

        // 1. Fetch crypto prices + FX from our cached server route
        const cryptoUrl = forceRefresh
          ? "/api/crypto-price?refresh=1"
          : "/api/crypto-price";
        const cryptoRes = await fetch(cryptoUrl);
        if (cryptoRes.ok) {
          const data = await cryptoRes.json();
          if (typeof data.usdToThb === "number" && data.usdToThb > 0) {
            setUsdToThb(data.usdToThb);
          }
          if (data.prices && typeof data.prices === "object") {
            for (const [sym, item] of Object.entries(data.prices)) {
              const typed = item as { priceUsd?: number; priceThb?: number };
              nextPrices[`crypto:${sym}`] = {
                priceUsd: typed.priceUsd,
                priceThb: typed.priceThb,
              };
            }
          }
        }

        // 2. Fetch live stock prices for each stock in transactions (in parallel)
        if (stockSymbols.length > 0) {
          const stockResults = await Promise.allSettled(
            stockSymbols.map(async (sym) => {
              const res = await fetch(
                `/api/screen?ticker=${encodeURIComponent(sym)}`
              );
              if (!res.ok) return null;
              const data = await res.json();
              const stock = data?.stock;
              if (
                stock &&
                typeof stock.price === "number" &&
                stock.price > 0
              ) {
                return {
                  sym,
                  price: stock.price as number,
                  currency: String(stock.currency || "USD").toUpperCase(),
                };
              }
              return null;
            })
          );

          for (const res of stockResults) {
            if (res.status === "fulfilled" && res.value) {
              const { sym, price, currency } = res.value;
              nextPrices[`stock:${sym}`] =
                currency === "THB" ? { priceThb: price } : { priceUsd: price };
            }
          }
        }

        setLivePrices((prev) => ({ ...prev, ...nextPrices }));
      } catch {
        // Silently keep existing/fallback prices if offline
      } finally {
        setIsRefreshing(false);
      }
    },
    [stockSymbols]
  );

  // Auto-fetch live prices on mount and when new stock symbols are added
  useEffect(() => {
    void fetchAllLivePrices(false);
  }, [fetchAllLivePrices]);

  // Compute holdings, P&L, and allocation
  const summary = useMemo(
    () =>
      computePortfolioSummary(
        transactions,
        livePrices,
        displayCurrency,
        usdToThb
      ),
    [transactions, livePrices, displayCurrency, usdToThb]
  );

  // Format currency values cleanly for THB or USD
  const formatMoney = useCallback(
    (value: number) => {
      const symbol = displayCurrency === "THB" ? "฿" : "$";
      const abs = Math.abs(value);
      const formatted = abs.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: abs < 1 && abs > 0 ? 4 : 2,
      });
      return value < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
    },
    [displayCurrency]
  );

  const formatSignedMoney = (value: number) => {
    const base = formatMoney(value);
    return value > 0 ? `+${base}` : base;
  };

  // Export transactions as a downloadable JSON backup
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `halal-screener-portfolio-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import transactions from a JSON backup file
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = parseImportedTransactions(parsed);
      if (!valid) {
        setStatusMsg({ type: "err", text: c.importError });
      } else {
        onImportTransactions(valid);
        setStatusMsg({ type: "ok", text: c.importSuccess });
      }
    } catch {
      setStatusMsg({ type: "err", text: c.importError });
    } finally {
      e.target.value = "";
    }
  };

  const getClassBadge = (assetClass: AssetClass) => {
    if (assetClass === "thai_stock") {
      return {
        label: c.thaiStock,
        cls: "bg-emerald-500/15 text-emerald-300",
      };
    }
    if (assetClass === "global_stock") {
      return {
        label: c.globalStock,
        cls: "bg-sky-500/15 text-sky-300",
      };
    }
    return {
      label: c.crypto,
      cls: "bg-amber-400/15 text-amber-300",
    };
  };

  const sortedHistory = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)),
    [transactions]
  );

  return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">{c.title}</h1>
          <p className="mt-1 text-xs text-slate-400">{c.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Display Currency Toggle (THB / USD) */}
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setDisplayCurrency("THB")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                displayCurrency === "THB"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              THB (฿)
            </button>
            <button
              type="button"
              onClick={() => setDisplayCurrency("USD")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                displayCurrency === "USD"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              USD ($)
            </button>
          </div>

          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => void fetchAllLivePrices(true)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-50"
          >
            {isRefreshing ? c.refreshing : c.refreshPrices}
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={transactions.length === 0}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-40"
          >
            {c.exportJson}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            {c.importJson}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setShowModal(true);
            }}
            className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {c.addTx}
          </button>
        </div>
      </div>

      {/* Import status banner */}
      {statusMsg && (
        <div
          className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs ${
            statusMsg.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="ml-3 text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">{c.totalValue}</p>
          <p className="mt-1 text-xl font-bold text-white">
            {formatMoney(summary.totalValue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {c.fxLabel}: 1 USD ≈ {usdToThb.toFixed(2)} THB
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">{c.totalCost}</p>
          <p className="mt-1 text-xl font-bold text-slate-200">
            {formatMoney(summary.totalCostBasis)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">{c.unrealizedPnl}</p>
          <p
            className={`mt-1 text-xl font-bold ${
              summary.totalUnrealizedPnl >= 0
                ? "text-emerald-400"
                : "text-rose-400"
            }`}
          >
            {formatSignedMoney(summary.totalUnrealizedPnl)}
          </p>
          <p
            className={`mt-1 text-xs font-semibold ${
              summary.totalUnrealizedPnl >= 0
                ? "text-emerald-400/80"
                : "text-rose-400/80"
            }`}
          >
            {summary.totalUnrealizedPnl >= 0 ? "+" : ""}
            {summary.totalUnrealizedPnlPct.toFixed(2)}%
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">{c.realizedPnl}</p>
          <p
            className={`mt-1 text-xl font-bold ${
              summary.totalRealizedPnl >= 0
                ? "text-emerald-400"
                : "text-rose-400"
            }`}
          >
            {formatSignedMoney(summary.totalRealizedPnl)}
          </p>
        </div>
      </div>

      {/* Empty state or Holdings + Allocation + History */}
      {transactions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">
          <p className="text-sm font-semibold text-slate-200">{c.emptyTitle}</p>
          <p className="mt-1 text-xs text-slate-400">{c.emptyDesc}</p>
        </div>
      ) : (
        <>
          {/* Holdings Table */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white">
              {c.holdingsTitle} ({summary.holdings.length})
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">{c.colAsset}</th>
                    <th className="px-3 py-3 text-right">{c.colQty}</th>
                    <th className="px-3 py-3 text-right">{c.colAvgBuy}</th>
                    <th className="px-3 py-3 text-right">
                      {c.colCurrentPrice}
                    </th>
                    <th className="px-3 py-3 text-right">{c.colValue}</th>
                    <th className="px-3 py-3 text-right">{c.colUnrealized}</th>
                    <th className="px-3 py-3 text-right">{c.colRealized}</th>
                    <th className="px-4 py-3 text-right">{c.colDuration}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {summary.holdings.map((h) => {
                    const badge = getClassBadge(h.assetClass);
                    return (
                      <tr
                        key={h.key}
                        className="transition hover:bg-slate-900/50"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">
                              {h.symbol}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {h.name}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-slate-200">
                          {Number(h.currentQty.toFixed(6))}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-slate-300">
                          {formatMoney(h.avgBuyPrice)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono">
                          <div className="text-white">
                            {formatMoney(h.currentPrice)}
                          </div>
                          <span
                            className={`text-[10px] ${
                              h.hasLivePrice
                                ? "text-emerald-400"
                                : "text-slate-500"
                            }`}
                          >
                            {h.hasLivePrice ? c.liveTag : c.costTag}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-semibold text-white">
                          {formatMoney(h.marketValue)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono font-semibold ${
                            h.unrealizedPnl >= 0
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          <div>{formatSignedMoney(h.unrealizedPnl)}</div>
                          <div className="text-[10px] opacity-80">
                            {h.unrealizedPnl >= 0 ? "+" : ""}
                            {h.unrealizedPnlPct.toFixed(2)}%
                          </div>
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono ${
                            h.realizedPnl > 0
                              ? "text-emerald-400"
                              : h.realizedPnl < 0
                              ? "text-rose-400"
                              : "text-slate-500"
                          }`}
                        >
                          {formatSignedMoney(h.realizedPnl)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-300">
                          <div>{h.firstBuyDate ?? "—"}</div>
                          {h.firstBuyDate && (
                            <div className="text-[10px] text-slate-500">
                              {h.holdingDays} {c.days}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Asset Allocation Section */}
          <PortfolioAllocation
            locale={locale}
            currency={displayCurrency}
            classAllocation={summary.classAllocation}
            holdingAllocation={summary.holdingAllocation}
            formatMoney={formatMoney}
          />

          {/* Transaction History Table */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white">
              {c.historyTitle} ({sortedHistory.length})
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">{c.colDate}</th>
                    <th className="px-3 py-2.5">{c.colSide}</th>
                    <th className="px-3 py-2.5">{c.colAsset}</th>
                    <th className="px-3 py-2.5 text-right">{c.colQty}</th>
                    <th className="px-3 py-2.5 text-right">{c.colPrice}</th>
                    <th className="px-3 py-2.5 text-right">{c.colFee}</th>
                    <th className="px-3 py-2.5">{c.colNotes}</th>
                    <th className="px-4 py-2.5 text-right">{c.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedHistory.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-900/50">
                      <td className="px-4 py-2.5 font-mono text-slate-300">
                        {tx.date}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            tx.side === "buy"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {tx.side === "buy" ? c.buy : c.sell}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="font-bold text-white">
                          {tx.symbol}
                        </span>{" "}
                        <span className="text-slate-400">{tx.name}</span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-200">
                        {tx.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-200">
                        {tx.currency === "THB" ? "฿" : "$"}
                        {tx.pricePerUnit.toLocaleString("en-US")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-400">
                        {tx.fee > 0
                          ? `${tx.currency === "THB" ? "฿" : "$"}${tx.fee}`
                          : "—"}
                      </td>
                      <td className="max-w-[160px] truncate px-3 py-2.5 text-slate-400">
                        {tx.notes || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTx(tx);
                              setShowModal(true);
                            }}
                            className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-300 transition hover:border-slate-500 hover:text-white"
                          >
                            {c.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="rounded-lg border border-slate-800 px-2 py-1 text-[11px] text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                          >
                            {c.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add / Edit Transaction Modal */}
      {showModal && (
        <TransactionModal
          locale={locale}
          initialTransaction={editingTx}
          onSave={(txData) => {
            if (editingTx) {
              onUpdateTransaction(editingTx.id, txData);
            } else {
              onAddTransaction(txData);
            }
            setShowModal(false);
            setEditingTx(null);
          }}
          onClose={() => {
            setShowModal(false);
            setEditingTx(null);
          }}
        />
      )}
    </section>
  );
}
