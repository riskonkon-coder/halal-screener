import {
  MAX_DEBT_RATIO,
  MAX_DEPOSIT_RATIO,
  MAX_NON_COMPLIANT_REVENUE,
} from "@/lib/shariah";

export default function MethodologyFooter() {
  return (
    <footer className="mt-16 border-t border-slate-800 pt-8 text-xs text-slate-400">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* AAOIFI Standard 21 Methodology Summary */}
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Screening Methodology (AAOIFI Standard 21)
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-slate-400">
            <li>
              <span className="font-medium text-emerald-400">
                &lt; {MAX_NON_COMPLIANT_REVENUE}%
              </span>{" "}
              Non-compliant revenue from prohibited business activities
            </li>
            <li>
              <span className="font-medium text-emerald-400">
                &lt; {MAX_DEBT_RATIO}%
              </span>{" "}
              Interest-bearing debt relative to Market Cap
            </li>
            <li>
              <span className="font-medium text-emerald-400">
                &lt; {MAX_DEPOSIT_RATIO}%
              </span>{" "}
              Interest-bearing deposits relative to Market Cap
            </li>
          </ul>
          <p className="mt-3 text-slate-500">
            Financial figures for international equities are automatically normalized using live FX currency conversion.
          </p>
        </div>

        {/* Data Source & Verification Disclaimer */}
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-4">
          <h3 className="text-sm font-semibold text-slate-200">
            Disclaimer &amp; Data Notes
          </h3>
          <p className="mt-2 leading-relaxed text-slate-400">
            Live screening uses Yahoo Finance{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
              totalCash
            </code>{" "}
            as a conservative proxy for interest-bearing deposits. This tool is for informational purposes only and is not financial or religious advice. Always verify official 10-K filings and financial statement notes—especially to distinguish conventional deposits from Shariah-compliant Islamic-bank deposits.
          </p>
        </div>
      </div>
    </footer>
  );
}
