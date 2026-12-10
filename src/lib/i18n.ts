import type { ShariahStandard } from "@/lib/shariah";

// Supported UI languages: English, Thai, and Arabic (RTL)
export type Locale = "en" | "th" | "ar";

// Button labels for the compact language switcher in the header
export const LOCALE_OPTIONS: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "th", label: "ไทย" },
  { code: "ar", label: "العربية" },
];

export interface TranslationDictionary {
  // Header
  appTitle: string;
  appSubtitle: string;
  languageLabel: string;

  // Live Global Ticker Lookup
  liveLookupTitle: string;
  liveLookupDesc: string;
  liveLookupPlaceholder: string;
  liveLookupAria: string;
  liveLookupButton: string;
  liveLookupLoading: string;
  liveLookupErrorGeneric: string;
  liveLookupErrorNetwork: string;
  liveLookupHelper: string;
  liveLookupQuickTry: string;
  suggestionsAria: string;

  // Shariah Standard Bar
  shariahStandardTitle: string;
  shariahStandardDesc: string;
  shariahStandardAria: string;
  standardLabels: Record<ShariahStandard, string>;

  // Search & Filter Bar
  searchPlaceholder: string;
  searchAria: string;
  filterAria: string;
  filterAll: string;
  filterHalal: string;
  filterNotHalal: string;
  filterWatchlist: string;
  filterPortfolio: string;
  showingPrefix: string;
  showingOf: string;
  showingSuffix: string;

  // Empty States
  emptyWatchlistTitle: string;
  emptyWatchlistDesc: string;
  emptySearchTitle: string;
  emptySearchDesc: string;

  // Stock Card
  screenedStocksAria: string;
  statusHalal: string;
  statusNotHalal: string;
  compareButton: string;
  compareSelected: string;
  compareLimitTitle: string;

  // Stock Detail Modal
  shareButton: string;
  copiedButton: string;
  closeModalAria: string;
  checkCoreBusiness: string;
  checkNonCompliantRevenue: string;
  checkDebtRatio: string;
  checkDepositRatio: string;
  passLabel: string;
  failLabel: string;
  currentLabel: string;
  limitLabel: string;
  addToCompare: string;
  addedToCompare: string;
  saveToWatchlist: string;
  savedInWatchlist: string;
  addToPortfolio: string;
  inPortfolio: string;
  portfolioQuickAddPlaceholder: string;
  portfolioQuickAddConfirm: string;
  portfolioQuickAddCancel: string;

  // Financial Health & Key Metrics
  financialHealthTitle: string;
  compareFinancialHealthTitle: string;
  metricRevenueGrowth: string;
  metricProfitMargin: string;
  metricRoe: string;
  metricPeRatio: string;
  metricDividendYield: string;
  metricFreeCashFlow: string;
  metricNotAvailable: string;
  trendChartTitle: string;
  legendRevenue: string;
  legendNetIncome: string;

  // Purification Calculator (Tathir)
  purificationTitle: string;
  purificationShow: string;
  purificationHide: string;
  purificationDividendsLabel: string;
  purificationNonCompliantPctLabel: string;
  purificationAmountLabel: string;
  purificationExplanation: string;

  // Status Change Alert (No Login)
  alertTitle: string;
  alertMonitoringPrefix: string;
  alertMonitoringUnder: string;
  alertEmailPlaceholder: string;
  alertEmailAria: string;
  alertButton: string;
  alertSubmitting: string;
  alertSuccessMessage: string;
  alertErrorGeneric: string;
  alertBetaNote: string;

  // Floating Compare Bar & CompareModal
  compareBarBadge: string;
  compareBarSelectMore: string;
  compareBarClear: string;
  compareBarCompareNow: string;
  compareModalTitle: string;
  compareModalEvaluatedUnder: string;
  compareModalCloseAria: string;
  compareModalLowerSafer: string;

  // Portfolio Scanner
  portfolioTitle: string;
  portfolioSubtitle: string;
  portfolioAddTitle: string;
  portfolioTickerLabel: string;
  portfolioTickerPlaceholder: string;
  portfolioAmountLabel: string;
  portfolioAmountPlaceholder: string;
  portfolioDividendsLabel: string;
  portfolioDividendsPlaceholder: string;
  portfolioAddButton: string;
  portfolioAddingButton: string;
  portfolioErrorInvalidAmount: string;
  portfolioErrorTickerNotFound: string;
  portfolioErrorNetwork: string;
  portfolioTotalValue: string;
  portfolioHalalAllocation: string;
  portfolioWeightedRevenue: string;
  portfolioWeightedDebt: string;
  portfolioWeightedDeposits: string;
  portfolioPurificationTitle: string;
  portfolioPurificationDesc: string;
  portfolioHoldingsTitle: string;
  portfolioEmptyTitle: string;
  portfolioEmptyDesc: string;
  portfolioWeightLabel: string;
  portfolioDebtShort: string;
  portfolioDepositsShort: string;
  portfolioDividendsShort: string;
  portfolioCustomPctLabel: string;
  portfolioEditButton: string;
  portfolioSaveButton: string;
  portfolioRemoveButton: string;

