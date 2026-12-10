"use client";

import { useState } from "react";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

interface FeatureVoteCardProps {
  locale: Locale;
}

// Stable canonical keys saved to `public.feature_feedback.selected_feature`
type FeatureOptionValue =
  | "LINE Status Alerts"
  | "Thai SET Full Screening"
  | "Zakat & Tathir PDF Report";

export default function FeatureVoteCard({ locale }: FeatureVoteCardProps) {
  const t = TRANSLATIONS[locale];

  const [selectedFeature, setSelectedFeature] =
    useState<FeatureOptionValue | null>(null);
  const [comment, setComment] = useState("");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options: { value: FeatureOptionValue; label: string }[] = [
    { value: "LINE Status Alerts", label: t.feedbackOptionLineAlerts },
    { value: "Thai SET Full Screening", label: t.feedbackOptionThaiSet },
    { value: "Zakat & Tathir PDF Report", label: t.feedbackOptionZakatPdf },
  ];

  // Submits the user's vote to POST /api/feedback
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedFeature) {
      setError(t.feedbackErrorSelect);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selected_feature: selectedFeature,
          comment: comment.trim(),
          contact: contact.trim(),
          lang: locale,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error || t.feedbackErrorGeneric);
        return;
      }

      setSubmitted(true);
    } catch {
      setError(t.feedbackErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            {t.feedbackBadge}
          </span>
          <h2 className="mt-2 text-base font-semibold text-white">
            {t.feedbackTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{t.feedbackSubtitle}</p>
        </div>
      </div>

      {submitted ? (
        // Instant thank-you confirmation state
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-sm font-semibold text-emerald-300">
            ✓ {t.feedbackThankYouTitle}
          </p>
          <p className="mt-1 text-xs text-slate-300">{t.feedbackThankYouDesc}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {/* 3 quick-select pill buttons */}
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const isSelected = selectedFeature === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setSelectedFeature(option.value);
                    if (error) setError(null);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-sm"
                      : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500 hover:text-white"
                  }`}
                >
                  {isSelected ? `✓ ${option.label}` : option.label}
                </button>
              );
            })}
          </div>

          {/* Optional short comment + contact (email or LINE) + Submit Vote */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              placeholder={t.feedbackCommentPlaceholder}
              className="rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none sm:col-span-5"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              maxLength={120}
              placeholder={t.feedbackContactPlaceholder}
              className="rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none sm:col-span-4"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-3"
            >
              {submitting ? t.feedbackSubmitting : t.feedbackSubmitButton}
            </button>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}
        </form>
      )}
    </section>
  );
}
