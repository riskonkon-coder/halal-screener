// Multi-asset Portfolio & P&L calculation helpers (Stocks + Crypto)

export type AssetType = "stock" | "crypto";
export type TransactionSide = "buy" | "sell";
export type PortfolioCurrency = "THB" | "USD";
export type AssetClass = "thai_stock" | "global_stock" | "crypto";

export interface PortfolioTransaction {
  id: string;
  assetType: AssetType;
  symbol: string; // e.g., "AAPL", "PTT.BK", "BTC"
  name: string; // e.g., "Apple Inc.", "PTT PCL", "Bitcoin"
  side: TransactionSide;
  date: string; // YYYY-MM-DD
  quantity: number;
  pricePerUnit: number;
  currency: PortfolioCurrency;
  fee: number;
  notes?: string;
}

// Allowlisted cryptocurrencies for quick selection in the UI
export const SUPPORTED_CRYPTOS: { symbol: string; name: string }[] = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "BNB", name: "BNB" },
  { symbol: "XRP", name: "XRP" },
  { symbol: "ADA", name: "Cardano" },
  { symbol: "DOGE", name: "Dogecoin" },
  { symbol: "USDT", name: "Tether" },
];

export const TRANSACTIONS_STORAGE_KEY = "halal-screener-transactions";
export const ZAKAT_HISTORY_STORAGE_KEY = "halal-screener-zakat-history";

// Record of a completed Zakat payment for a holding (resets its 354-day Hawl cycle)
export interface ZakatPaymentRecord {
  id: string;
  holdingKey: string; // e.g., "stock:AAPL" or "crypto:BTC"
  symbol: string;
  name: string;
  paidDate: string; // YYYY-MM-DD
  marketValueAtPayment: number;
  zakatAmount: number; // 2.5% of marketValueAtPayment
  currency: PortfolioCurrency;
}

// Hijri lunar year constants for Hawl tracking
export const HAWL_DAYS = 354;
export const HAWL_APPROACHING_DAYS = 324; // Within 30 days of completing Hawl

export type HawlStatus = "holding" | "approaching" | "complete";

export interface HawlInfo {
  daysHeld: number;
  progressPct: number; // 0-100
  status: HawlStatus;
  completionDate: string | null; // Estimated YYYY-MM-DD (firstBuyDate + 354 days)
}

export type ZakatSyncScope = "hawl_complete" | "all";

export interface ZakatSyncStockItem {
  symbol: string;
  name: string;
  marketValue: number; // Converted into ZakatSyncPayload.currency
}

export interface ZakatSyncPayload {
  currency: PortfolioCurrency;
  usdToThb: number;
  scope: ZakatSyncScope;
  stocks: ZakatSyncStockItem[];
  cryptoTotal: number; // Converted into ZakatSyncPayload.currency
  syncedAt: string;
}

export interface LivePriceEntry {
  priceUsd?: number;
  priceThb?: number;
}

export interface ComputedHolding {
  key: string; // `${assetType}:${symbol}`
  assetType: AssetType;
  assetClass: AssetClass;
  symbol: string;
  name: string;
  nativeCurrency: PortfolioCurrency;
  currentQty: number;
  avgBuyPrice: number; // in displayCurrency
  currentPrice: number; // in displayCurrency
  hasLivePrice: boolean;
  costBasis: number; // in displayCurrency
  marketValue: number; // in displayCurrency
  unrealizedPnl: number; // in displayCurrency
  unrealizedPnlPct: number;
  realizedPnl: number; // in displayCurrency
  firstBuyDate: string | null;
  lastZakatPaidDate?: string; // YYYY-MM-DD when Zakat was last marked paid
  holdingDays: number;
  hawl: HawlInfo;
}

export interface AllocationSlice {
  id: string;
  label: string;
  value: number;
  pct: number;
  colorClass: string;
  colorHex: string; // Hex color used by SVG Donut Chart strokes
}

export interface PortfolioSummary {
  holdings: ComputedHolding[];
  totalValue: number;
  totalCostBasis: number;
  totalUnrealizedPnl: number;
  totalUnrealizedPnlPct: number;
  totalRealizedPnl: number;
  classAllocation: AllocationSlice[];
  holdingAllocation: AllocationSlice[];
}

// Classifies an asset into Thai Stocks (.BK), Global Stocks, or Crypto
export function getAssetClass(assetType: AssetType, symbol: string): AssetClass {
  if (assetType === "crypto") return "crypto";
  if (symbol.trim().toUpperCase().endsWith(".BK")) return "thai_stock";
  return "global_stock";
}

