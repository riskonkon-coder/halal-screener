import type { Stock } from "@/data/stocks";

// Shariah screening threshold constants (default AAOIFI baseline, in percent)
// Kept exported for backward compatibility with existing callers.
export const MAX_NON_COMPLIANT_REVENUE = 5;
export const MAX_DEBT_RATIO = 30;
export const MAX_DEPOSIT_RATIO = 30;

// Supported Shariah screening standards
export type ShariahStandard = "AAOIFI" | "DJIM" | "STRICT";

// Threshold configuration for a single Shariah standard
export interface ShariahStandardConfig {
  id: ShariahStandard;
  label: string;
  shortLabel: string;
  maxNonCompliantRevenue: number;
  maxDebtRatio: number;
  maxDepositRatio: number;
}

// Configuration map of all supported Shariah screening standards
export const SHARIAH_STANDARDS: Record<ShariahStandard, ShariahStandardConfig> = {
  AAOIFI: {
    id: "AAOIFI",
    label: "AAOIFI (<30%)",
    shortLabel: "AAOIFI",
    maxNonCompliantRevenue: 5,
    maxDebtRatio: 30,
    maxDepositRatio: 30,
  },
  DJIM: {
    id: "DJIM",
    label: "DJIM (<33%)",
    shortLabel: "DJIM",
    maxNonCompliantRevenue: 5,
    maxDebtRatio: 33,
    maxDepositRatio: 33,
  },
  STRICT: {
    id: "STRICT",
    label: "Strict (0%)",
    shortLabel: "Strict",
    maxNonCompliantRevenue: 0,
    maxDebtRatio: 0,
    maxDepositRatio: 0,
  },
};

// Ordered list for rendering the segmented standard switcher UI
export const SHARIAH_STANDARD_LIST: ShariahStandard[] = [
  "AAOIFI",
  "DJIM",
  "STRICT",
];

// Formats a threshold for display: "0%" for Strict, "< 30%" / "< 33%" / "< 5%" otherwise
export function formatLimitLabel(limit: number): string {
  return limit === 0 ? "0%" : `< ${limit}%`;
}

// Union type: a stock's computed status can only be one of these two strings
export type ShariahStatus = "Halal" | "Not Halal";

// Shape of the 4 individual pass/fail checks
export interface ShariahChecks {
  coreBusiness: boolean;
  nonCompliantRevenue: boolean;
  debtRatio: boolean;
  depositRatio: boolean;
}

// Shape of the full result returned by screenStock()
export interface ScreeningResult {
  status: ShariahStatus;
  checks: ShariahChecks;
  standard: ShariahStandard;
  thresholds: ShariahStandardConfig;
}

// Helper: evaluates whether a ratio passes under the given limit.
// Strict (0%) requires <= 0; standard thresholds require strictly less than (<).
function passesLimit(value: number, limit: number): boolean {
  return limit === 0 ? value <= 0 : value < limit;
}

// A pure TypeScript function: takes a `stock` and optional `standard` (default "AAOIFI")
// and returns a ScreeningResult with active thresholds for display.
export function screenStock(
  stock: Stock,
  standard: ShariahStandard = "AAOIFI"
): ScreeningResult {
  const thresholds = SHARIAH_STANDARDS[standard];

  // Each check evaluates to a boolean (true = pass, false = fail)
  const checks: ShariahChecks = {
    coreBusiness: stock.coreBusinessHalal,
    nonCompliantRevenue: passesLimit(
      stock.nonCompliantRevenuePct,
      thresholds.maxNonCompliantRevenue
    ),
    debtRatio: passesLimit(stock.debtToMarketCapPct, thresholds.maxDebtRatio),
    depositRatio: passesLimit(
      stock.interestDepositsToMarketCapPct,
      thresholds.maxDepositRatio
    ),
  };

  // The && (AND) operator returns true ONLY when all 4 checks are true
  const isHalal =
    checks.coreBusiness &&
    checks.nonCompliantRevenue &&
    checks.debtRatio &&
    checks.depositRatio;

  // Ternary operator: if isHalal is true, return "Halal", otherwise "Not Halal"
  const status: ShariahStatus = isHalal ? "Halal" : "Not Halal";

  return { status, checks, standard, thresholds };
}
