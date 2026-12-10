"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import {
  computePortfolioSummary,
  HAWL_DAYS,
  parseImportedPortfolioBackup,
  type AssetClass,
  type HawlStatus,
  type LivePriceEntry,
  type PortfolioCurrency,
  type PortfolioTransaction,
  type ZakatPaymentRecord,
  type ZakatSyncPayload,
  type ZakatSyncScope,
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
  zakatHistory: ZakatPaymentRecord[];
  onMarkZakatPaid: (record: Omit<ZakatPaymentRecord, "id">) => void;
  onDeleteZakatPayment: (id: string) => void;
  onImportZakatHistory: (records: ZakatPaymentRecord[]) => void;
  onSyncToZakat?: (payload: ZakatSyncPayload) => void;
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
    colHawl: string;
    hawlBannerTitle: string;
    hawlCompleteLabel: string;
    hawlApproachingLabel: string;
    hawlAllHoldingNote: string;
    hawlStatusHolding: string;
    hawlStatusApproaching: string;
    hawlStatusComplete: string;
    hawlDaysUnit: string;
    hawlEstDate: string;
    syncScopeHawlOnly: string;
    syncScopeAll: string;
    sendToZakat: string;
    syncNoHawlHint: string;
    fiqhNoteTitle: string;
    fiqhNoteBody: string;
    markZakatPaid: string;
    lastPaidLabel: string;
    zakatHistoryTitle: string;
    zakatHistoryEmpty: string;
    zakatColDate: string;
    zakatColAsset: string;
    zakatColValue: string;
    zakatColAmount: string;
    zakatPaidToast: string;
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
    colHawl: "Hawl Tracker (354d)",
    hawlBannerTitle: "Hawl (354-Day Hijri Year) & Zakat Sync",
    hawlCompleteLabel: "Hawl Complete (Zakat-eligible)",
    hawlApproachingLabel: "Approaching Hawl (≤30d)",
    hawlAllHoldingNote: "All active holdings are still within their 354-day holding period.",
    hawlStatusHolding: "Holding",
    hawlStatusApproaching: "Approaching Hawl",
    hawlStatusComplete: "Hawl Complete",
    hawlDaysUnit: "days",
    hawlEstDate: "Est. Hawl",
    syncScopeHawlOnly: "Hawl-complete only",
    syncScopeAll: "All current holdings",
    sendToZakat: "Send to Zakat Calculator →",
    syncNoHawlHint: "No holdings have reached 354 days yet.",
    fiqhNoteTitle: "Fiqh & Methodology Note",
    fiqhNoteBody:
      "This 354-day lunar year (Hawl) tracker is an automated helper based on your earliest recorded Buy date per asset. Please verify your total Nisab threshold and personal Zakat anniversary date.",
    markZakatPaid: "Mark Zakat Paid (Reset Hawl)",
    lastPaidLabel: "Last paid",
    zakatHistoryTitle: "Zakat Payment History",
    zakatHistoryEmpty: "No Zakat payments logged yet.",
    zakatColDate: "Paid Date",
    zakatColAsset: "Asset",
    zakatColValue: "Market Value",
    zakatColAmount: "Zakat Paid (2.5%)",
    zakatPaidToast: "Zakat payment logged and 354-day Hawl reset.",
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
    colHawl: "ติดตามครบรอบเฮาล์ (354 วัน)",
    hawlBannerTitle: "สรุปครบรอบปีฮิจเราะฮ์ (เฮาล์ 354 วัน) & ซิงค์ซะกาต",
    hawlCompleteLabel: "ครบเฮาล์แล้ว (ถึงเกณฑ์ซะกาต)",
    hawlApproachingLabel: "ใกล้ครบเฮาล์ (ภายใน 30 วัน)",
    hawlAllHoldingNote: "สินทรัพย์ที่ถือครองทั้งหมดยังอยู่ในช่วงระยะเวลาถือครองไม่ครบ 354 วัน",
    hawlStatusHolding: "กำลังถือครอง",
    hawlStatusApproaching: "ใกล้ครบเฮาล์",
    hawlStatusComplete: "ครบเฮาล์แล้ว",
    hawlDaysUnit: "วัน",
    hawlEstDate: "ครบกำหนดประมาณ",
    syncScopeHawlOnly: "เฉพาะที่ครบเฮาล์แล้ว",
    syncScopeAll: "สินทรัพย์ที่ถือทั้งหมด",
    sendToZakat: "ส่งไปคำนวณซะกาต →",
    syncNoHawlHint: "ยังไม่มีสินทรัพย์ที่ถือครบ 354 วัน",
    fiqhNoteTitle: "หมายเหตุทางฟิกฮ์และวิธีคำนวณ",
    fiqhNoteBody:
      "ตัวติดตามรอบปีฮิจเราะฮ์ 354 วัน (เฮาล์) เป็นเครื่องมือช่วยคำนวณอัตโนมัติจากวันที่ซื้อครั้งแรกที่บันทึกไว้ ผู้ใช้ควรตรวจสอบเกณฑ์นิศอบ (Nisab) และวันครบรอบซะกาตประจำปีของตนเองอีกครั้ง",
    markZakatPaid: "บันทึกจ่ายซะกาตแล้ว (เริ่มรอบใหม่)",
    lastPaidLabel: "จ่ายล่าสุด",
    zakatHistoryTitle: "ประวัติการจ่ายซะกาต (Zakat Payment History)",
    zakatHistoryEmpty: "ยังไม่มีประวัติการจ่ายซะกาต",
    zakatColDate: "วันที่จ่าย",
    zakatColAsset: "สินทรัพย์",
    zakatColValue: "มูลค่าตลาดตอนจ่าย",
    zakatColAmount: "ยอดซะกาต (2.5%)",
    zakatPaidToast: "บันทึกการจ่ายซะกาตและเริ่มนับรอบเฮาล์ 354 วันใหม่แล้ว",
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
    colHawl: "متتبع الحول (354 يوماً)",
    hawlBannerTitle: "متابعة الحول الهجري (354 يوماً) والمزامنة مع الزكاة",
    hawlCompleteLabel: "أتمت الحول (واجبة الزكاة)",
    hawlApproachingLabel: "قرب الحول (خلال 30 يوماً)",
    hawlAllHoldingNote: "جميع الأصول النشطة لا تزال ضمن فترة الحيازة قبل إتمام 354 يوماً.",
    hawlStatusHolding: "قيد الحيازة",
    hawlStatusApproaching: "قرب الحول",
    hawlStatusComplete: "أتم الحول",
    hawlDaysUnit: "يوماً",
    hawlEstDate: "تاريخ الحول المتوقع",
    syncScopeHawlOnly: "الأصول التي أتمت الحول فقط",
    syncScopeAll: "جميع الأصول الحالية",
    sendToZakat: "إرسال إلى حاسبة الزكاة →",
    syncNoHawlHint: "لا توجد أصول أتمت 354 يوماً بعد.",
    fiqhNoteTitle: "ملاحظة فقهية ومنهجية",
    fiqhNoteBody:
      "يُعد متتبع الحول الهجري (354 يوماً) أداة مساعدة تلقائية بناءً على تواريخ الشراء المسجلة؛ يرجى التحقق من بلوغ النصاب وتاريخ حول الزكاة الشخصي الخاص بك.",
    markZakatPaid: "تسجيل دفع الزكاة (بدء حول جديد)",
    lastPaidLabel: "آخر دفع",
    zakatHistoryTitle: "سجل مدفوعات الزكاة",
    zakatHistoryEmpty: "لا توجد مدفوعات زكاة مسجلة بعد.",
    zakatColDate: "تاريخ الدفع",
    zakatColAsset: "الأصل",
    zakatColValue: "القيمة السوقية",
    zakatColAmount: "مبلغ الزكاة (2.5%)",
    zakatPaidToast: "تم تسجيل دفع الزكاة وإعادة ضبط حول الـ 354 يوماً.",
  },
};