  // Feature Vote Card (v4.0 Market Validation)
  feedbackBadge: string;
  feedbackTitle: string;
  feedbackSubtitle: string;
  feedbackOptionLineAlerts: string;
  feedbackOptionThaiSet: string;
  feedbackOptionZakatPdf: string;
  feedbackCommentPlaceholder: string;
  feedbackContactPlaceholder: string;
  feedbackSubmitButton: string;
  feedbackSubmitting: string;
  feedbackThankYouTitle: string;
  feedbackThankYouDesc: string;
  feedbackErrorSelect: string;
  feedbackErrorGeneric: string;

  // Methodology & Disclaimer Footer
  footerMethodologyTitle: string;
  footerRuleRevenue: string;
  footerRuleDebt: string;
  footerRuleDeposits: string;
  footerFxNote: string;
  footerDisclaimerTitle: string;
  footerDisclaimerBeforeCode: string;
  footerDisclaimerAfterCode: string;
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en: {
    appTitle: "Global Halal Stock Screener",
    appSubtitle: "Simple Shariah compliance screening for global equities.",
    languageLabel: "Select language",

    liveLookupTitle: "Live Global Ticker Lookup",
    liveLookupDesc:
      "Screen global & Thai SET equities live via Yahoo Finance (e.g., AAPL, NVDA, PTT.BK, ADVANC.BK).",
    liveLookupPlaceholder: "Ticker or company (e.g., AAPL, NVDA, PTT.BK)",
    liveLookupAria: "Live global ticker or company name",
    liveLookupButton: "Screen Live Stock",
    liveLookupLoading: "Screening...",
    liveLookupErrorGeneric: "Could not screen that ticker.",
    liveLookupErrorNetwork:
      "Network error while contacting /api/screen. Please try again.",
    liveLookupHelper:
      "No need to memorize suffixes like .BK, .HK, or .VN — search by company name or ticker.",
    liveLookupQuickTry: "Quick try:",
    suggestionsAria: "Company suggestions",

    shariahStandardTitle: "Shariah Standard",
    shariahStandardDesc:
      "Switch thresholds to re-evaluate all stocks instantaneously.",
    shariahStandardAria: "Select Shariah screening standard",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      STRICT: "Strict (0%)",
    },

    searchPlaceholder: "Search by ticker, company, or sector...",
    searchAria: "Search stocks",
    filterAria: "Filter by Shariah status",
    filterAll: "All",
    filterHalal: "Halal",
    filterNotHalal: "Not Halal",
    filterWatchlist: "Watchlist",
    filterPortfolio: "Portfolio",
    showingPrefix: "Showing",
    showingOf: "of",
    showingSuffix: "stocks",

    emptyWatchlistTitle: "Your watchlist is empty",
    emptyWatchlistDesc:
      "Click the star icon on any stock card to save it here.",
    emptySearchTitle: "No matching stocks found",
    emptySearchDesc:
      "Try a different ticker, company name, sector, or status filter.",

    screenedStocksAria: "Screened Stocks",
    statusHalal: "Halal",
    statusNotHalal: "Not Halal",
    compareButton: "Compare",
    compareSelected: "✓ Selected",
    compareLimitTitle: "Maximum 2 stocks selected for comparison",

    shareButton: "Share",
    copiedButton: "Copied!",
    closeModalAria: "Close modal",
    checkCoreBusiness: "1. Core Business Activity",
    checkNonCompliantRevenue: "2. Non-Compliant Revenue",
    checkDebtRatio: "3. Interest-Bearing Debt / Market Cap",
    checkDepositRatio: "4. Interest-Bearing Deposits / Market Cap",
    passLabel: "PASS",
    failLabel: "FAIL",
    currentLabel: "Current",
    limitLabel: "Limit",
    addToCompare: "+ Compare",
    addedToCompare: "✓ Selected",
    saveToWatchlist: "Save to Watchlist",
    savedInWatchlist: "Saved in Watchlist",
    addToPortfolio: "+ Portfolio",
    inPortfolio: "✓ In Portfolio",
    portfolioQuickAddPlaceholder: "Investment amount",
    portfolioQuickAddConfirm: "Add",
    portfolioQuickAddCancel: "Cancel",

    financialHealthTitle: "Financial Health & Key Metrics",
    compareFinancialHealthTitle: "Financial Health",
    metricRevenueGrowth: "Revenue Growth",
    metricProfitMargin: "Profit Margin",
    metricRoe: "ROE",
    metricPeRatio: "P/E Ratio",
    metricDividendYield: "Dividend Yield",
    metricFreeCashFlow: "Free Cash Flow",
    metricNotAvailable: "N/A",
    trendChartTitle: "Revenue vs. Net Income Trend",
    legendRevenue: "Revenue",
    legendNetIncome: "Net Income",

    purificationTitle: "Purification Calculator (Tathir)",
    purificationShow: "Show ▼",
    purificationHide: "Hide ▲",
    purificationDividendsLabel: "Dividends Received",
    purificationNonCompliantPctLabel: "Non-Compliant Revenue %",
    purificationAmountLabel: "Purification Amount to Donate",
    purificationExplanation:
      "Donate this portion of your dividends to charity to purify non-compliant income.",

