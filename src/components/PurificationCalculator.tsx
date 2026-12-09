"use client";

import { useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

interface PurificationCalculatorProps {
  // Pre-filled with the stock's estimated non-compliant revenue %
  defaultNonCompliantPct: number;
  // Active UI language
  locale: Locale;
}

export default function PurificationCalculator({
  defaultNonCompliantPct,
  locale,
}: PurificationCalculatorProps) {
  const t = TRANSLATIONS[locale];
  // Controls whether the calculator section is expanded or collapsed
  const [isOpen, setIsOpen] = useState(false);

  // Store inputs as strings so the user can clear or type decimals smoothly
  const [dividendsInput, setDividendsInput] = useState("");
  const [nonCompliantPctInput, setNonCompliantPctInput] = useState(
    defaultNonCompliantPct.toString()
  );

  // Safely parse numeric inputs (fallback to 0 if empty or negative)
  const dividends = Math.max(0, parseFloat(dividendsInput) || 0);
  const nonCompliantPct = Math.max(0, parseFloat(nonCompliantPctInput) || 0);

  // Tathir formula: Dividends Received × (Non-Compliant Revenue % / 100)
  const purificationAmount = dividends * (nonCompliantPct / 100);

  return (
    <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60">
      {/* Collapsible header button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between px-4 py-3 text-start text-sm font-medium text-slate-200 transition hover:text-white"
      >
        <span>{t.purificationTitle}</span>
        <span className="text-xs text-slate-400">
          {isOpen ? t.purificationHide : t.purificationShow}
        </span>
      </button>

      {/* Collapsible body */}
      {isOpen && (
        <div className="border-t border-slate-800 px-4 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Input 1: Dividends Received */}
            <label className="block">
              <span className="text-xs font-medium text-slate-400">
                {t.purificationDividendsLabel}
              </span>
              <input
                type="number"
                dir="ltr"
                min="0"
                step="0.01"
                value={dividendsInput}
                onChange={(e) => setDividendsInput(e.target.value)}
                placeholder="0.00"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
              />
            </label>

            {/* Input 2: Non-Compliant Revenue % (editable for 10-K verification) */}
            <label className="block">
              <span className="text-xs font-medium text-slate-400">
                {t.purificationNonCompliantPctLabel}
              </span>
              <input
                type="number"
                dir="ltr"
                min="0"
                max="100"
                step="0.1"
                value={nonCompliantPctInput}
                onChange={(e) => setNonCompliantPctInput(e.target.value)}
                placeholder="0.0"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
              />
            </label>
          </div>

          {/* Highlighted purification result */}
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-emerald-300">
                {t.purificationAmountLabel}
              </span>
              <span dir="ltr" className="font-mono text-base font-bold text-emerald-300">
                {purificationAmount.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {t.purificationExplanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
