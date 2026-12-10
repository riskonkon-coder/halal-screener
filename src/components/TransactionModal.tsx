"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n";
import {
  SUPPORTED_CRYPTOS,
  type AssetType,
  type PortfolioCurrency,
  type PortfolioTransaction,
  type TransactionSide,
} from "@/lib/portfolio";

interface TransactionModalProps {
  locale: Locale;
  initialTransaction?: PortfolioTransaction | null;
  onSave: (tx: Omit<PortfolioTransaction, "id">) => void;
  onClose: () => void;
}

const COPY: Record<
  Locale,
  {
    addTitle: string;
    editTitle: string;
    assetType: string;
    stock: string;
    crypto: string;
    side: string;
    buy: string;
    sell: string;
    symbol: string;
    symbolPlaceholderStock: string;
    name: string;
    namePlaceholderStock: string;
    date: string;
    quantity: string;
    pricePerUnit: string;
    currency: string;
    fee: string;
    notes: string;
    notesPlaceholder: string;
    cancel: string;
    save: string;
    errorRequired: string;
    errorNumbers: string;
  }
> = {
  en: {
    addTitle: "Record Transaction",
    editTitle: "Edit Transaction",
    assetType: "Asset Type",
    stock: "Stock (SET / Global)",
    crypto: "Cryptocurrency",
    side: "Action",
    buy: "Buy",
    sell: "Sell",
    symbol: "Symbol / Ticker",
    symbolPlaceholderStock: "e.g., AAPL, PTT.BK, ADVANC.BK",
    name: "Asset Name",
    namePlaceholderStock: "e.g., Apple Inc., PTT PCL",
    date: "Transaction Date",
    quantity: "Quantity (Shares / Coins)",
    pricePerUnit: "Price per Unit",
    currency: "Currency",
    fee: "Fee / Commission",
    notes: "Notes (Optional)",
    notesPlaceholder: "e.g., Monthly DCA, dip buy",
    cancel: "Cancel",
    save: "Save Transaction",
    errorRequired: "Please enter a valid symbol and date.",
    errorNumbers: "Quantity must be > 0, and price/fee cannot be negative.",
  },
  th: {
    addTitle: "บันทึกรายการซื้อ/ขาย",
    editTitle: "แก้ไขรายการซื้อ/ขาย",
    assetType: "ประเภทสินทรัพย์",
    stock: "หุ้น (ไทย SET / ต่างประเทศ)",
    crypto: "คริปโตเคอร์เรนซี",
    side: "ประเภทรายการ",
    buy: "ซื้อ (Buy)",
    sell: "ขาย (Sell)",
    symbol: "สัญลักษณ์ / Ticker",
    symbolPlaceholderStock: "เช่น AAPL, PTT.BK, ADVANC.BK",
    name: "ชื่อสินทรัพย์",
    namePlaceholderStock: "เช่น Apple Inc., PTT PCL",
    date: "วันที่ทำรายการ",
    quantity: "จำนวน (หุ้น / เหรียญ)",
    pricePerUnit: "ราคาต่อหน่วย",
    currency: "สกุลเงิน",
    fee: "ค่าธรรมเนียม (Fee)",
    notes: "หมายเหตุ (ไม่บังคับ)",
    notesPlaceholder: "เช่น DCA รายเดือน, ซื้อเพิ่มตอนย่อ",
    cancel: "ยกเลิก",
    save: "บันทึกรายการ",
    errorRequired: "กรุณากรอกสัญลักษณ์สินทรัพย์และวันที่ให้ครบถ้วน",
    errorNumbers: "จำนวนต้องมากกว่า 0 และราคา/ค่าธรรมเนียมต้องไม่ติดลบ",
  },
  ar: {
    addTitle: "تسجيل معاملة جديدة",
    editTitle: "تعديل المعاملة",
    assetType: "نوع الأصل",
    stock: "أسهم (تايلاندية / عالمية)",
    crypto: "عملات رقمية",
    side: "نوع العملية",
    buy: "شراء",
    sell: "بيع",
    symbol: "الرمز",
    symbolPlaceholderStock: "مثال: AAPL, PTT.BK",
    name: "اسم الأصل",
    namePlaceholderStock: "مثال: Apple Inc.",
    date: "تاريخ المعاملة",
    quantity: "الكمية",
    pricePerUnit: "السعر للوحدة",
    currency: "العملة",
    fee: "الرسوم / العمولة",
    notes: "ملاحظات (اختياري)",
    notesPlaceholder: "مثال: استثمار شهري",
    cancel: "إلغاء",
    save: "حفظ المعاملة",
    errorRequired: "يرجى إدخال الرمز والتاريخ بشكل صحيح.",
    errorNumbers: "يجب أن تكون الكمية أكبر من 0 وألا يكون السعر أو الرسوم سالباً.",
  },
};