    alertTitle: "Status Change Alert (No Login)",
    alertMonitoringPrefix: "Monitoring",
    alertMonitoringUnder: "under",
    alertEmailPlaceholder: "you@example.com",
    alertEmailAria: "Email address for status alerts",
    alertButton: "Notify Me",
    alertSubmitting: "Saving...",
    alertSuccessMessage:
      "Alert saved! We will email you if this stock's Shariah status changes.",
    alertErrorGeneric:
      "Could not save alert. Please check your email and try again.",
    alertBetaNote:
      "Beta: Alerts are saved and queued in our database while custom-domain email delivery rolls out.",

    compareBarBadge: "Compare",
    compareBarSelectMore: "Select 1 more",
    compareBarClear: "Clear",
    compareBarCompareNow: "Compare Now",
    compareModalTitle: "Side-by-Side Comparison",
    compareModalEvaluatedUnder: "Evaluated under",
    compareModalCloseAria: "Close comparison modal",
    compareModalLowerSafer: "Lower / Safer",

    portfolioTitle: "Portfolio Halal Scanner",
    portfolioSubtitle:
      "Analyze weighted Shariah compliance ratios and total dividend purification across your holdings.",
    portfolioAddTitle: "Add Holding",
    portfolioTickerLabel: "Ticker or Company",
    portfolioTickerPlaceholder: "e.g., AAPL, NVDA, PTT.BK",
    portfolioAmountLabel: "Investment Amount",
    portfolioAmountPlaceholder: "e.g., 5000",
    portfolioDividendsLabel: "Annual Dividends (Optional)",
    portfolioDividendsPlaceholder: "Auto-estimated if blank",
    portfolioAddButton: "Add Holding",
    portfolioAddingButton: "Adding...",
    portfolioErrorInvalidAmount: "Please enter an investment amount greater than 0.",
    portfolioErrorTickerNotFound: "Could not find or screen that ticker.",
    portfolioErrorNetwork: "Network error while fetching stock data. Please try again.",
    portfolioTotalValue: "Total Portfolio Value",
    portfolioHalalAllocation: "Halal Allocation",
    portfolioWeightedRevenue: "Weighted Non-Compliant Revenue",
    portfolioWeightedDebt: "Weighted Interest-Bearing Debt",
    portfolioWeightedDeposits: "Weighted Interest-Bearing Deposits",
    portfolioPurificationTitle: "Total Portfolio Purification (Tathir)",
    portfolioPurificationDesc:
      "Estimated total charitable donation to purify non-compliant dividend income across all holdings.",
    portfolioHoldingsTitle: "Portfolio Holdings",
    portfolioEmptyTitle: "Your portfolio is empty",
    portfolioEmptyDesc:
      "Add your first holding above or click '+ Portfolio' on any screened stock.",
    portfolioWeightLabel: "Weight",
    portfolioDebtShort: "Debt",
    portfolioDepositsShort: "Deposits",
    portfolioDividendsShort: "Est. Dividends",
    portfolioCustomPctLabel: "Purification %",
    portfolioEditButton: "Edit",
    portfolioSaveButton: "Save",
    portfolioRemoveButton: "Remove",

    feedbackBadge: "v4.0 Roadmap",
    feedbackTitle: "Help Shape v4.0 (Vote Next Feature)",
    feedbackSubtitle:
      "Which feature would help your halal investing workflow most?",
    feedbackOptionLineAlerts: "LINE Status Alerts",
    feedbackOptionThaiSet: "Thai SET Full Screening",
    feedbackOptionZakatPdf: "Zakat & Tathir PDF Report",
    feedbackCommentPlaceholder: "Optional note or ticker request...",
    feedbackContactPlaceholder: "Optional email or LINE ID",
    feedbackSubmitButton: "Submit Vote",
    feedbackSubmitting: "Submitting...",
    feedbackThankYouTitle: "Thank you for voting!",
    feedbackThankYouDesc:
      "Your feedback helps us prioritize what to build next for v4.0.",
    feedbackErrorSelect: "Please select a feature option first.",
    feedbackErrorGeneric: "Could not submit your vote right now. Please try again.",

