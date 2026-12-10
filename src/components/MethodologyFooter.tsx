import {
  MAX_DEBT_RATIO,
  MAX_DEPOSIT_RATIO,
  MAX_NON_COMPLIANT_REVENUE,
} from "@/lib/shariah";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

interface MethodologyFooterProps {
  locale: Locale;
  onOpenGuide?: () => void;
}

export default function MethodologyFooter({
  locale,
  onOpenGuide,
}: MethodologyFooterProps) {
  const t = TRANSLATIONS[locale];

  return (
    <footer className="mt-16 border-t border-slate-800 pt-8 text-xs text-slate-400">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* AAOIFI Standard 21 Methodology Summary */}
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            {t.footerMethodologyTitle}
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-slate-400">
            <li>
              <span dir="ltr" className="inline-block font-medium text-emerald-400">
                &lt; {MAX_NON_COMPLIANT_REVENUE}%
              </span>{" "}
              {t.footerRuleRevenue}
            </li>
            <li>
              <span dir="ltr" className="inline-block font-medium text-emerald-400">
                &lt; {MAX_DEBT_RATIO}%
              </span>{" "}
              {t.footerRuleDebt}
            </li>
            <li>
              <span dir="ltr" className="inline-block font-medium text-emerald-400">
                &lt; {MAX_DEPOSIT_RATIO}%
              </span>{" "}
              {t.footerRuleDeposits}
            </li>
          </ul>
          <p className="mt-3 text-slate-500">{t.footerFxNote}</p>
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-500/20"
            >
              <span aria-hidden="true">📖</span>
              <span>{t.footerGuideButton}</span>
            </button>
          )}
        </div>

        {/* Data Source & Verification Disclaimer */}
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-4">
          <h3 className="text-sm font-semibold text-slate-200">
            {t.footerDisclaimerTitle}
          </h3>
          <p className="mt-2 leading-relaxed text-slate-400">
            {t.footerDisclaimerBeforeCode}{" "}
            <code
              dir="ltr"
              className="inline-block rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300"
            >
              totalCash
            </code>{" "}
            {t.footerDisclaimerAfterCode}
          </p>
        </div>
      </div>

      {/* Subtle Mizan Invest brand bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-4 text-[11px] text-slate-500">
        <span className="font-medium text-slate-400">Mizan Invest</span>
        <span>AAOIFI • DJIM • Strict Shariah Screening</span>
      </div>
    </footer>
  );
}