export default function TransactionModal({
  locale,
  initialTransaction,
  onSave,
  onClose,
}: TransactionModalProps) {
  const c = COPY[locale];
  const isRtl = locale === "ar";
  const todayStr = new Date().toISOString().slice(0, 10);

  const [assetType, setAssetType] = useState<AssetType>(
    initialTransaction?.assetType ?? "stock"
  );
  const [side, setSide] = useState<TransactionSide>(
    initialTransaction?.side ?? "buy"
  );
  const [symbol, setSymbol] = useState(initialTransaction?.symbol ?? "");
  const [name, setName] = useState(initialTransaction?.name ?? "");
  const [date, setDate] = useState(initialTransaction?.date ?? todayStr);
  const [quantity, setQuantity] = useState(
    initialTransaction ? String(initialTransaction.quantity) : ""
  );
  const [pricePerUnit, setPricePerUnit] = useState(
    initialTransaction ? String(initialTransaction.pricePerUnit) : ""
  );
  const [currency, setCurrency] = useState<PortfolioCurrency>(
    initialTransaction?.currency ?? "USD"
  );
  const [fee, setFee] = useState(
    initialTransaction ? String(initialTransaction.fee) : "0"
  );
  const [notes, setNotes] = useState(initialTransaction?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  // Switch between Stock and Crypto; auto-fill defaults for Crypto
  const handleAssetTypeChange = (nextType: AssetType) => {
    setAssetType(nextType);
    if (nextType === "crypto") {
      const existing = SUPPORTED_CRYPTOS.find(
        (item) => item.symbol === symbol.toUpperCase()
      );
      if (!existing) {
        setSymbol("BTC");
        setName("Bitcoin");
      }
    }
  };

  // Auto-detect THB currency when user types a Thai SET ticker (.BK)
  const handleStockSymbolChange = (val: string) => {
    const upper = val.toUpperCase();
    setSymbol(upper);
    if (upper.endsWith(".BK")) {
      setCurrency("THB");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanSymbol = symbol.trim().toUpperCase();
    const qtyNum = Number(quantity);
    const priceNum = Number(pricePerUnit);
    const feeNum = Number(fee || 0);

    if (!cleanSymbol || !date) {
      setError(c.errorRequired);
      return;
    }

    if (
      !Number.isFinite(qtyNum) ||
      qtyNum <= 0 ||
      !Number.isFinite(priceNum) ||
      priceNum < 0 ||
      !Number.isFinite(feeNum) ||
      feeNum < 0
    ) {
      setError(c.errorNumbers);
      return;
    }

    onSave({
      assetType,
      symbol: cleanSymbol,
      name: name.trim() || cleanSymbol,
      side,
      date,
      quantity: qtyNum,
      pricePerUnit: priceNum,
      currency,
      fee: feeNum,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialTransaction ? c.editTitle : c.addTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Asset Type & Side toggles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.assetType}
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => handleAssetTypeChange("stock")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    assetType === "stock"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.stock}
                </button>
                <button
                  type="button"
                  onClick={() => handleAssetTypeChange("crypto")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    assetType === "crypto"
                      ? "bg-amber-400 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.crypto}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.side}
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => setSide("buy")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    side === "buy"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.buy}
                </button>
                <button
                  type="button"
                  onClick={() => setSide("sell")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    side === "sell"
                      ? "bg-rose-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.sell}
                </button>
              </div>
            </div>
          </div>

          {/* Symbol & Name */}
          {assetType === "crypto" ? (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.symbol}
              </label>
              <select
                value={symbol}
                onChange={(e) => {
                  const chosen = SUPPORTED_CRYPTOS.find(
                    (item) => item.symbol === e.target.value
                  );
                  setSymbol(e.target.value);
                  if (chosen) setName(chosen.name);
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {SUPPORTED_CRYPTOS.map((item) => (
                  <option key={item.symbol} value={item.symbol}>
                    {item.symbol} — {item.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {c.symbol}
                </label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => handleStockSymbolChange(e.target.value)}
                  placeholder={c.symbolPlaceholderStock}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {c.name}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={c.namePlaceholderStock}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Date & Currency */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.date}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.currency}
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => setCurrency("THB")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    currency === "THB"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  THB (฿)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    currency === "USD"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  USD ($)
                </button>
              </div>
            </div>
          </div>

          {/* Quantity, Price per Unit, Fee */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.quantity}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.pricePerUnit} ({currency})
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {c.fee} ({currency})
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              {c.notes}
            </label>
            <input
              type="text"
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={c.notesPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {c.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              {c.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
