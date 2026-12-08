import type { Stock } from "@/data/stocks";

// Shariah screening threshold constants (in percent)
// A stock must stay strictly below (<) each limit to pass.
export const MAX_NON_COMPLIANT_REVENUE = 5;
export const MAX_DEBT_RATIO = 30;
export const MAX_DEPOSIT_RATIO = 30;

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
}

// A pure TypeScript function: takes a `stock` parameter and returns a ScreeningResult.
// "Pure" means it only depends on its input and never modifies outside data.
export function screenStock(stock: Stock): ScreeningResult {
  // Each check evaluates to a boolean (true = pass, false = fail)
  const checks: ShariahChecks = {
    coreBusiness: stock.coreBusinessHalal,
    nonCompliantRevenue: stock.nonCompliantRevenuePct < MAX_NON_COMPLIANT_REVENUE,
    debtRatio: stock.debtToMarketCapPct < MAX_DEBT_RATIO,
    depositRatio: stock.interestDepositsToMarketCapPct < MAX_DEPOSIT_RATIO,
  };

  // The && (AND) operator returns true ONLY when all 4 checks are true
  const isHalal =
    checks.coreBusiness &&
    checks.nonCompliantRevenue &&
    checks.debtRatio &&
    checks.depositRatio;

  // Ternary operator: if isHalal is true, return "Halal", otherwise "Not Halal"
  const status: ShariahStatus = isHalal ? "Halal" : "Not Halal";

  return { status, checks };
}
