import type { Stock } from "@/data/stocks";

// Shariah screening threshold constants (default AAOIFI baseline, in percent)
// Kept exported for backward compatibility with existing callers.
export const MAX_NON_COMPLIANT_REVENUE = 5;
export const MAX_DEBT_RATIO = 30;
export const MAX_DEPOSIT_RATIO = 30;

// Supported Shariah screening standards
export type ShariahStandard = "AAOIFI" | "DJIM" | "FTSE" | "STRICT";

// Threshold configuration for a single Shariah standard
export interface ShariahStandardConfig {
  id: ShariahStandard;
  label: string;
  shortLabel: string;
  denominator: "marketCap" | "totalAssets";
  maxNonCompliantRevenue: number;
  maxDebtRatio: number;
  maxDepositRatio: number;
  maxReceivablesAndCashRatio?: number;
}

// Configuration map of all supported Shariah screening standards
export const SHARIAH_STANDARDS: Record<ShariahStandard, ShariahStandardConfig> = {
  AAOIFI: {
    id: "AAOIFI",
    label: "AAOIFI (<30%)",
    shortLabel: "AAOIFI",
    denominator: "marketCap",
    maxNonCompliantRevenue: 5,
    maxDebtRatio: 30,
    maxDepositRatio: 30,
  },
  DJIM: {
    id: "DJIM",
    label: "DJIM (<33%)",
    shortLabel: "DJIM",
    denominator: "marketCap",
    maxNonCompliantRevenue: 5,
    maxDebtRatio: 33,
    maxDepositRatio: 33,
  },
  FTSE: {
    id: "FTSE",
    label: "FTSE (Assets)",
    shortLabel: "FTSE",
    denominator: "totalAssets",
    maxNonCompliantRevenue: 5,
    maxDebtRatio: 33.33,
    maxDepositRatio: 33.33,
    maxReceivablesAndCashRatio: 50,
  },
  STRICT: {
    id: "STRICT",
    label: "Strict (0%)",
    shortLabel: "Strict",
    denominator: "marketCap",
    maxNonCompliantRevenue: 0,
    maxDebtRatio: 0,
    maxDepositRatio: 0,
  },
};

// Ordered list for rendering the segmented standard switcher UI
export const SHARIAH_STANDARD_LIST: ShariahStandard[] = [
  "AAOIFI",
  "DJIM",
  "FTSE",
  "STRICT",
];

// Formats a threshold for display: "0%" for Strict, "< 30%" / "< 33%" / "< 5%" otherwise
export function formatLimitLabel(limit: number): string {
  return limit === 0 ? "0%" : `< ${limit}%`;
}

// Union type: a stock's computed status can only be one of these two strings
export type ShariahStatus = "Halal" | "Not Halal";

// Shape of the individual pass/fail checks
export interface ShariahChecks {
  coreBusiness: boolean;
  nonCompliantRevenue: boolean;
  debtRatio: boolean;
  depositRatio: boolean;
  // Evaluated under FTSE when receivables + cash / totalAssets data is available
  receivablesAndCashRatio?: boolean;
}

// Active ratio values evaluated under the selected standard (null = N/A)
export interface ScreeningRatios {
  debtPct: number | null;
  depositPct: number | null;
  receivablesAndCashPct: number | null;
}

// Shape of the full result returned by screenStock()
export interface ScreeningResult {
  status: ShariahStatus;
  checks: ShariahChecks;
  ratios: ScreeningRatios;
  standard: ShariahStandard;
  thresholds: ShariahStandardConfig;
}

// Helper: evaluates whether a ratio passes under the given limit.
// Strict (0%) requires <= 0; standard thresholds require strictly less than (<).
function passesLimit(value: number, limit: number): boolean {
  return limit === 0 ? value <= 0 : value < limit;
}

// A pure TypeScript function: takes a `stock` and optional `standard` (default "AAOIFI")
// and returns a ScreeningResult with active thresholds and evaluated ratios for display.
export function screenStock(
  stock: Stock,
  standard: ShariahStandard = "AAOIFI"
): ScreeningResult {
  const thresholds = SHARIAH_STANDARDS[standard];
  const useAssets = thresholds.denominator === "totalAssets";

  const debtPct = useAssets
    ? stock.debtToTotalAssetsPct ?? null
    : stock.debtToMarketCapPct;
  const depositPct = useAssets
    ? stock.cashAndDepositsToTotalAssetsPct ?? null
    : stock.interestDepositsToMarketCapPct;
  const receivablesAndCashPct = useAssets
    ? stock.receivablesAndCashToTotalAssetsPct ?? null
    : null;

  const receivablesAndCashRatio =
    useAssets &&
    thresholds.maxReceivablesAndCashRatio !== undefined &&
    receivablesAndCashPct !== null
      ? passesLimit(receivablesAndCashPct, thresholds.maxReceivablesAndCashRatio)
      : undefined;

  // Each check evaluates to a boolean (true = pass, false = fail).
  // Under FTSE, missing Total Assets (null) does not pass debt/deposit checks.
  const checks: ShariahChecks = {
    coreBusiness: stock.coreBusinessHalal,
    nonCompliantRevenue: passesLimit(
      stock.nonCompliantRevenuePct,
      thresholds.maxNonCompliantRevenue
    ),
    debtRatio:
      debtPct !== null ? passesLimit(debtPct, thresholds.maxDebtRatio) : false,
    depositRatio:
      depositPct !== null
        ? passesLimit(depositPct, thresholds.maxDepositRatio)
        : false,
    ...(receivablesAndCashRatio !== undefined
      ? { receivablesAndCashRatio }
      : {}),
  };

  // All applicable checks must pass for the stock to be Halal
  const isHalal =
    checks.coreBusiness &&
    checks.nonCompliantRevenue &&
    checks.debtRatio &&
    checks.depositRatio &&
    (checks.receivablesAndCashRatio ?? true);

  // Ternary operator: if isHalal is true, return "Halal", otherwise "Not Halal"
  const status: ShariahStatus = isHalal ? "Halal" : "Not Halal";

  return {
    status,
    checks,
    ratios: { debtPct, depositPct, receivablesAndCashPct },
    standard,
    thresholds,
  };
}
