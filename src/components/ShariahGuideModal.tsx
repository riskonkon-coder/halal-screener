"use client";

import { useEffect, useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

type GuideTab = "principles" | "standards" | "purification" | "transparency";

interface ShariahGuideModalProps {
  locale: Locale;
  onClose: () => void;
}

export default function ShariahGuideModal({
  locale,
  onClose,
}: ShariahGuideModalProps) {
  // Active educational tab inside the modal
  const [activeTab, setActiveTab] = useState<GuideTab>("principles");

  const guide = TRANSLATIONS[locale].shariahGuide;
  const isRtl = locale === "ar";

  // Allow closing the modal with the Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const tabItems: { id: GuideTab; label: string }[] = [
    { id: "principles", label: guide.tabs.principles },
    { id: "standards", label: guide.tabs.standards },
    { id: "purification", label: guide.tabs.purification },
    { id: "transparency", label: guide.tabs.transparency },
  ];

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={guide.modalTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      {/* Modal panel — stopPropagation prevents backdrop click from firing inside */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Sticky modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">
              {guide.modalTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{guide.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={guide.closeAria}
            className="shrink-0 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:border-slate-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* 4-Tab navigation bar */}
        <div
          role="tablist"
          className="flex flex-wrap gap-1.5 border-b border-slate-800 bg-slate-950/50 px-5 py-3 sm:px-6"
        >
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable body for the active tab */}
        <div className="overflow-y-auto px-5 py-5 text-xs leading-relaxed text-slate-300 sm:px-6 sm:text-sm">
          {/* TAB 1: Core Islamic Principles & Dalil */}
          {activeTab === "principles" && (
            <div className="space-y-5">
              {/* 1. Sharikah */}
              <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <h3 className="text-sm font-semibold text-emerald-300">
                  {guide.principles.sharikahTitle}
                </h3>
                <p className="mt-2 text-slate-300">
                  {guide.principles.sharikahBody}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {guide.principles.sharikahRef}
                </p>
              </section>

              {/* 2. Three classifications */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-semibold text-white">
                  {guide.principles.classesTitle}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5">
                    <h4 className="text-xs font-semibold text-rose-300">
                      {guide.principles.class1Title}
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {guide.principles.class1Body}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                    <h4 className="text-xs font-semibold text-emerald-300">
                      {guide.principles.class2Title}
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {guide.principles.class2Body}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                    <h4 className="text-xs font-semibold text-amber-300">
                      {guide.principles.class3Title}
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {guide.principles.class3Body}
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. Scholarly Ikhtilaf */}
              <section className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {guide.principles.ikhtilafTitle}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {guide.principles.ikhtilafIntro}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <h4 className="text-xs font-semibold text-amber-300">
                      {guide.principles.strictViewTitle}
                    </h4>
                    <p className="mt-1 text-[11px] font-medium text-slate-400">
                      {guide.principles.strictViewScholars}
                    </p>
                    <p className="mt-2 text-xs text-slate-300">
                      {guide.principles.strictViewBody}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <h4 className="text-xs font-semibold text-emerald-300">
                      {guide.principles.conditionalViewTitle}
                    </h4>
                    <p className="mt-1 text-[11px] font-medium text-slate-400">
                      {guide.principles.conditionalViewScholars}
                    </p>
                    <p className="mt-2 text-xs text-slate-300">
                      {guide.principles.conditionalViewBody}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Comparison of the 3 Screening Standards */}
          {activeTab === "standards" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">{guide.standards.intro}</p>

              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-200">
                      <th className="px-3.5 py-2.5 text-start font-semibold">
                        {guide.standards.colMetric}
                      </th>
                      <th className="px-3.5 py-2.5 text-start font-semibold text-emerald-300">
                        {guide.standards.colAaoifi}
                      </th>
                      <th className="px-3.5 py-2.5 text-start font-semibold text-sky-300">
                        {guide.standards.colDjim}
                      </th>
                      <th className="px-3.5 py-2.5 text-start font-semibold text-amber-300">
                        {guide.standards.colStrict}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                    <tr>
                      <td className="px-3.5 py-2.5 font-medium text-slate-200">
                        {guide.standards.rowRevenue}
                      </td>
                      <td className="px-3.5 py-2.5">{guide.standards.aaoifiRevenue}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.djimRevenue}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.strictRevenue}</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-medium text-slate-200">
                        {guide.standards.rowDebt}
                      </td>
                      <td className="px-3.5 py-2.5">{guide.standards.aaoifiDebt}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.djimDebt}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.strictDebt}</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-medium text-slate-200">
                        {guide.standards.rowDeposits}
                      </td>
                      <td className="px-3.5 py-2.5">{guide.standards.aaoifiDeposits}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.djimDeposits}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.strictDeposits}</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-medium text-slate-200">
                        {guide.standards.rowDenominator}
                      </td>
                      <td className="px-3.5 py-2.5">{guide.standards.aaoifiDenom}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.djimDenom}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.strictDenom}</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-medium text-slate-200">
                        {guide.standards.rowSuitedFor}
                      </td>
                      <td className="px-3.5 py-2.5">{guide.standards.aaoifiSuited}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.djimSuited}</td>
                      <td className="px-3.5 py-2.5">{guide.standards.strictSuited}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Purification / Tathir Rules */}
          {activeTab === "purification" && (
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <h3 className="text-sm font-semibold text-emerald-300">
                  {guide.purification.whyTitle}
                </h3>
                <p className="mt-2 text-slate-300">
                  {guide.purification.whyBody}
                </p>
              </section>

              <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <h3 className="text-sm font-semibold text-white">
                  {guide.purification.formulaTitle}
                </h3>
                <p className="mt-2 rounded-lg bg-slate-950/80 px-3.5 py-2.5 font-mono text-xs font-semibold text-emerald-300">
                  {guide.purification.formulaText}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {guide.purification.formulaNote}
                </p>
              </section>

              <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <h3 className="text-sm font-semibold text-white">
                  {guide.purification.spendingTitle}
                </h3>
                <p className="mt-2 text-slate-300">
                  {guide.purification.spendingBody}
                </p>
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                  {guide.purification.warningNote}
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: Data Transparency & Limitations */}
          {activeTab === "transparency" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">{guide.transparency.intro}</p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold text-emerald-300">
                    {guide.transparency.debtTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-300">
                    {guide.transparency.debtBody}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold text-amber-300">
                    {guide.transparency.cashTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-300">
                    {guide.transparency.cashBody}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 sm:col-span-2">
                  <h3 className="text-xs font-semibold text-sky-300">
                    {guide.transparency.sectorTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-300">
                    {guide.transparency.sectorBody}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <h3 className="text-xs font-semibold text-emerald-300">
                  {guide.transparency.verifyTitle}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300">
                  {guide.transparency.verifyBody}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
