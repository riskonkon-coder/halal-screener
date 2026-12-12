"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Stock } from "@/data/stocks";
import type { Locale } from "@/lib/i18n";
import {
  formatLimitLabel,
  screenStock,
  SHARIAH_STANDARD_LIST,
  SHARIAH_STANDARDS,
  type ScreeningResult,
} from "@/lib/shariah";
import { useAppContext } from "@/context/AppContext";
import { getEthicalFlags } from "@/lib/ethicalFlags";
import { resolveThaiAliasToSymbol } from "@/lib/thaiAliases";
import type { TickerSearchItem } from "@/app/api/search-tickers/route";
import EthicalFlagBadges from "./EthicalFlagBadges";

// Scan limits to protect Yahoo Finance & our /api/screen rate limit
const MAX_TICKERS = 20;
const MAX_CONCURRENCY = 4;

// Quick-fill sample presets so users can test immediately without typing
interface SamplePreset {
  id: string;
  label: Record<Locale, string>;
  tickers: string;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "us-tech",
    label: {
      en: "US Tech Sample",
      th: "ตัวอย่างหุ้นเทคฯ สหรัฐ",
      ar: "عينة تقنية أمريكية",
    },
    tickers: "AAPL, MSFT, NVDA, GOOGL, META, TSLA",
  },
  {
    id: "thai-set",
    label: {
      en: "Thai SET Sample",
      th: "ตัวอย่างหุ้นไทย SET",
      ar: "عينة السوق التايلاندي",
    },
    tickers: "PTT.BK, ADVANC.BK, AOT.BK, CPALL.BK, KBANK.BK, BDMS.BK",
  },
  {
    id: "mixed",
    label: {
      en: "Mixed Global Sample",
      th: "ตัวอย่างพอร์ตผสมทั่วโลก",
      ar: "عينة عالمية متنوعة",
    },
    tickers: "NVDA, TSLA, AAPL, MSFT, JPM, PTT.BK",
  },
];

// Localized UI copy for English, Thai, and Arabic
const BULK_LABELS: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    standardLabel: string;
    inputLabel: string;
    inputPlaceholder: string;
    quickFillLabel: string;
    scanButton: string;
    scanningButton: string;
    clearButton: string;
    limitNotice: string;
    emptyNotice: string;
    summaryTitle: string;
    totalScanned: string;
    halal: string;
    doubtful: string;
    nonCompliant: string;
    notFound: string;
    colTicker: string;
    colCompany: string;
    colVerdict: string;
    colRevenue: string;
    colDebt: string;
    colDeposits: string;
    colActions: string;
    viewDetails: string;
    addWatchlist: string;
    inWatchlist: string;
    coreBusinessFail: string;
    ratioWarning: string;
    scanningRow: string;
  }