    footerMethodologyTitle: "Screening Methodology (AAOIFI Standard 21)",
    footerRuleRevenue:
      "Non-compliant revenue from prohibited business activities",
    footerRuleDebt: "Interest-bearing debt relative to Market Cap",
    footerRuleDeposits: "Interest-bearing deposits relative to Market Cap",
    footerFxNote:
      "Financial figures for international equities are automatically normalized using live FX currency conversion.",
    footerDisclaimerTitle: "Disclaimer & Data Notes",
    footerDisclaimerBeforeCode: "Live screening uses Yahoo Finance",
    footerDisclaimerAfterCode:
      "as a conservative proxy for interest-bearing deposits. This tool is for informational purposes only and is not financial or religious advice. Always verify official 10-K filings and financial statement notes—especially to distinguish conventional deposits from Shariah-compliant Islamic-bank deposits.",
  },

  th: {
    appTitle: "เครื่องมือคัดกรองหุ้นฮะลาลระดับโลก",
    appSubtitle: "คัดกรองความสอดคล้องตามหลักชารีอะห์สำหรับหุ้นทั่วโลกอย่างเข้าใจง่าย",
    languageLabel: "เลือกภาษา",

    liveLookupTitle: "ค้นหาและคัดกรองหุ้นสดทั่วโลก",
    liveLookupDesc:
      "ตรวจสอบหุ้นทั่วโลกและหุ้นไทย SET แบบเรียลไทม์ผ่าน Yahoo Finance (เช่น AAPL, NVDA, PTT.BK, ADVANC.BK)",
    liveLookupPlaceholder: "ชื่อย่อหุ้นหรือชื่อบริษัท (เช่น AAPL, NVDA, PTT.BK)",
    liveLookupAria: "ชื่อย่อหุ้นหรือชื่อบริษัททั่วโลก",
    liveLookupButton: "คัดกรองหุ้นสด",
    liveLookupLoading: "กำลังคัดกรอง...",
    liveLookupErrorGeneric: "ไม่สามารถคัดกรองหุ้นนี้ได้",
    liveLookupErrorNetwork:
      "เกิดข้อผิดพลาดเครือข่ายขณะเชื่อมต่อ /api/screen กรุณาลองใหม่อีกครั้ง",
    liveLookupHelper:
      "ไม่ต้องจำนามสกุลหุ้นอย่าง .BK, .HK หรือ .VN — พิมพ์ชื่อบริษัทหรือชื่อย่อหุ้นได้เลย",
    liveLookupQuickTry: "ลองค้นหาด่วน:",
    suggestionsAria: "รายชื่อบริษัทที่แนะนำ",

    shariahStandardTitle: "มาตรฐานชารีอะห์",
    shariahStandardDesc: "สลับเกณฑ์มาตรฐานเพื่อประเมินหุ้นทั้งหมดใหม่ได้ทันที",
    shariahStandardAria: "เลือกมาตรฐานการคัดกรองชารีอะห์",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      STRICT: "เข้มงวด (0%)",
    },

    searchPlaceholder: "ค้นหาด้วยชื่อย่อหุ้น ชื่อบริษัท หรือกลุ่มอุตสาหกรรม...",
    searchAria: "ค้นหาหุ้น",
    filterAria: "กรองตามสถานะชารีอะห์",
    filterAll: "ทั้งหมด",
    filterHalal: "ฮะลาล",
    filterNotHalal: "ไม่ฮะลาล",
    filterWatchlist: "รายการติดตาม",
    filterPortfolio: "พอร์ตโฟลิโอ",
    showingPrefix: "แสดง",
    showingOf: "จาก",
    showingSuffix: "หุ้น",

    emptyWatchlistTitle: "รายการติดตามของคุณยังว่างอยู่",
    emptyWatchlistDesc: "คลิกไอคอนรูปดาวบนการ์ดหุ้นเพื่อบันทึกไว้ที่นี่",
    emptySearchTitle: "ไม่พบหุ้นที่ตรงกับการค้นหา",
    emptySearchDesc: "ลองเปลี่ยนชื่อย่อหุ้น ชื่อบริษัท กลุ่มอุตสาหกรรม หรือตัวกรองสถานะ",

    screenedStocksAria: "รายการหุ้นที่คัดกรองแล้ว",
    statusHalal: "ฮะลาล",
    statusNotHalal: "ไม่ฮะลาล",
    compareButton: "เปรียบเทียบหุ้น",
    compareSelected: "✓ เลือกแล้ว",
    compareLimitTitle: "เลือกเปรียบเทียบได้สูงสุด 2 หุ้น",

    shareButton: "แชร์",
    copiedButton: "คัดลอกแล้ว!",
    closeModalAria: "ปิดหน้าต่าง",
    checkCoreBusiness: "1. กิจกรรมธุรกิจหลัก",
    checkNonCompliantRevenue: "2. รายได้ที่ไม่สอดคล้องชารีอะห์",
    checkDebtRatio: "3. หนี้สินที่มีดอกเบี้ย / มูลค่าตลาด",
    checkDepositRatio: "4. เงินฝากที่มีดอกเบี้ย / มูลค่าตลาด",
    passLabel: "ผ่าน",
    failLabel: "ไม่ผ่าน",
    currentLabel: "ค่าปัจจุบัน",
    limitLabel: "เกณฑ์สูงสุด",
    addToCompare: "+ เปรียบเทียบหุ้น",
    addedToCompare: "✓ เลือกแล้ว",
    saveToWatchlist: "บันทึกในรายการติดตาม",
    savedInWatchlist: "อยู่ในรายการติดตามแล้ว",
    addToPortfolio: "+ พอร์ตโฟลิโอ",
    inPortfolio: "✓ อยู่ในพอร์ตแล้ว",
    portfolioQuickAddPlaceholder: "จำนวนเงินลงทุน",
    portfolioQuickAddConfirm: "เพิ่ม",
    portfolioQuickAddCancel: "ยกเลิก",

    financialHealthTitle: "สุขภาพทางการเงินและตัวชี้วัดสำคัญ",
    compareFinancialHealthTitle: "สุขภาพทางการเงิน",
    metricRevenueGrowth: "การเติบโตของรายได้",
    metricProfitMargin: "อัตรากำไรสุทธิ",
    metricRoe: "ผลตอบแทนผู้ถือหุ้น (ROE)",
    metricPeRatio: "อัตราส่วน P/E",
    metricDividendYield: "อัตราเงินปันผล",
    metricFreeCashFlow: "กระแสเงินสดอิสระ",
    metricNotAvailable: "ไม่มีข้อมูล",
    trendChartTitle: "แนวโน้มรายได้เทียบกับกำไรสุทธิ",
    legendRevenue: "รายได้",
    legendNetIncome: "กำไรสุทธิ",

    purificationTitle: "เครื่องคำนวณการชำระล้างรายได้ (ตัตฮีร)",
    purificationShow: "แสดง ▼",
    purificationHide: "ซ่อน ▲",
    purificationDividendsLabel: "เงินปันผลที่ได้รับ",
    purificationNonCompliantPctLabel: "สัดส่วนรายได้ที่ไม่สอดคล้องชารีอะห์ (%)",
    purificationAmountLabel: "จำนวนเงินที่ควรบริจาคเพื่อชำระล้าง",
    purificationExplanation:
      "บริจาคเงินปันผลส่วนนี้เพื่อการกุศล เพื่อชำระล้างรายได้ที่อาจไม่สอดคล้องกับหลักชารีอะห์",

    alertTitle: "แจ้งเตือนเมื่อสถานะเปลี่ยน (ไม่ต้องล็อกอิน)",
    alertMonitoringPrefix: "กำลังติดตาม",
    alertMonitoringUnder: "ภายใต้มาตรฐาน",
    alertEmailPlaceholder: "you@example.com",
    alertEmailAria: "อีเมลสำหรับรับการแจ้งเตือนสถานะ",
    alertButton: "แจ้งเตือนฉัน",
    alertSubmitting: "กำลังบันทึก...",
    alertSuccessMessage:
      "บันทึกการแจ้งเตือนแล้ว! เราจะส่งอีเมลหากสถานะชารีอะห์ของหุ้นนี้เปลี่ยนไป",
    alertErrorGeneric:
      "ไม่สามารถบันทึกการแจ้งเตือนได้ กรุณาตรวจสอบอีเมลแล้วลองใหม่",
    alertBetaNote:
      "เบต้า: ระบบบันทึกและจัดคิวการแจ้งเตือนไว้ในฐานข้อมูลแล้ว ระหว่างที่กำลังเปิดใช้งานการส่งอีเมลผ่านโดเมนหลัก",

    compareBarBadge: "เปรียบเทียบหุ้น",
    compareBarSelectMore: "เลือกเพิ่มอีก 1 หุ้น",
    compareBarClear: "ล้าง",
    compareBarCompareNow: "เปรียบเทียบตอนนี้",
    compareModalTitle: "เปรียบเทียบหุ้นแบบเคียงข้าง",
    compareModalEvaluatedUnder: "ประเมินภายใต้มาตรฐาน",
    compareModalCloseAria: "ปิดหน้าต่างเปรียบเทียบ",
    compareModalLowerSafer: "ต่ำกว่า / ปลอดภัยกว่า",

    portfolioTitle: "เครื่องสแกนพอร์ตโฟลิโอฮะลาล",
    portfolioSubtitle:
      "วิเคราะห์อัตราส่วนชารีอะห์ถ่วงน้ำหนักและยอดการชำระล้างเงินปันผลรวมของทั้งพอร์ต",
    portfolioAddTitle: "เพิ่มหุ้นในพอร์ต",
    portfolioTickerLabel: "ชื่อย่อหุ้นหรือชื่อบริษัท",
    portfolioTickerPlaceholder: "เช่น AAPL, NVDA, PTT.BK",
    portfolioAmountLabel: "จำนวนเงินลงทุน",
    portfolioAmountPlaceholder: "เช่น 5000",
    portfolioDividendsLabel: "เงินปันผลต่อปี (ไม่บังคับ)",
    portfolioDividendsPlaceholder: "ประมาณการอัตโนมัติหากเว้นว่าง",
    portfolioAddButton: "เพิ่มในพอร์ต",
    portfolioAddingButton: "กำลังเพิ่ม...",
    portfolioErrorInvalidAmount: "กรุณาระบุจำนวนเงินลงทุนที่มากกว่า 0",
    portfolioErrorTickerNotFound: "ไม่พบหรือคัดกรองหุ้นนี้ไม่ได้",
    portfolioErrorNetwork: "เกิดข้อผิดพลาดเครือข่ายขณะดึงข้อมูลหุ้น กรุณาลองใหม่",
    portfolioTotalValue: "มูลค่าพอร์ตรวม",
    portfolioHalalAllocation: "สัดส่วนหุ้นฮะลาล",
    portfolioWeightedRevenue: "รายได้ไม่สอดคล้องฯ ถ่วงน้ำหนัก",
    portfolioWeightedDebt: "หนี้สินที่มีดอกเบี้ยถ่วงน้ำหนัก",
    portfolioWeightedDeposits: "เงินฝากที่มีดอกเบี้ยถ่วงน้ำหนัก",
    portfolioPurificationTitle: "ยอดชำระล้างรายได้รวมทั้งพอร์ต (ตัตฮีร)",
    portfolioPurificationDesc:
      "จำนวนเงินบริจาคโดยประมาณเพื่อชำระล้างเงินปันผลที่ไม่สอดคล้องหลักชารีอะห์จากทุกหุ้นในพอร์ต",
    portfolioHoldingsTitle: "รายการหุ้นในพอร์ต",
    portfolioEmptyTitle: "พอร์ตโฟลิโอของคุณยังว่างอยู่",
    portfolioEmptyDesc:
      "เพิ่มหุ้นตัวแรกด้านบน หรือคลิก '+ พอร์ตโฟลิโอ' ในหน้ารายละเอียดหุ้น",
    portfolioWeightLabel: "น้ำหนัก",
    portfolioDebtShort: "หนี้สิน",
    portfolioDepositsShort: "เงินฝาก",
    portfolioDividendsShort: "เงินปันผลโดยประมาณ",
    portfolioCustomPctLabel: "อัตราชำระล้าง %",
    portfolioEditButton: "แก้ไข",
    portfolioSaveButton: "บันทึก",
    portfolioRemoveButton: "ลบ",

    feedbackBadge: "แผนพัฒนา v4.0",
    feedbackTitle: "ร่วมกำหนดทิศทาง v4.0 (โหวตฟีเจอร์ถัดไป)",
    feedbackSubtitle:
      "ฟีเจอร์ใดที่จะช่วยให้การลงทุนหุ้นฮะลาลของคุณสะดวกที่สุด?",
    feedbackOptionLineAlerts: "แจ้งเตือนสถานะผ่าน LINE",
    feedbackOptionThaiSet: "คัดกรองหุ้นไทย SET เต็มรูปแบบ",
    feedbackOptionZakatPdf: "รายงาน PDF ซะกาตและตัตฮีร",
    feedbackCommentPlaceholder: "ข้อเสนอแนะเพิ่มเติมหรือหุ้นที่อยากให้รองรับ (ไม่บังคับ)...",
    feedbackContactPlaceholder: "อีเมล หรือ LINE ID (ไม่บังคับ)",
    feedbackSubmitButton: "ส่งโหวต",
    feedbackSubmitting: "กำลังส่ง...",
    feedbackThankYouTitle: "ขอบคุณสำหรับคะแนนโหวต!",
    feedbackThankYouDesc:
      "ความคิดเห็นของคุณช่วยให้เราจัดลำดับความสำคัญสำหรับ v4.0 ได้ตรงจุดยิ่งขึ้น",
    feedbackErrorSelect: "กรุณาเลือกฟีเจอร์ที่ต้องการโหวตก่อน",
    feedbackErrorGeneric: "ไม่สามารถส่งโหวตได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",

    footerMethodologyTitle: "หลักเกณฑ์การคัดกรอง (AAOIFI มาตรฐานที่ 21)",
    footerRuleRevenue: "รายได้ที่ไม่สอดคล้องชารีอะห์จากกิจกรรมต้องห้าม",
    footerRuleDebt: "หนี้สินที่มีดอกเบี้ยเทียบกับมูลค่าตลาด",
    footerRuleDeposits: "เงินฝากที่มีดอกเบี้ยเทียบกับมูลค่าตลาด",
    footerFxNote:
      "ข้อมูลทางการเงินของหุ้นต่างประเทศจะถูกแปลงสกุลเงินอัตโนมัติด้วยอัตราแลกเปลี่ยนแบบเรียลไทม์",
    footerDisclaimerTitle: "ข้อสงวนสิทธิ์และหมายเหตุข้อมูล",
    footerDisclaimerBeforeCode: "การคัดกรองสดใช้ค่าจาก Yahoo Finance",
    footerDisclaimerAfterCode:
      "เป็นตัวแทนเชิงอนุรักษ์นิยมสำหรับเงินฝากที่มีดอกเบี้ย เครื่องมือนี้จัดทำขึ้นเพื่อเป็นข้อมูลเท่านั้น ไม่ใช่คำแนะนำทางการเงินหรือคำวินิจฉัยทางศาสนา โปรดตรวจสอบรายงานทางการเงินอย่างเป็นทางการ (10-K) และหมายเหตุประกอบงบการเงิน โดยเฉพาะการแยกแยะเงินฝากธนาคารทั่วไปออกจากเงินฝากธนาคารอิสลามที่สอดคล้องตามหลักชารีอะห์",
  },

  ar: {
    appTitle: "فاحص الأسهم الحلال العالمي",
    appSubtitle: "فحص مبسط لتوافق الأسهم العالمية مع الضوابط الشرعية.",
    languageLabel: "اختر اللغة",

    liveLookupTitle: "الفحص المباشر للأسهم العالمية",
    liveLookupDesc:
      "افحص الأسهم العالمية وأسهم تايلاند (SET) مباشرة عبر Yahoo Finance (مثل AAPL, NVDA, PTT.BK).",
    liveLookupPlaceholder: "رمز السهم أو اسم الشركة (مثل AAPL, NVDA, PTT.BK)",
    liveLookupAria: "رمز السهم أو اسم الشركة العالمي",
    liveLookupButton: "فحص السهم مباشرة",
    liveLookupLoading: "جاري الفحص...",
    liveLookupErrorGeneric: "تعذر فحص هذا السهم.",
    liveLookupErrorNetwork:
      "خطأ في الشبكة أثناء الاتصال بـ /api/screen. يرجى المحاولة مرة أخرى.",
    liveLookupHelper:
      "لا حاجة لحفظ لواحق مثل .BK أو .HK أو .VN — ابحث باسم الشركة أو رمز السهم مباشرة.",
    liveLookupQuickTry: "جرّب سريعاً:",
    suggestionsAria: "اقتراحات الشركات",

    shariahStandardTitle: "المعيار الشرعي",
    shariahStandardDesc: "بدّل النسب الشرعية لإعادة تقييم جميع الأسهم فوراً.",
    shariahStandardAria: "اختر المعيار الشرعي للفحص",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      STRICT: "متشدد (0%)",
    },

    searchPlaceholder: "ابحث برمز السهم أو اسم الشركة أو القطاع...",
    searchAria: "البحث في الأسهم",
    filterAria: "تصفية حسب الحكم الشرعي",
    filterAll: "الكل",
    filterHalal: "حلال",
    filterNotHalal: "غير حلال",
    filterWatchlist: "قائمة المراقبة",
    filterPortfolio: "المحفظة",
    showingPrefix: "عرض",
    showingOf: "من",
    showingSuffix: "سهم",

    emptyWatchlistTitle: "قائمة المراقبة فارغة",
    emptyWatchlistDesc: "انقر على أيقونة النجمة في أي بطاقة سهم لحفظه هنا.",
    emptySearchTitle: "لم يتم العثور على أسهم مطابقة",
    emptySearchDesc: "جرّب رمز سهم أو اسم شركة أو قطاعاً أو تصفية مختلفة.",

    screenedStocksAria: "الأسهم المفحوصة",
    statusHalal: "حلال",
    statusNotHalal: "غير حلال",
    compareButton: "مقارنة الأسهم",
    compareSelected: "✓ محدد",
    compareLimitTitle: "الحد الأقصى للمقارنة هو سهمان",

    shareButton: "مشاركة",
    copiedButton: "تم النسخ!",
    closeModalAria: "إغلاق النافذة",
    checkCoreBusiness: "1. النشاط الأساسي",
    checkNonCompliantRevenue: "2. الإيرادات غير المتوافقة",
    checkDebtRatio: "3. الديون الربوية / القيمة السوقية",
    checkDepositRatio: "4. الودائع الربوية / القيمة السوقية",
    passLabel: "نجح",
    failLabel: "فشل",
    currentLabel: "الحالي",
    limitLabel: "الحد المسموح",
    addToCompare: "+ مقارنة الأسهم",
    addedToCompare: "✓ محدد",
    saveToWatchlist: "حفظ في قائمة المراقبة",
    savedInWatchlist: "محفوظ في قائمة المراقبة",
    addToPortfolio: "+ المحفظة",
    inPortfolio: "✓ في المحفظة",
    portfolioQuickAddPlaceholder: "مبلغ الاستثمار",
    portfolioQuickAddConfirm: "إضافة",
    portfolioQuickAddCancel: "إلغاء",

    financialHealthTitle: "الصحة المالية والمؤشرات الرئيسية",
    compareFinancialHealthTitle: "الصحة المالية",
    metricRevenueGrowth: "نمو الإيرادات",
    metricProfitMargin: "هامش صافي الربح",
    metricRoe: "العائد على حقوق الملكية",
    metricPeRatio: "مكرر الربحية (P/E)",
    metricDividendYield: "عائد التوزيعات",
    metricFreeCashFlow: "التدفق النقدي الحر",
    metricNotAvailable: "غير متاح",
    trendChartTitle: "اتجاه الإيرادات مقابل صافي الدخل",
    legendRevenue: "الإيرادات",
    legendNetIncome: "صافي الدخل",

    purificationTitle: "حاسبة التطهير",
    purificationShow: "إظهار ▼",
    purificationHide: "إخفاء ▲",
    purificationDividendsLabel: "الأرباح الموزعة المستلمة",
    purificationNonCompliantPctLabel: "نسبة الإيرادات غير المتوافقة %",
    purificationAmountLabel: "مبلغ التطهير الواجب التصدق به",
    purificationExplanation:
      "تصدق بهذا الجزء من أرباحك الموزعة لتطهير الدخل غير المتوافق شرعياً.",

    alertTitle: "تنبيه تغيّر الحكم الشرعي (بدون تسجيل دخول)",
    alertMonitoringPrefix: "مراقبة",
    alertMonitoringUnder: "وفق معيار",
    alertEmailPlaceholder: "you@example.com",
    alertEmailAria: "البريد الإلكتروني لتنبيهات تغيّر الحكم",
    alertButton: "أبلغني",
    alertSubmitting: "جاري الحفظ...",
    alertSuccessMessage:
      "تم حفظ التنبيه! سنرسل لك بريداً إلكترونياً إذا تغيّر الحكم الشرعي لهذا السهم.",
    alertErrorGeneric:
      "تعذر حفظ التنبيه. يرجى التحقق من بريدك الإلكتروني والمحاولة مرة أخرى.",
    alertBetaNote:
      "نسخة تجريبية: يتم حفظ التنبيهات وجدولتها في قاعدة البيانات أثناء تفعيل إرسال البريد عبر النطاق المخصص.",

    compareBarBadge: "مقارنة الأسهم",
    compareBarSelectMore: "اختر سهماً آخر",
    compareBarClear: "مسح",
    compareBarCompareNow: "قارن الآن",
    compareModalTitle: "مقارنة الأسهم جنباً إلى جنب",
    compareModalEvaluatedUnder: "التقييم وفق معيار",
    compareModalCloseAria: "إغلاق نافذة المقارنة",
    compareModalLowerSafer: "أقل / أكثر أماناً",

    portfolioTitle: "فاحص المحفظة الحلال",
    portfolioSubtitle:
      "تحليل نسب التوافق الشرعي المرجحة وإجمالي التطهير عبر جميع أسهم محفظتك.",
    portfolioAddTitle: "إضافة سهم للمحفظة",
    portfolioTickerLabel: "رمز السهم أو اسم الشركة",
    portfolioTickerPlaceholder: "مثل AAPL, NVDA, PTT.BK",
    portfolioAmountLabel: "مبلغ الاستثمار",
    portfolioAmountPlaceholder: "مثل 5000",
    portfolioDividendsLabel: "التوزيعات السنوية (اختياري)",
    portfolioDividendsPlaceholder: "تُقدّر تلقائياً إذا تُركت فارغة",
    portfolioAddButton: "إضافة للمحفظة",
    portfolioAddingButton: "جاري الإضافة...",
    portfolioErrorInvalidAmount: "يرجى إدخال مبلغ استثمار أكبر من 0.",
    portfolioErrorTickerNotFound: "تعذر العثور على هذا السهم أو فحصه.",
    portfolioErrorNetwork: "خطأ في الشبكة أثناء جلب بيانات السهم. يرجى المحاولة مرة أخرى.",
    portfolioTotalValue: "إجمالي قيمة المحفظة",
    portfolioHalalAllocation: "توزيع الأسهم الحلال",
    portfolioWeightedRevenue: "الإيرادات غير المتوافقة المرجحة",
    portfolioWeightedDebt: "الديون الربوية المرجحة",
    portfolioWeightedDeposits: "الودائع الربوية المرجحة",
    portfolioPurificationTitle: "إجمالي تطهير المحفظة",
    portfolioPurificationDesc:
      "إجمالي المبلغ التقديري للتصدق به لتطهير التوزيعات غير المتوافقة شرعياً عبر جميع الأسهم.",
    portfolioHoldingsTitle: "مكونات المحفظة",
    portfolioEmptyTitle: "محفظتك فارغة حالياً",
    portfolioEmptyDesc:
      "أضف أول سهم من الأعلى أو انقر على '+ المحفظة' داخل تفاصيل أي سهم.",
    portfolioWeightLabel: "الوزن",
    portfolioDebtShort: "الديون",
    portfolioDepositsShort: "الودائع",
    portfolioDividendsShort: "التوزيعات التقديرية",
    portfolioCustomPctLabel: "نسبة التطهير %",
    portfolioEditButton: "تعديل",
    portfolioSaveButton: "حفظ",
    portfolioRemoveButton: "حذف",

    feedbackBadge: "خارطة طريق v4.0",
    feedbackTitle: "ساهم في تشكيل v4.0 (صوّت للميزة القادمة)",
    feedbackSubtitle: "أي ميزة ستساعدك أكثر في استثمارك المتوافق مع الشريعة؟",
    feedbackOptionLineAlerts: "تنبيهات الحالة عبر LINE",
    feedbackOptionThaiSet: "فحص كامل لأسهم السوق التايلندي SET",
    feedbackOptionZakatPdf: "تقرير PDF للزكاة والتطهير",
    feedbackCommentPlaceholder: "ملاحظة اختيارية أو رمز سهم مقترح...",
    feedbackContactPlaceholder: "البريد الإلكتروني أو معرّف LINE (اختياري)",
    feedbackSubmitButton: "إرسال التصويت",
    feedbackSubmitting: "جاري الإرسال...",
    feedbackThankYouTitle: "شكراً لمشاركتك!",
    feedbackThankYouDesc:
      "تساعدنا ملاحظاتك في تحديد أولويات التطوير للإصدار v4.0.",
    feedbackErrorSelect: "يرجى اختيار ميزة أولاً.",
    feedbackErrorGeneric: "تعذر إرسال تصويتك حالياً. يرجى المحاولة مرة أخرى.",

    footerMethodologyTitle: "منهجية الفحص (معيار أيوفي الشرعي 21)",
    footerRuleRevenue: "الإيرادات غير المتوافقة من الأنشطة المحرمة",
    footerRuleDebt: "الديون الربوية نسبةً إلى القيمة السوقية",
    footerRuleDeposits: "الودائع الربوية نسبةً إلى القيمة السوقية",
    footerFxNote:
      "يتم توحيد البيانات المالية للأسهم العالمية تلقائياً باستخدام أسعار صرف العملات المباشرة.",
    footerDisclaimerTitle: "إخلاء المسؤولية وملاحظات البيانات",
    footerDisclaimerBeforeCode: "يستخدم الفحص المباشر بيانات Yahoo Finance",
    footerDisclaimerAfterCode:
      "كمؤشر متحفظ للودائع الربوية. هذه الأداة للأغراض المعلوماتية فقط ولا تُعد نصيحة مالية أو فتوى شرعية. تحقق دائماً من التقارير المالية الرسمية وإيضاحات القوائم المالية، خاصة للتمييز بين الودائع التقليدية وودائع البنوك الإسلامية المتوافقة مع الشريعة.",
  },
};
