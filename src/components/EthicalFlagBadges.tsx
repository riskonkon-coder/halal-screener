"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import {
  ETHICAL_FLAGS_DISCLAIMER,
  type EthicalFlag,
  type EthicalFlagSeverity,
} from "@/lib/ethicalFlags";

// Color classes for each flag severity level
const BADGE_STYLES: Record<EthicalFlagSeverity, string> = {
  amber:
    "border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
  sky: "border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
};

const PANEL_STYLES: Record<EthicalFlagSeverity, string> = {
  amber: "border-amber-500/30 bg-amber-950/30 text-amber-100",
  sky: "border-sky-500/30 bg-sky-950/30 text-sky-100",
  rose: "border-rose-500/30 bg-rose-950/30 text-rose-100",
};

interface EthicalFlagBadgesProps {
  flags: EthicalFlag[];
  locale: Locale;
  // Compact mode uses tighter padding for tables and comparison cards
  compact?: boolean;
}

export default function EthicalFlagBadges({
  flags,
  locale,
  compact = false,
}: EthicalFlagBadgesProps) {
  // Track which flag's explanation box is currently expanded (null = collapsed)
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (flags.length === 0) return null;

  const activeFlag = flags.find((f) => f.id === expandedId) ?? null;

  return (
    <div className={compact ? "mt-1.5" : "mt-3"}>
      {/* Clickable advisory pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {flags.map((flag) => {
          const isOpen = expandedId === flag.id;
          return (
            <button
              key={flag.id}
              type="button"
              onClick={(e) => {
                // Prevent triggering parent card clicks when inside clickable containers
                e.stopPropagation();
                setExpandedId(isOpen ? null : flag.id);
              }}
              aria-expanded={isOpen}
              title={flag.explanation[locale]}
              className={`inline-flex items-center gap-1 rounded-full border font-medium transition ${
                compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
              } ${BADGE_STYLES[flag.severity]}`}
            >
              <span aria-hidden="true">⚠</span>
              <span>{flag.label[locale]}</span>
              <span
                aria-hidden="true"
                className="opacity-75 text-[10px]"
              >
                {isOpen ? "▴" : "ⓘ"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expandable info box explaining why the flag is shown + 3-language disclaimer */}
      {activeFlag && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`mt-2 rounded-xl border p-3 text-xs leading-relaxed ${
            PANEL_STYLES[activeFlag.severity]
          }`}
        >
          <p className="font-semibold">{activeFlag.label[locale]}</p>
          <p className="mt-1 opacity-90">{activeFlag.explanation[locale]}</p>
          <p className="mt-2 border-t border-white/10 pt-2 text-[11px] opacity-75">
            {ETHICAL_FLAGS_DISCLAIMER[locale]}
          </p>
        </div>
      )}
    </div>
  );
}