> = {
  en: {
    title: "Bulk Portfolio Screener",
    subtitle:
      "Paste up to 20 stock tickers to screen your entire watchlist or portfolio at once across Shariah standards.",
    standardLabel: "Shariah Standard",
    inputLabel:
      "Tickers or company names (separated by commas, spaces, or new lines)",
    inputPlaceholder: "NVDA, AAPL, PTT.BK or Apple, PTT",
    quickFillLabel: "Quick samples:",
    scanButton: "Screen All Stocks",
    scanningButton: "Scanning",
    clearButton: "Clear",
    limitNotice: `Maximum ${MAX_TICKERS} tickers per scan. Only the first ${MAX_TICKERS} unique tickers will be screened.`,
    emptyNotice: "Please enter at least one ticker symbol.",
    summaryTitle: "Screening Summary",
    totalScanned: "Total Scanned",
    halal: "Halal",
    doubtful: "Doubtful / Warning",
    nonCompliant: "Non-Compliant",
    notFound: "Not Found",
    colTicker: "Ticker",
    colCompany: "Company",
    colVerdict: "Verdict",
    colRevenue: "Non-Halal Rev",
    colDebt: "Interest Debt",
    colDeposits: "Interest Deposits",
    colActions: "Actions",
    viewDetails: "Details",
    addWatchlist: "+ Watchlist",
    inWatchlist: "✓ Watchlist",
    coreBusinessFail: "Non-Halal core business",
    ratioWarning: "Financial ratio exceeded",
    scanningRow: "Screening...",
  },
  th: {
    title: "คัดกรองหุ้นหลายตัวพร้อมกัน",
    subtitle:
      "วางชื่อหุ้นได้สูงสุด 20 ตัว เพื่อตรวจสอบสถานะฮาลาลทั้งพอร์ตในครั้งเดียวตามมาตรฐานชะรีอะฮ์",
    standardLabel: "มาตรฐานชะรีอะฮ์",
    inputLabel:
      "ตัวย่อหรือชื่อบริษัท (คั่นด้วยจุลภาค เว้นวรรค หรือขึ้นบรรทัดใหม่)",
    inputPlaceholder: "NVDA, AAPL, PTT.BK หรือ Apple, ปตท",
    quickFillLabel: "ตัวอย่างด่วน:",
    scanButton: "คัดกรองทั้งหมด",
    scanningButton: "กำลังคัดกรอง",
    clearButton: "ล้างข้อมูล",
    limitNotice: `คัดกรองได้สูงสุด ${MAX_TICKERS} ตัวต่อครั้ง ระบบจะคัดกรองเฉพาะ ${MAX_TICKERS} ตัวแรกที่ไม่ซ้ำกัน`,
    emptyNotice: "กรุณากรอกชื่อหุ้นอย่างน้อย 1 ตัว",
    summaryTitle: "สรุปผลการคัดกรอง",
    totalScanned: "คัดกรองทั้งหมด",
    halal: "ฮาลาล",
    doubtful: "น่าสงสัย / ควรระวัง",
    nonCompliant: "ไม่ผ่านเกณฑ์",
    notFound: "ไม่พบข้อมูล",
    colTicker: "ตัวย่อ",
    colCompany: "บริษัท",
    colVerdict: "ผลลัพธ์",
    colRevenue: "รายได้ไม่ฮาลาล",
    colDebt: "หนี้ดอกเบี้ย",
    colDeposits: "เงินฝากดอกเบี้ย",
    colActions: "จัดการ",
    viewDetails: "รายละเอียด",
    addWatchlist: "+ รายการโปรด",
    inWatchlist: "✓ รายการโปรด",
    coreBusinessFail: "ธุรกิจหลักไม่ฮาลาล",
    ratioWarning: "สัดส่วนทางการเงินเกินเกณฑ์",
    scanningRow: "กำลังตรวจสอบ...",
  },
  ar: {
    title: "الفحص الجماعي للمحفظة",
    subtitle:
      "الصق حتى 20 رمزاً للأسهم لفحص محفظتك أو قائمة مراقبتك بالكامل دفعة واحدة وفق المعايير الشرعية.",
    standardLabel: "المعيار الشرعي",
    inputLabel:
      "رموز أو أسماء الشركات (مفصولة بفواصل أو مسافات أو أسطر جديدة)",
    inputPlaceholder: "NVDA, AAPL, PTT.BK أو Apple, PTT",
    quickFillLabel: "عينات سريعة:",
    scanButton: "فحص جميع الأسهم",
    scanningButton: "جارٍ الفحص",
    clearButton: "مسح",
    limitNotice: `الحد الأقصى ${MAX_TICKERS} سهماً في كل فحص. سيتم فحص أول ${MAX_TICKERS} رمزاً فريداً فقط.`,
    emptyNotice: "يرجى إدخال رمز سهم واحد على الأقل.",
    summaryTitle: "ملخص الفحص",
    totalScanned: "إجمالي المفحوص",
    halal: "حلال",
    doubtful: "مشتبه / تحذير",
    nonCompliant: "غير متوافق",
    notFound: "غير موجود",
    colTicker: "الرمز",
    colCompany: "الشركة",
    colVerdict: "الحكم",
    colRevenue: "الإيراد غير المتوافق",
    colDebt: "الدين الربوي",
    colDeposits: "الودائع الربوية",
    colActions: "إجراءات",
    viewDetails: "التفاصيل",
    addWatchlist: "+ مراقبة",
    inWatchlist: "✓ في المراقبة",
    coreBusinessFail: "النشاط الأساسي غير متوافق",
    ratioWarning: "تجاوز النسب المالية",
    scanningRow: "جارٍ الفحص...",
  },
};

