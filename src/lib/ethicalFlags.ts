import type { Stock } from "@/data/stocks";
import type { Locale } from "@/lib/i18n";
import { screenStock, type ScreeningResult, type ShariahStandard } from "@/lib/shariah";

// Categories of advisory flags shown alongside pure financial ratios
export type EthicalFlagCategory =
  | "borderline"
  | "crypto"
  | "precious-metals"
  | "defense-surveillance";

// Visual tone for badge styling
export type EthicalFlagSeverity = "amber" | "sky" | "rose";

// A single advisory flag attached to a screened stock
export interface EthicalFlag {
  id: EthicalFlagCategory;
  severity: EthicalFlagSeverity;
  label: Record<Locale, string>;
  explanation: Record<Locale, string>;
}

// 3-language educational disclaimer note (not an official fatwa)
export const ETHICAL_FLAGS_DISCLAIMER: Record<Locale, string> = {
  en: "Note: Ethical & borderline flags are provided for educational awareness alongside financial ratios and do not constitute an official fatwa.",
  th: "หมายเหตุ: ป้ายเตือนด้านจริยธรรมและเกณฑ์ใกล้ขอบนี้จัดทำขึ้นเพื่อเป็นข้อมูลประกอบการศึกษาควบคู่กับอัตราส่วนทางการเงิน ไม่ถือเป็นฟัตวาอย่างเป็นทางการ",
  ar: "ملاحظة: تُعرض التنبيهات الأخلاقية والحدّية للتوعية التعليمية إلى جانب النسب المالية فقط، ولا تُعدّ فتوى شرعية رسمية.",
};

// Curated topic/sector advisory rule definition
interface CuratedTopicRule {
  id: Exclude<EthicalFlagCategory, "borderline">;
  severity: EthicalFlagSeverity;
  tickers: string[]; // Uppercase ticker symbols (exact match)
  keywords: string[]; // Lowercase keywords matched against sector, name, and businessNote
  label: Record<Locale, string>;
  explanation: Record<Locale, string>;
}