// Converts an amount between THB and USD using the live USD/THB FX rate
export function convertCurrency(
  amount: number,
  from: PortfolioCurrency,
  to: PortfolioCurrency,
  usdToThb: number
): number {
  if (from === to) return amount;
  const rate = usdToThb > 0 ? usdToThb : 34.5;
  return from === "USD" ? amount * rate : amount / rate;
}

// Calculates days elapsed between a YYYY-MM-DD date string and today
export function computeHoldingDays(dateStr: string | null): number {
  if (!dateStr) return 0;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 0;
  const diffMs = Date.now() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

// Computes 354-day Hijri Hawl progress, status badge, and estimated completion date
export function computeHawlInfo(firstBuyDate: string | null): HawlInfo {
  const daysHeld = computeHoldingDays(firstBuyDate);
  const progressPct = Math.min(100, (daysHeld / HAWL_DAYS) * 100);
  const status: HawlStatus =
    daysHeld >= HAWL_DAYS
      ? "complete"
      : daysHeld >= HAWL_APPROACHING_DAYS
      ? "approaching"
      : "holding";

  let completionDate: string | null = null;
  if (firstBuyDate) {
    const start = new Date(`${firstBuyDate}T00:00:00`);
    if (!Number.isNaN(start.getTime())) {
      const target = new Date(start.getTime() + HAWL_DAYS * 24 * 60 * 60 * 1000);
      completionDate = target.toISOString().slice(0, 10);
    }
  }

  return { daysHeld, progressPct, status, completionDate };
}

// Validates an imported JSON array of transactions before saving
export function parseImportedTransactions(
  raw: unknown
): PortfolioTransaction[] | null {
  if (!Array.isArray(raw)) return null;
  const valid: PortfolioTransaction[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const assetType = obj.assetType;
    const side = obj.side;
    const currency = obj.currency;
    const symbol = typeof obj.symbol === "string" ? obj.symbol.trim().toUpperCase() : "";
    const name = typeof obj.name === "string" ? obj.name.trim() : symbol;
    const date = typeof obj.date === "string" ? obj.date.trim() : "";
    const quantity = Number(obj.quantity);
    const pricePerUnit = Number(obj.pricePerUnit);
    const fee = Number(obj.fee ?? 0);

    if (
      (assetType === "stock" || assetType === "crypto") &&
      (side === "buy" || side === "sell") &&
      (currency === "THB" || currency === "USD") &&
      symbol.length > 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      Number.isFinite(pricePerUnit) &&
      pricePerUnit >= 0 &&
      Number.isFinite(fee) &&
      fee >= 0
    ) {
      valid.push({
        id:
          typeof obj.id === "string" && obj.id.trim().length > 0
            ? obj.id
            : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        assetType,
        symbol,
        name: name || symbol,
        side,
        date,
        quantity,
        pricePerUnit,
        currency,
        fee,
        notes: typeof obj.notes === "string" ? obj.notes.slice(0, 200) : undefined,
      });
    }
  }

  return valid;
}

// Validates an imported JSON array of Zakat payment records
export function parseImportedZakatHistory(
  raw: unknown
): ZakatPaymentRecord[] {
  if (!Array.isArray(raw)) return [];
  const valid: ZakatPaymentRecord[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const holdingKey =
      typeof obj.holdingKey === "string" ? obj.holdingKey.trim() : "";
    const symbol =
      typeof obj.symbol === "string" ? obj.symbol.trim().toUpperCase() : "";
    const name = typeof obj.name === "string" ? obj.name.trim() : symbol;
    const paidDate =
      typeof obj.paidDate === "string" ? obj.paidDate.trim() : "";
    const marketValueAtPayment = Number(obj.marketValueAtPayment);
    const zakatAmount = Number(obj.zakatAmount);
    const currency = obj.currency;

    if (
      holdingKey.length > 0 &&
      symbol.length > 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(paidDate) &&
      Number.isFinite(marketValueAtPayment) &&
      marketValueAtPayment >= 0 &&
      Number.isFinite(zakatAmount) &&
      zakatAmount >= 0 &&
      (currency === "THB" || currency === "USD")
    ) {
      valid.push({
        id:
          typeof obj.id === "string" && obj.id.trim().length > 0
            ? obj.id
            : `zakat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        holdingKey,
        symbol,
        name: name || symbol,
        paidDate,
        marketValueAtPayment,
        zakatAmount,
        currency,
      });
    }
  }

  return valid;
}

// Parses either a legacy array of transactions or a v2 backup object with zakatHistory
export function parseImportedPortfolioBackup(raw: unknown): {
  transactions: PortfolioTransaction[];
  zakatHistory?: ZakatPaymentRecord[];
} | null {
  if (Array.isArray(raw)) {
    const transactions = parseImportedTransactions(raw);
    return transactions ? { transactions } : null;
  }

  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const transactions = parseImportedTransactions(obj.transactions);
    if (!transactions) return null;
    const zakatHistory = Array.isArray(obj.zakatHistory)
      ? parseImportedZakatHistory(obj.zakatHistory)
      : undefined;
    return { transactions, zakatHistory };
  }

  return null;
}

const HOLDING_COLORS: { cls: string; hex: string }[] = [
  { cls: "bg-emerald-500", hex: "#10b981" },
  { cls: "bg-sky-500", hex: "#0ea5e9" },
  { cls: "bg-amber-400", hex: "#fbbf24" },
  { cls: "bg-violet-500", hex: "#8b5cf6" },
  { cls: "bg-rose-500", hex: "#f43f5e" },
  { cls: "bg-teal-400", hex: "#2dd4bf" },
  { cls: "bg-indigo-400", hex: "#818cf8" },
  { cls: "bg-orange-400", hex: "#fb923c" },
];

// Computes per-asset holdings, unrealized/realized P&L, and asset allocation
export function computePortfolioSummary(
  transactions: PortfolioTransaction[],
  livePrices: Record<string, LivePriceEntry>,
  displayCurrency: PortfolioCurrency,
  usdToThb: number,
  lastZakatPaidDates: Record<string, string> = {}
): PortfolioSummary {
  // Sort chronologically so average-cost basis and realized P&L are accurate
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));

  interface Acc {
    assetType: AssetType;
    symbol: string;
    name: string;
    nativeCurrency: PortfolioCurrency;
    qty: number;
    costBasisDisplay: number;
    realizedPnlDisplay: number;
    lastTxPriceDisplay: number;
    firstBuyDate: string | null;
  }

  const byKey = new Map<string, Acc>();

  for (const tx of sorted) {
    const sym = tx.symbol.trim().toUpperCase();
    const key = `${tx.assetType}:${sym}`;
    let acc = byKey.get(key);

    if (!acc) {
      acc = {
        assetType: tx.assetType,
        symbol: sym,
        name: tx.name || sym,
        nativeCurrency: tx.currency,
        qty: 0,
        costBasisDisplay: 0,
        realizedPnlDisplay: 0,
        lastTxPriceDisplay: 0,
        firstBuyDate: null,
      };
      byKey.set(key, acc);
    }

    // Update latest display name if provided
    if (tx.name) acc.name = tx.name;

    const unitPriceDisplay = convertCurrency(
      tx.pricePerUnit,
      tx.currency,
      displayCurrency,
      usdToThb
    );
    const feeDisplay = convertCurrency(
      tx.fee || 0,
      tx.currency,
      displayCurrency,
      usdToThb
    );
    acc.lastTxPriceDisplay = unitPriceDisplay;

    if (tx.side === "buy") {
      if (!acc.firstBuyDate) acc.firstBuyDate = tx.date;
      acc.costBasisDisplay += tx.quantity * unitPriceDisplay + feeDisplay;
      acc.qty += tx.quantity;
    } else {
      // Sell transaction: realize P&L against current average cost basis
      const sellQty = Math.min(tx.quantity, acc.qty);
      const avgCost = acc.qty > 0 ? acc.costBasisDisplay / acc.qty : 0;
      const proceeds = tx.quantity * unitPriceDisplay - feeDisplay;
      const costOfSold = avgCost * sellQty;
      acc.realizedPnlDisplay += proceeds - costOfSold;
      acc.costBasisDisplay = Math.max(0, acc.costBasisDisplay - costOfSold);
      acc.qty = Math.max(0, acc.qty - tx.quantity);
    }
  }

  const holdings: ComputedHolding[] = [];

  for (const [key, acc] of byKey.entries()) {
    // Keep assets that still have open quantity OR have realized P&L
    if (acc.qty <= 1e-10 && Math.abs(acc.realizedPnlDisplay) < 0.01) continue;

    const liveEntry = livePrices[key];
    let currentPrice = acc.lastTxPriceDisplay;
    let hasLivePrice = false;

    if (liveEntry) {
      if (displayCurrency === "USD" && liveEntry.priceUsd && liveEntry.priceUsd > 0) {
        currentPrice = liveEntry.priceUsd;
        hasLivePrice = true;
      } else if (
        displayCurrency === "THB" &&
        liveEntry.priceThb &&
        liveEntry.priceThb > 0
      ) {
        currentPrice = liveEntry.priceThb;
        hasLivePrice = true;
      } else if (liveEntry.priceUsd && liveEntry.priceUsd > 0) {
        currentPrice = convertCurrency(
          liveEntry.priceUsd,
          "USD",
          displayCurrency,
          usdToThb
        );
        hasLivePrice = true;
      } else if (liveEntry.priceThb && liveEntry.priceThb > 0) {
        currentPrice = convertCurrency(
          liveEntry.priceThb,
          "THB",
          displayCurrency,
          usdToThb
        );
        hasLivePrice = true;
      }
    }

    const avgBuyPrice = acc.qty > 1e-10 ? acc.costBasisDisplay / acc.qty : 0;
    const marketValue = acc.qty * currentPrice;
    const unrealizedPnl = acc.qty > 1e-10 ? marketValue - acc.costBasisDisplay : 0;
    const unrealizedPnlPct =
      acc.costBasisDisplay > 0 ? (unrealizedPnl / acc.costBasisDisplay) * 100 : 0;

    // If Zakat was marked paid for this holding, start the 354-day Hawl cycle from that date
    const lastZakatPaidDate = lastZakatPaidDates[key];
    const hawlStartDate = lastZakatPaidDate || acc.firstBuyDate;

    holdings.push({
      key,
      assetType: acc.assetType,
      assetClass: getAssetClass(acc.assetType, acc.symbol),
      symbol: acc.symbol,
      name: acc.name,
      nativeCurrency: acc.nativeCurrency,
      currentQty: acc.qty,
      avgBuyPrice,
      currentPrice,
      hasLivePrice,
      costBasis: acc.costBasisDisplay,
      marketValue,
      unrealizedPnl,
      unrealizedPnlPct,
      realizedPnl: acc.realizedPnlDisplay,
      firstBuyDate: acc.firstBuyDate,
      lastZakatPaidDate,
      holdingDays: computeHoldingDays(acc.firstBuyDate),
      hawl: computeHawlInfo(hawlStartDate),
    });
  }

  // Sort holdings by largest market value first
  holdings.sort((a, b) => b.marketValue - a.marketValue);

  const totalValue = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  const totalCostBasis = holdings.reduce((sum, h) => sum + h.costBasis, 0);
  const totalUnrealizedPnl = holdings.reduce((sum, h) => sum + h.unrealizedPnl, 0);
  const totalUnrealizedPnlPct =
    totalCostBasis > 0 ? (totalUnrealizedPnl / totalCostBasis) * 100 : 0;
  const totalRealizedPnl = holdings.reduce((sum, h) => sum + h.realizedPnl, 0);

  // Asset Class allocation (Thai Stocks, Global Stocks, Crypto)
  const classTotals: Record<AssetClass, number> = {
    thai_stock: 0,
    global_stock: 0,
    crypto: 0,
  };
  for (const h of holdings) {
    if (h.marketValue > 0) {
      classTotals[h.assetClass] += h.marketValue;
    }
  }

  const classAllocation: AllocationSlice[] = (
    [
      {
        id: "thai_stock",
        label: "thai_stock",
        colorClass: "bg-emerald-500",
        colorHex: "#10b981",
      },
      {
        id: "global_stock",
        label: "global_stock",
        colorClass: "bg-sky-500",
        colorHex: "#0ea5e9",
      },
      {
        id: "crypto",
        label: "crypto",
        colorClass: "bg-amber-400",
        colorHex: "#fbbf24",
      },
    ] as const
  )
    .map((item) => {
      const value = classTotals[item.id];
      return {
        id: item.id,
        label: item.label,
        value,
        pct: totalValue > 0 ? (value / totalValue) * 100 : 0,
        colorClass: item.colorClass,
        colorHex: item.colorHex,
      };
    })
    .filter((s) => s.value > 0);

  // Individual holding allocation
  const holdingAllocation: AllocationSlice[] = holdings
    .filter((h) => h.marketValue > 0)
    .map((h, idx) => {
      const color = HOLDING_COLORS[idx % HOLDING_COLORS.length];
      return {
        id: h.key,
        label: h.symbol,
        value: h.marketValue,
        pct: totalValue > 0 ? (h.marketValue / totalValue) * 100 : 0,
        colorClass: color.cls,
        colorHex: color.hex,
      };
    });

  return {
    holdings,
    totalValue,
    totalCostBasis,
    totalUnrealizedPnl,
    totalUnrealizedPnlPct,
    totalRealizedPnl,
    classAllocation,
    holdingAllocation,
  };
}