export default function PortfolioTracker({
  locale,
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onImportTransactions,
  zakatHistory,
  onMarkZakatPaid,
  onDeleteZakatPayment,
  onImportZakatHistory,
  onSyncToZakat,
}: PortfolioTrackerProps) {
  const c = COPY[locale];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayCurrency, setDisplayCurrency] =
    useState<PortfolioCurrency>("THB");
  const [syncScope, setSyncScope] = useState<ZakatSyncScope>("all");
  const [usdToThb, setUsdToThb] = useState<number>(34.5);
  const [livePrices, setLivePrices] = useState<Record<string, LivePriceEntry>>(
    {}
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState<PortfolioTransaction | null>(null);
  const [showZakatHistory, setShowZakatHistory] = useState(false);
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

  // Map each holdingKey to its most recent Zakat payment date (YYYY-MM-DD)
  const lastZakatPaidDates = useMemo(() => {
    const map: Record<string, string> = {};
    for (const rec of zakatHistory) {
      if (!map[rec.holdingKey] || rec.paidDate > map[rec.holdingKey]) {
        map[rec.holdingKey] = rec.paidDate;
      }
    }
    return map;
  }, [zakatHistory]);

  // Compute holdings, P&L, and allocation (using lastZakatPaidDates to reset Hawl)
  const summary = useMemo(
    () =>
      computePortfolioSummary(
        transactions,
        livePrices,
        displayCurrency,
        usdToThb,
        lastZakatPaidDates
      ),
    [transactions, livePrices, displayCurrency, usdToThb, lastZakatPaidDates]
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

  // Export transactions + Zakat payment history as a downloadable JSON backup
  const handleExportJson = () => {
    const payload = {
      version: 2,
      transactions,
      zakatHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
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

  // Import transactions (and optional zakatHistory) from a JSON backup file
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const backup = parseImportedPortfolioBackup(parsed);
      if (!backup) {
        setStatusMsg({ type: "err", text: c.importError });
      } else {
        onImportTransactions(backup.transactions);
        if (backup.zakatHistory) {
          onImportZakatHistory(backup.zakatHistory);
        }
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

  // Active holdings with open quantity for Hawl tracking & Zakat sync
  const activeHoldings = useMemo(
    () => summary.holdings.filter((h) => h.currentQty > 1e-10),
    [summary.holdings]
  );

  const hawlCompleteCount = useMemo(
    () => activeHoldings.filter((h) => h.hawl.status === "complete").length,
    [activeHoldings]
  );

  const hawlApproachingCount = useMemo(
    () => activeHoldings.filter((h) => h.hawl.status === "approaching").length,
    [activeHoldings]
  );

  const getHawlBadge = (status: HawlStatus) => {
    if (status === "complete") {
      return {
        label: c.hawlStatusComplete,
        badgeCls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        barCls: "bg-emerald-400",
      };
    }
    if (status === "approaching") {
      return {
        label: c.hawlStatusApproaching,
        badgeCls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        barCls: "bg-amber-400",
      };
    }
    return {
      label: c.hawlStatusHolding,
      badgeCls: "bg-slate-800 text-slate-300 border-slate-700",
      barCls: "bg-sky-400",
    };
  };

  // Sync live market values of Stocks & Crypto (in active displayCurrency) to /zakat
  const handleSendToZakat = () => {
    if (!onSyncToZakat) return;
    const filtered =
      syncScope === "hawl_complete"
        ? activeHoldings.filter((h) => h.hawl.status === "complete")
        : activeHoldings;

    const stocks = filtered
      .filter((h) => h.assetType === "stock" && h.marketValue > 0)
      .map((h) => ({
        symbol: h.symbol,
        name: h.name,
        marketValue: h.marketValue,
      }));

    const cryptoTotal = filtered
      .filter((h) => h.assetType === "crypto" && h.marketValue > 0)
      .reduce((sum, h) => sum + h.marketValue, 0);

    onSyncToZakat({
      currency: displayCurrency,
      usdToThb,
      scope: syncScope,
      stocks,
      cryptoTotal,
      syncedAt: new Date().toISOString(),
    });
  };

  const canSyncToZakat =
    Boolean(onSyncToZakat) &&
    (syncScope === "all" ? activeHoldings.length > 0 : hawlCompleteCount > 0);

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

      {/* Hawl Summary & 1-Click Zakat Sync Banner */}
      {activeHoldings.length > 0 && (
        <div className="flex flex-col gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-emerald-300">
              {c.hawlBannerTitle}
            </h2>
            {hawlCompleteCount > 0 || hawlApproachingCount > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                  <span>{hawlCompleteCount}</span>
                  <span>{c.hawlCompleteLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300">
                  <span>{hawlApproachingCount}</span>
                  <span>{c.hawlApproachingLabel}</span>
                </span>
              </div>
            ) : (
              <p className="text-xs text-slate-300">{c.hawlAllHoldingNote}</p>
            )}
          </div>

          {onSyncToZakat && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSyncScope("hawl_complete")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    syncScope === "hawl_complete"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {c.syncScopeHawlOnly} ({hawlCompleteCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSyncScope("all")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    syncScope === "all"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {c.syncScopeAll} ({activeHoldings.length})
                </button>
              </div>

              <button
                type="button"
                disabled={!canSyncToZakat}
                onClick={handleSendToZakat}
                title={
                  !canSyncToZakat && syncScope === "hawl_complete"
                    ? c.syncNoHawlHint
                    : undefined
                }
                className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {c.sendToZakat}
              </button>
            </div>
          )}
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
                    <th className="px-4 py-3 text-right">{c.colHawl}</th>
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
                        <td className="min-w-[180px] px-4 py-3 text-right text-slate-300">
                          {h.currentQty > 1e-10 && h.firstBuyDate ? (
                            (() => {
                              const hawlUi = getHawlBadge(h.hawl.status);
                              return (
                                <div className="space-y-1">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${hawlUi.badgeCls}`}
                                    >
                                      {hawlUi.label}
                                    </span>
                                  </div>
                                  <div className="font-mono text-[11px] text-slate-200">
                                    {h.hawl.daysHeld} / {HAWL_DAYS}{" "}
                                    {c.hawlDaysUnit}
                                  </div>
                                  <div className="ms-auto h-1.5 w-32 overflow-hidden rounded-full bg-slate-800">
                                    <div
                                      className={`h-full rounded-full transition-all ${hawlUi.barCls}`}
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.max(0, h.hawl.progressPct)
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                  {h.hawl.completionDate && (
                                    <div className="text-[10px] text-slate-500">
                                      {c.hawlEstDate}: {h.hawl.completionDate}
                                    </div>
                                  )}
                                  {h.lastZakatPaidDate && (
                                    <div className="text-[10px] text-emerald-400/80">
                                      {c.lastPaidLabel}: {h.lastZakatPaidDate}
                                    </div>
                                  )}
                                  {h.hawl.status === "complete" && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const today = new Date()
                                          .toISOString()
                                          .slice(0, 10);
                                        onMarkZakatPaid({
                                          holdingKey: h.key,
                                          symbol: h.symbol,
                                          name: h.name,
                                          paidDate: today,
                                          marketValueAtPayment: h.marketValue,
                                          zakatAmount: h.marketValue * 0.025,
                                          currency: displayCurrency,
                                        });
                                        setShowZakatHistory(true);
                                        setStatusMsg({
                                          type: "ok",
                                          text: `${h.symbol}: ${c.zakatPaidToast}`,
                                        });
                                      }}
                                      className="mt-1 inline-flex items-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                                    >
                                      ✓ {c.markZakatPaid}
                                    </button>
                                  )}
                                </div>
                              );
                            })()
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Brief Fiqh & Methodology Note for Hawl Tracking */}
            <p className="rounded-xl border border-slate-800/80 bg-slate-950/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
              <span className="font-semibold text-slate-300">
                {c.fiqhNoteTitle}:
              </span>{" "}
              {c.fiqhNoteBody}
            </p>

            {/* Collapsible Zakat Payment History */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60">
              <button
                type="button"
                onClick={() => setShowZakatHistory((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-200 transition hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <span>{c.zakatHistoryTitle}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                    {zakatHistory.length}
                  </span>
                </span>
                <span className="text-slate-400">
                  {showZakatHistory ? "▲" : "▼"}
                </span>
              </button>

              {showZakatHistory && (
                <div className="border-t border-slate-800/80 p-3">
                  {zakatHistory.length === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-500">
                      {c.zakatHistoryEmpty}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] text-left text-xs">
                        <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                          <tr>
                            <th className="px-3 py-2">{c.zakatColDate}</th>
                            <th className="px-3 py-2">{c.zakatColAsset}</th>
                            <th className="px-3 py-2 text-right">
                              {c.zakatColValue}
                            </th>
                            <th className="px-3 py-2 text-right">
                              {c.zakatColAmount}
                            </th>
                            <th className="px-3 py-2 text-right">
                              {c.colActions}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {zakatHistory.map((rec) => {
                            const sym = rec.currency === "THB" ? "฿" : "$";
                            return (
                              <tr key={rec.id} className="hover:bg-slate-900/40">
                                <td className="px-3 py-2 font-mono text-slate-300">
                                  {rec.paidDate}
                                </td>
                                <td className="px-3 py-2">
                                  <span className="font-bold text-white">
                                    {rec.symbol}
                                  </span>{" "}
                                  <span className="text-slate-400">
                                    {rec.name}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-right font-mono text-slate-300">
                                  {sym}
                                  {rec.marketValueAtPayment.toLocaleString(
                                    "en-US",
                                    {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    }
                                  )}
                                </td>
                                <td className="px-3 py-2 text-right font-mono font-semibold text-emerald-400">
                                  {sym}
                                  {rec.zakatAmount.toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </td>
                                <td className="px-3 py-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => onDeleteZakatPayment(rec.id)}
                                    className="rounded-lg border border-slate-800 px-2 py-1 text-[11px] text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                                  >
                                    {c.delete}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Asset Allocation Section */}
          <PortfolioAllocation
            locale={locale}
            currency={displayCurrency}
            totalValue={summary.totalValue}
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