// Maintainable list of curated advisory topics (Crypto, Gold/Commodities, Defense/Surveillance)
export const CURATED_ETHICAL_RULES: CuratedTopicRule[] = [
  {
    id: "crypto",
    severity: "sky",
    tickers: [
      "MSTR",
      "MARA",
      "RIOT",
      "IREN",
      "COIN",
      "CLSK",
      "HUT",
      "BITF",
      "CIFR",
      "WULF",
      "BTBT",
      "HIVE",
      "CORZ",
    ],
    keywords: [
      "bitcoin",
      "crypto",
      "cryptocurrency",
      "blockchain",
      "digital asset",
      "bitcoin miner",
    ],
    label: {
      en: "Crypto / BTC Exposure",
      th: "เกี่ยวข้องกับคริปโต / บิตคอยน์",
      ar: "تعرّض للعملات الرقمية / بيتكوين",
    },
    explanation: {
      en: "This company acts as a Bitcoin proxy, crypto exchange, or digital-asset miner. Scholarly opinions differ on crypto-linked equities and treasury strategies; review your preferred scholarly view.",
      th: "บริษัทนี้ทำธุรกิจเกี่ยวข้องกับคริปโตเคอร์เรนซี การขุดบิตคอยน์ หรือถือครองบิตคอยน์เป็นสินทรัพย์หลัก ซึ่งนักวิชาการอิสลามยังมีทัศนะที่แตกต่างกัน ควรศึกษาแนวทางที่ท่านยึดถือเพิ่มเติม",
      ar: "تعمل هذه الشركة في مجال العملات الرقمية أو تعدين البيتكوين أو الاحتفاظ به كأصل رئيسي، وهو مجال تتباين فيه آراء العلماء المعاصرين؛ يُنصح بمراجعة الرأي الفقهي المعتمد لديك.",
    },
  },
  {
    id: "precious-metals",
    severity: "amber",
    tickers: [
      "GDX",
      "GDXJ",
      "GLD",
      "IAU",
      "SLV",
      "PHYS",
      "SGOL",
      "NEM",
      "GOLD",
      "AEM",
      "WPM",
      "FNV",
      "KGC",
      "AU",
      "GFI",
    ],
    keywords: [
      "gold",
      "silver",
      "precious metal",
      "bullion",
      "gold miner",
    ],
    label: {
      en: "Gold / Precious Metals",
      th: "ทองคำ / โลหะมีค่า",
      ar: "الذهب / المعادن النفيسة",
    },
    explanation: {
      en: "Gold, silver, and commodity ETFs are subject to specific Shariah rules on Ribawi assets (such as physical backing and spot settlement). Verify whether the fund holds allocated physical metal or mines directly.",
      th: "ทองคำ โลหะมีค่า และกองทุน ETF สินค้าโภคภัณฑ์มีข้อกำหนดชะรีอะฮ์เฉพาะเรื่องสินทรัพย์ริบาวี (เช่น การมีทองคำจริงรองรับและการส่งมอบทันที) ควรตรวจสอบโครงสร้างกองทุนหรือธุรกิจเหมืองเพิ่มเติม",
      ar: "تخضع صناديق الذهب والفضة والمعادن النفيسة لضوابط شرعية خاصة بالأموال الربوية (مثل التغطية المادية والتقابض الفوري). تحقّق مما إذا كان الصندوق مدعوماً بمعدن فعلي مخصص أو شركة تعدين.",
    },
  },
  {
    id: "defense-surveillance",
    severity: "rose",
    tickers: [
      "LMT",
      "RTX",
      "NOC",
      "GD",
      "BA",
      "LHX",
      "HII",
      "LDOS",
      "PLTR",
      "AXON",
      "TDG",
      "KTOS",
      "AVAV",
      "RHM.DE",
      "BAE.L",
      "AIR.PA",
      "SAF.PA",
      "LDO.MI",
    ],
    keywords: [
      "defense",
      "defence",
      "aerospace & defense",
      "weapons",
      "munitions",
      "military",
      "surveillance",
      "missile",
      "armaments",
    ],
    label: {
      en: "Defense / Surveillance",
      th: "กลาโหม / อาวุธ / สอดส่อง",
      ar: "الدفاع / الأسلحة / المراقبة",
    },
    explanation: {
      en: "This company has exposure to defense, weapons manufacturing, military contracts, or surveillance technology. Even when financial ratios pass, many ethical investors exclude this sector.",
      th: "บริษัทนี้มีความเกี่ยวข้องกับอุตสาหกรรมกลาโหม อาวุธยุทโธปกรณ์ สัญญาทางทหาร หรือเทคโนโลยีสอดส่อง แม้ตัวเลขทางการเงินอาจผ่านเกณฑ์ แต่นักลงทุนสายจริยธรรมจำนวนมากเลือกหลีกเลี่ยง",
      ar: "لهذه الشركة ارتباط بقطاع الدفاع أو تصنيع الأسلحة أو العقود العسكرية أو تقنيات المراقبة. حتى عند اجتياز النسب المالية، يفضّل كثير من المستثمرين الأخلاقيين استبعاد هذا القطاع.",
    },
  },
];

// Margin thresholds for automatic "Near Threshold / Borderline" detection
// Debt & Deposits: within 5 percentage points of the limit (e.g., 25%–29.99% for AAOIFI 30%, 28%–32.99% for DJIM 33%)
const DEBT_DEPOSIT_BORDERLINE_MARGIN = 5;
// Non-compliant revenue: 3.5%–4.99% when limit is 5%
const REVENUE_BORDERLINE_MIN = 3.5;