// State for each individual entry row in the bulk scan
type BulkRowState =
  | { query: string; status: "loading" }
  | { query: string; status: "success"; stock: Stock }
  | { query: string; status: "error"; error: string };

// 3-tier verdict derived from screenStock() + ethical/borderline advisory flags:
// - nonCompliant: fails core business OR any financial ratio rule under the active standard
// - doubtful: passes all Shariah rules, but carries an ethical or borderline advisory flag
// - halal: passes all Shariah rules with no advisory flags
type VerdictTier = "halal" | "doubtful" | "nonCompliant";

function getVerdictTier(
  result: ScreeningResult,
  hasAdvisoryFlags: boolean
): VerdictTier {
  // Never override a failed Shariah check into "doubtful"
  if (result.status !== "Halal") return "nonCompliant";
  if (hasAdvisoryFlags) return "doubtful";
  return "halal";
}

// Parse raw textarea input into unique entries (preserving original case for Thai/company names)
function parseTickers(raw: string): { queries: string[]; truncated: boolean } {
  const parts = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  // Deduplicate case-insensitively so "apple" and "APPLE" are only scanned once
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }

  const truncated = unique.length > MAX_TICKERS;
  return { queries: unique.slice(0, MAX_TICKERS), truncated };
}

export default function BulkScreener() {
  const {
    locale,
    shariahStandard,
    setShariahStandard,
    toggleWatchlist,
    isInWatchlist,
  } = useAppContext();

  const t = BULK_LABELS[locale];
  const isRtl = locale === "ar";
  const activeThresholds = SHARIAH_STANDARDS[shariahStandard];

  const [inputText, setInputText] = useState("");
  const [rows, setRows] = useState<BulkRowState[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalToScan, setTotalToScan] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  // Track active scan run ID so a new scan or clear ignores stale in-flight responses
  const scanRunIdRef = useRef(0);

  // Re-evaluate all fetched stocks whenever the user switches Shariah standards
  const evaluatedRows = useMemo(() => {
    return rows.map((row) => {
      if (row.status !== "success") {
        return { row, result: null, tier: null, ethicalFlags: [] };
      }
      const result = screenStock(row.stock, shariahStandard);
      const ethicalFlags = getEthicalFlags(row.stock, shariahStandard, result);
      const tier = getVerdictTier(result, ethicalFlags.length > 0);
      return { row, result, tier, ethicalFlags };
    });
  }, [rows, shariahStandard]);

  // Compute summary counts and percentages for the header card & breakdown bar
  const summary = useMemo(() => {
    let halal = 0;
    let doubtful = 0;
    let nonCompliant = 0;
    let errors = 0;

    for (const item of evaluatedRows) {
      if (item.row.status === "error") {
        errors += 1;
      } else if (item.tier === "halal") {
        halal += 1;
      } else if (item.tier === "doubtful") {
        doubtful += 1;
      } else if (item.tier === "nonCompliant") {
        nonCompliant += 1;
      }
    }

    const screenedTotal = halal + doubtful + nonCompliant;
    const pct = (count: number) =>
      screenedTotal > 0 ? Math.round((count / screenedTotal) * 100) : 0;

    return {
      total: rows.length,
      screenedTotal,
      halal,
      doubtful,
      nonCompliant,
      errors,
      halalPct: pct(halal),
      doubtfulPct: pct(doubtful),
      nonCompliantPct: pct(nonCompliant),
    };
  }, [evaluatedRows, rows.length]);

  // Run bulk scan with a worker pool capped at MAX_CONCURRENCY concurrent requests
  async function handleScan() {
    const { queries, truncated } = parseTickers(inputText);

    if (queries.length === 0) {
      setNotice(t.emptyNotice);
      return;
    }

    setNotice(truncated ? t.limitNotice : null);

    const runId = ++scanRunIdRef.current;
    setIsScanning(true);
    setCompletedCount(0);
    setTotalToScan(queries.length);
    setRows(queries.map((query) => ({ query, status: "loading" })));

    let nextIndex = 0;

    async function worker() {
      while (nextIndex < queries.length) {
        const currentIdx = nextIndex++;
        const query = queries[currentIdx];

        // Resolve Thai company names/aliases (e.g. "ปตท" -> "PTT.BK") before calling /api/screen
        const resolvedThaiSymbol = resolveThaiAliasToSymbol(query);
        const initialSymbol = (resolvedThaiSymbol ?? query).toUpperCase();

        let outcome: BulkRowState;
        try {
          const res = await fetch(
            `/api/screen?ticker=${encodeURIComponent(initialSymbol)}`
          );
          const data = await res.json();

          if (res.ok && data?.stock) {
            outcome = { query, status: "success", stock: data.stock as Stock };
          } else {
            // Smart fallback: resolve company name (e.g. "apple") or missing .BK suffix (e.g. "PTT")
            const searchRes = await fetch(
              `/api/search-tickers?q=${encodeURIComponent(query)}`
            );
            let resolvedStock: Stock | null = null;
            let fallbackError: string | null = null;

            if (searchRes.ok) {
              const searchData = await searchRes.json();
              const results: TickerSearchItem[] = Array.isArray(
                searchData.results
              )
                ? (searchData.results as TickerSearchItem[])
                : [];

              // Prefer matching Thai .BK equity when user omitted the exchange suffix
              const hasDotSuffix = initialSymbol.includes(".");
              const thaiMatch = !hasDotSuffix
                ? results.find(
                    (item) =>
                      item.symbol.toUpperCase() === `${initialSymbol}.BK`
                  ) ??
                  results.find((item) =>
                    item.symbol.toUpperCase().endsWith(".BK")
                  )
                : undefined;
              const fallbackMatch = thaiMatch ?? results[0];

              if (
                fallbackMatch &&
                fallbackMatch.symbol.toUpperCase() !== initialSymbol
              ) {
                const retryRes = await fetch(
                  `/api/screen?ticker=${encodeURIComponent(fallbackMatch.symbol)}`
                );
                const retryData = await retryRes.json();
                if (retryRes.ok && retryData?.stock) {
                  resolvedStock = retryData.stock as Stock;
                } else {
                  fallbackError = retryData?.error || null;
                }
              }
            }

            outcome = resolvedStock
              ? { query, status: "success", stock: resolvedStock }
              : {
                  query,
                  status: "error",
                  error: fallbackError || data?.error || t.notFound,
                };
          }
        } catch {
          outcome = {
            query,
            status: "error",
            error: t.notFound,
          };
        }

        // Ignore stale results if user started a new scan or cleared
        if (scanRunIdRef.current !== runId) return;

        setRows((prev) =>
          prev.map((item, idx) => (idx === currentIdx ? outcome : item))
        );
        setCompletedCount((prev) => prev + 1);
      }
    }

    const workerCount = Math.min(MAX_CONCURRENCY, queries.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));

    if (scanRunIdRef.current === runId) {
      setIsScanning(false);
    }
  }

  function handleClear() {
    scanRunIdRef.current += 1;
    setInputText("");
    setRows([]);
    setIsScanning(false);
    setCompletedCount(0);
    setTotalToScan(0);
    setNotice(null);
  }

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            {t.subtitle}
          </p>
        </div>

        {/* Shariah Standard Switcher */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-400">
            {t.standardLabel}
          </span>
          <div
            role="group"
            aria-label={t.standardLabel}
            className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 sm:inline-flex sm:flex-wrap"
          >
            {SHARIAH_STANDARD_LIST.map((std) => {
              const cfg = SHARIAH_STANDARDS[std];
              const active = shariahStandard === std;
              const stdLabel =
                std === "FTSE"
                  ? locale === "th"
                    ? "FTSE (สินทรัพย์)"
                    : locale === "ar"
                      ? "FTSE (الأصول)"
                      : "FTSE (Assets)"
                  : cfg.label;
              return (
                <button
                  key={std}
                  type="button"
                  onClick={() => setShariahStandard(std)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {stdLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Input Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
        <label
          htmlFor="bulk-tickers-input"
          className="block text-sm font-medium text-slate-200"
        >
          {t.inputLabel}
        </label>
        <textarea
          id="bulk-tickers-input"
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={t.inputPlaceholder}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />

        {/* Quick-fill sample chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">{t.quickFillLabel}</span>
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setInputText(preset.tickers);
                setNotice(null);
              }}
              className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
            >
              {preset.label[locale]}
            </button>
          ))}
        </div>

        {/* Notice banner (empty input or >20 tickers truncated) */}
        {notice && (
          <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            {notice}
          </p>
        )}

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isScanning}
            onClick={() => void handleScan()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isScanning
              ? `${t.scanningButton} (${completedCount}/${totalToScan})...`
              : t.scanButton}
          </button>

          {(inputText.length > 0 || rows.length > 0) && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {t.clearButton}
            </button>
          )}
        </div>
      </div>

      {/* Summary Header Card + Horizontal Breakdown Bar */}
      {rows.length > 0 && (
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">
              {t.summaryTitle}
            </h2>
            <span className="text-xs text-slate-400">
              {t.totalScanned}:{" "}
              <strong className="text-white">
                {completedCount}/{summary.total}
              </strong>
              {summary.errors > 0 && (
                <span className="ms-2 text-slate-500">
                  ({summary.errors} {t.notFound})
                </span>
              )}
            </span>
          </div>

          {/* 3-stat summary grid */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
              <div className="text-xs font-medium text-emerald-300">
                {t.halal}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {summary.halal}
                </span>
                <span className="text-xs font-semibold text-emerald-300">
                  ({summary.halalPct}%)
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5">
              <div className="text-xs font-medium text-amber-300">
                {t.doubtful}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {summary.doubtful}
                </span>
                <span className="text-xs font-semibold text-amber-300">
                  ({summary.doubtfulPct}%)
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5">
              <div className="text-xs font-medium text-rose-300">
                {t.nonCompliant}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {summary.nonCompliant}
                </span>
                <span className="text-xs font-semibold text-rose-300">
                  ({summary.nonCompliantPct}%)
                </span>
              </div>
            </div>
          </div>

          {/* Horizontal Breakdown Bar */}
          {summary.screenedTotal > 0 && (
            <div
              className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800"
              aria-label="Shariah compliance breakdown"
            >
              {summary.halal > 0 && (
                <div
                  style={{ width: `${summary.halalPct}%` }}
                  className="bg-emerald-500 transition-all duration-300"
                  title={`${t.halal}: ${summary.halalPct}%`}
                />
              )}
              {summary.doubtful > 0 && (
                <div
                  style={{ width: `${summary.doubtfulPct}%` }}
                  className="bg-amber-400 transition-all duration-300"
                  title={`${t.doubtful}: ${summary.doubtfulPct}%`}
                />
              )}
              {summary.nonCompliant > 0 && (
                <div
                  style={{ width: `${summary.nonCompliantPct}%` }}
                  className="bg-rose-500 transition-all duration-300"
                  title={`${t.nonCompliant}: ${summary.nonCompliantPct}%`}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Results Section: Desktop Table + Mobile Cards */}
      {rows.length > 0 && (
        <div className="mt-6">
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-slate-800 bg-slate-900/90 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.colTicker}</th>
                    <th className="px-4 py-3 font-semibold">{t.colCompany}</th>
                    <th className="px-4 py-3 font-semibold">{t.colVerdict}</th>
                    <th className="px-4 py-3 font-semibold">
                      {t.colRevenue}{" "}
                      <span className="font-normal text-slate-500">
                        ({formatLimitLabel(activeThresholds.maxNonCompliantRevenue)})
                      </span>
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t.colDebt}{" "}
                      <span className="font-normal text-slate-500">
                        ({formatLimitLabel(activeThresholds.maxDebtRatio)})
                      </span>
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t.colDeposits}{" "}
                      <span className="font-normal text-slate-500">
                        ({formatLimitLabel(activeThresholds.maxDepositRatio)})
                      </span>
                    </th>
                    <th className="px-4 py-3 text-end font-semibold">
                      {t.colActions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {evaluatedRows.map(({ row, result, tier, ethicalFlags }) => {
                    if (row.status === "loading") {
                      return (
                        <tr key={row.query} className="animate-pulse">
                          <td className="px-4 py-3.5 font-mono font-semibold text-white">
                            {row.query}
                          </td>
                          <td
                            colSpan={6}
                            className="px-4 py-3.5 text-xs text-slate-400"
                          >
                            {t.scanningRow}
                          </td>
                        </tr>
                      );
                    }

                    if (row.status === "error") {
                      return (
                        <tr key={row.query} className="bg-slate-950/40">
                          <td className="px-4 py-3.5 font-mono font-semibold text-slate-300">
                            {row.query}
                          </td>
                          <td
                            colSpan={5}
                            className="px-4 py-3.5 text-xs text-slate-400"
                          >
                            <span className="me-2 inline-flex whitespace-nowrap shrink-0 rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                              {t.notFound}
                            </span>
                            {row.error}
                          </td>
                          <td className="px-4 py-3.5 text-end text-xs text-slate-500">
                            —
                          </td>
                        </tr>
                      );
                    }

                    const { stock } = row;
                    const saved = isInWatchlist(stock.ticker);
                    const wasResolved =
                      row.query.toUpperCase() !== stock.ticker.toUpperCase();

                    return (
                      <tr
                        key={`${row.query}-${stock.ticker}`}
                        className="transition hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3.5 font-mono font-bold text-white">
                          <Link
                            href={`/stock/${encodeURIComponent(stock.ticker)}`}
                            className="whitespace-nowrap hover:text-emerald-300"
                          >
                            {stock.ticker}
                          </Link>
                          {wasResolved && (
                            <div className="mt-0.5 font-sans text-[11px] font-normal text-slate-400">
                              ← {row.query}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-100">
                            {stock.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {stock.sector} • {stock.market}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <VerdictBadge tier={tier!} labels={t} />
                          <EthicalFlagBadges
                            flags={ethicalFlags}
                            locale={locale}
                            compact
                          />
                        </td>
                        <td
                          className={`px-4 py-3.5 font-mono text-xs font-semibold ${
                            result!.checks.nonCompliantRevenue
                              ? "text-emerald-300"
                              : "text-rose-400"
                          }`}
                        >
                          {stock.nonCompliantRevenuePct.toFixed(1)}%
                        </td>
                        <td
                          className={`px-4 py-3.5 font-mono text-xs font-semibold ${
                            result!.checks.debtRatio
                              ? "text-emerald-300"
                              : "text-rose-400"
                          }`}
                        >
                          {result!.ratios.debtPct !== null
                            ? `${result!.ratios.debtPct.toFixed(1)}%`
                            : "N/A"}
                        </td>
                        <td
                          className={`px-4 py-3.5 font-mono text-xs font-semibold ${
                            result!.checks.depositRatio
                              ? "text-emerald-300"
                              : "text-rose-400"
                          }`}
                        >
                          {result!.ratios.depositPct !== null
                            ? `${result!.ratios.depositPct.toFixed(1)}%`
                            : "N/A"}
                        </td>
                        <td className="px-4 py-3.5 text-end">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/stock/${encodeURIComponent(stock.ticker)}`}
                              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                            >
                              {t.viewDetails}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleWatchlist(stock)}
                              className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                saved
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                  : "border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
                              }`}
                            >
                              {saved ? t.inWatchlist : t.addWatchlist}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {evaluatedRows.map(({ row, result, tier, ethicalFlags }) => {
              if (row.status === "loading") {
                return (
                  <div
                    key={row.query}
                    className="animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="font-mono text-sm font-bold text-white">
                      {row.query}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {t.scanningRow}
                    </div>
                  </div>
                );
              }

              if (row.status === "error") {
                return (
                  <div
                    key={row.query}
                    className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-slate-300">
                        {row.query}
                      </span>
                      <span className="whitespace-nowrap shrink-0 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                        {t.notFound}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">{row.error}</p>
                  </div>
                );
              }

              const { stock } = row;
              const saved = isInWatchlist(stock.ticker);
              const wasResolved =
                row.query.toUpperCase() !== stock.ticker.toUpperCase();

              return (
                <div
                  key={`${row.query}-${stock.ticker}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/stock/${encodeURIComponent(stock.ticker)}`}
                          className="font-mono text-base font-bold text-white hover:text-emerald-300"
                        >
                          {stock.ticker}
                        </Link>
                        {wasResolved && (
                          <span className="text-[11px] text-slate-400">
                            ← {row.query}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        {stock.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {stock.sector} • {stock.market}
                      </div>
                    </div>
                    <VerdictBadge tier={tier!} labels={t} />
                  </div>

                  {/* Ethical & borderline advisory badges */}
                  <EthicalFlagBadges
                    flags={ethicalFlags}
                    locale={locale}
                    compact
                  />

                  {/* 3 financial ratio pills */}
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-950/80 p-2">
                      <div className="text-[10px] text-slate-400">
                        {t.colRevenue}
                      </div>
                      <div
                        className={`mt-0.5 font-mono text-xs font-semibold ${
                          result!.checks.nonCompliantRevenue
                            ? "text-emerald-300"
                            : "text-rose-400"
                        }`}
                      >
                        {stock.nonCompliantRevenuePct.toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 p-2">
                      <div className="text-[10px] text-slate-400">
                        {t.colDebt}
                      </div>
                      <div
                        className={`mt-0.5 font-mono text-xs font-semibold ${
                          result!.checks.debtRatio
                            ? "text-emerald-300"
                            : "text-rose-400"
                        }`}
                      >
                        {result!.ratios.debtPct !== null
                          ? `${result!.ratios.debtPct.toFixed(1)}%`
                          : "N/A"}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 p-2">
                      <div className="text-[10px] text-slate-400">
                        {t.colDeposits}
                      </div>
                      <div
                        className={`mt-0.5 font-mono text-xs font-semibold ${
                          result!.checks.depositRatio
                            ? "text-emerald-300"
                            : "text-rose-400"
                        }`}
                      >
                        {result!.ratios.depositPct !== null
                          ? `${result!.ratios.depositPct.toFixed(1)}%`
                          : "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      href={`/stock/${encodeURIComponent(stock.ticker)}`}
                      className="flex-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-700 py-1.5 text-center text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                    >
                      {t.viewDetails}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(stock)}
                      className={`flex-1 whitespace-nowrap shrink-0 rounded-lg border py-1.5 text-xs font-medium transition ${
                        saved
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : "border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      {saved ? t.inWatchlist : t.addWatchlist}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

// Small helper component for the color-coded Shariah verdict pill
function VerdictBadge({
  tier,
  labels,
}: {
  tier: VerdictTier;
  labels: (typeof BULK_LABELS)[Locale];
}) {
  if (tier === "halal") {
    return (
      <span className="inline-flex whitespace-nowrap shrink-0 items-center rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
        ✓ {labels.halal}
      </span>
    );
  }
  if (tier === "doubtful") {
    return (
      <span
        title={labels.ratioWarning}
        className="inline-flex whitespace-nowrap shrink-0 items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300"
      >
        ⚠ {labels.doubtful}
      </span>
    );
  }
  return (
    <span
      title={labels.coreBusinessFail}
      className="inline-flex whitespace-nowrap shrink-0 items-center rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300"
    >
      ✕ {labels.nonCompliant}
    </span>
  );
}