// Helper: checks if a passing AAOIFI/DJIM stock has any ratio close to the threshold
function detectBorderlineFlag(
  stock: Stock,
  result: ScreeningResult
): EthicalFlag | null {
  // Only apply to passing stocks under AAOIFI, DJIM, or FTSE (Strict has 0% limits)
  if (
    result.status !== "Halal" ||
    (result.standard !== "AAOIFI" &&
      result.standard !== "DJIM" &&
      result.standard !== "FTSE")
  ) {
    return null;
  }

  const { maxNonCompliantRevenue, maxDebtRatio, maxDepositRatio } =
    result.thresholds;

  const nearReasonsEn: string[] = [];
  const nearReasonsTh: string[] = [];
  const nearReasonsAr: string[] = [];

  // Check Non-Compliant Revenue (3.5% to < 5%)
  if (
    stock.nonCompliantRevenuePct >= REVENUE_BORDERLINE_MIN &&
    stock.nonCompliantRevenuePct < maxNonCompliantRevenue
  ) {
    const val = stock.nonCompliantRevenuePct.toFixed(1);
    nearReasonsEn.push(`Non-Compliant Revenue (${val}% / <${maxNonCompliantRevenue}%)`);
    nearReasonsTh.push(`รายได้ไม่ฮาลาล (${val}% / เกณฑ์ <${maxNonCompliantRevenue}%)`);
    nearReasonsAr.push(`الإيراد غير المتوافق (${val}% / الحد <${maxNonCompliantRevenue}%)`);
  }

  // Check Interest-Bearing Debt (within 5% of limit)
  const debtWarningFloor = maxDebtRatio - DEBT_DEPOSIT_BORDERLINE_MARGIN;
  if (
    result.ratios.debtPct !== null &&
    result.ratios.debtPct >= debtWarningFloor &&
    result.ratios.debtPct < maxDebtRatio
  ) {
    const val = result.ratios.debtPct.toFixed(1);
    nearReasonsEn.push(`Interest Debt (${val}% / <${maxDebtRatio}%)`);
    nearReasonsTh.push(`หนี้ดอกเบี้ย (${val}% / เกณฑ์ <${maxDebtRatio}%)`);
    nearReasonsAr.push(`الدين الربوي (${val}% / الحد <${maxDebtRatio}%)`);
  }

  // Check Interest-Bearing Deposits (within 5% of limit)
  const depositWarningFloor = maxDepositRatio - DEBT_DEPOSIT_BORDERLINE_MARGIN;
  if (
    stock.interestDepositsToMarketCapPct >= depositWarningFloor &&
    stock.interestDepositsToMarketCapPct < maxDepositRatio
  ) {
    const val = stock.interestDepositsToMarketCapPct.toFixed(1);
    nearReasonsEn.push(`Interest Deposits (${val}% / <${maxDepositRatio}%)`);
    nearReasonsTh.push(`เงินฝากดอกเบี้ย (${val}% / เกณฑ์ <${maxDepositRatio}%)`);
    nearReasonsAr.push(`الودائع الربوية (${val}% / الحد <${maxDepositRatio}%)`);
  }

  if (nearReasonsEn.length === 0) {
    return null;
  }

  return {
    id: "borderline",
    severity: "amber",
    label: {
      en: "Near Threshold / Borderline",
      th: "ใกล้เกณฑ์มาตรฐาน / ควรระวัง",
      ar: "قريب من الحدّ / حدّي",
    },
    explanation: {
      en: `Passes ${result.standard}, but close to the maximum limit: ${nearReasonsEn.join(", ")}. Market-cap fluctuations or quarterly updates could push it over the threshold.`,
      th: `ผ่านเกณฑ์ ${result.standard} แต่อยู่ใกล้เพดานสูงสุด: ${nearReasonsTh.join(", ")} การเปลี่ยนแปลงของราคาหุ้นหรืองบไตรมาสถัดไปอาจทำให้เกินเกณฑ์ได้`,
      ar: `يجتاز معيار ${result.standard} لكنه قريب من الحد الأقصى: ${nearReasonsAr.join("، ")}. قد تؤدي تقلبات القيمة السوقية أو النتائج الفصلية إلى تجاوز الحد.`,
    },
  };
}

// Main helper: returns all applicable ethical & borderline flags for a stock under the active standard
export function getEthicalFlags(
  stock: Stock,
  standard: ShariahStandard = "AAOIFI",
  precomputedResult?: ScreeningResult
): EthicalFlag[] {
  const flags: EthicalFlag[] = [];
  const result = precomputedResult ?? screenStock(stock, standard);

  // 1. Automatic financial borderline check
  const borderlineFlag = detectBorderlineFlag(stock, result);
  if (borderlineFlag) {
    flags.push(borderlineFlag);
  }

  // 2. Curated topic & sector advisory checks
  const upperTicker = stock.ticker.trim().toUpperCase();
  const searchableText = `${stock.name} ${stock.sector} ${stock.businessNote}`.toLowerCase();

  for (const rule of CURATED_ETHICAL_RULES) {
    const tickerMatch = rule.tickers.includes(upperTicker);
    const keywordMatch = rule.keywords.some((kw) => searchableText.includes(kw));

    if (tickerMatch || keywordMatch) {
      flags.push({
        id: rule.id,
        severity: rule.severity,
        label: rule.label,
        explanation: rule.explanation,
      });
    }
  }

  return flags;
}
