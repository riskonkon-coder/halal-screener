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
  shariahGuideButton: string;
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
  zakatButton: string;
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
  metricForwardPe: string;
  metricDividendYield: string;
  metricFreeCashFlow: string;
  metricDebtToEquity: string;
  metricMarketCap: string;
  metric52WeekRange: string;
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
  portfolioCurrencyLabel: string;
  portfolioPurchaseDateLabel: string;
  portfolioQuantityLabel: string;
  portfolioQuantityPlaceholder: string;
  portfolioQuantityShort: string;
  portfolioHawlLabel: string;
  portfolioHawlDaysUnit: string;
  portfolioHawlCompletionLabel: string;
  portfolioHawlStatusHolding: string;
  portfolioHawlStatusApproaching: string;
  portfolioHawlStatusComplete: string;
  portfolioHawlMissingPrompt: string;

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
  footerGuideButton: string;
  footerDisclaimerTitle: string;
  footerDisclaimerText: string;

  // Shariah Guide Modal (v3.2)
  shariahGuide: ShariahGuideContent;

  // Zakat Calculator Modal (v3.3)
  zakatCalculator: ZakatCalculatorContent;
}

export interface ZakatCalculatorContent {
  modalTitle: string;
  modalSubtitle: string;
  closeAria: string;

  // Step 1: Nisab & Calendar
  step1Title: string;
  currencyLabel: string;
  nisabStandardLabel: string;
  nisabGoldOption: string;
  nisabSilverOption: string;
  pricePerGramGold: string;
  pricePerGramSilver: string;
  goldTypeLabel: string;
  thaiGoldLabel: string;
  pureGoldLabel: string;
  goldPricePerBahtLabel: string;
  goldPricePerGramLabel: string;
  thaiGoldWeightLabel: string;
  thaiGoldSalungLabel: string;
  goldValueLabel: string;
  goldConversionHint: string;
  thaiGoldModeLabel: string;
  thaiGold965Option: string;
  thaiGold9999Option: string;
  thaiGoldBahtPriceLabel: string;
  thaiGoldPureRateNote: string;
  thaiGoldNisabBahtUnit: string;
  goldLastUpdatedLabel: string;
  goldRefreshButton: string;
  goldRefreshingLabel: string;
  goldFallbackNote: string;
  calendarLabel: string;
  calendarLunar: string;
  calendarSolar: string;

  // Step 2: Stock Zakat
  step2Title: string;
  step2Subtitle: string;
  importPortfolioButton: string;
  importedPortfolioMsg: string;
  emptyPortfolioMsg: string;
  addStockRowButton: string;
  applyAllIntentLabel: string;
  stockTickerPlaceholder: string;
  stockValuePlaceholder: string;
  intentTrading: string;
  intentLongTerm: string;
  intentCompanyPays: string;
  zakatablePctLabel: string;
  zakatableAmountShort: string;
  removeRowAria: string;
  noStocksNote: string;
  fxBoxTitle: string;
  fxConvertedShort: string;

  // Step 3: Other Assets & Liabilities
  step3Title: string;
  cashLabel: string;
  goldSilverLabel: string;
  thaiGoldWeightHelperLabel: string;
  thaiGoldBahtUnit: string;
  thaiGoldSalungUnit: string;
  inventoryCryptoLabel: string;
  debtsLabel: string;

  // Step 4: Summary Result
  step4Title: string;
  totalStocksZakatable: string;
  totalOtherNet: string;
  netZakatableWealth: string;
  nisabThresholdLabel: string;
  statusAboveNisab: string;
  statusBelowNisab: string;
  zakatRateLabel: string;
  totalZakatPayable: string;
  shariahRefNote: string;
}

export interface ShariahGuideContent {
  modalTitle: string;
  modalSubtitle: string;
  closeAria: string;
  tabs: {
    principles: string;
    standards: string;
    purification: string;
    transparency: string;
  };
  principles: {
    sharikahTitle: string;
    sharikahBody: string;
    sharikahRef: string;
    classesTitle: string;
    class1Title: string;
    class1Body: string;
    class2Title: string;
    class2Body: string;
    class3Title: string;
    class3Body: string;
    ikhtilafTitle: string;
    ikhtilafIntro: string;
    strictViewTitle: string;
    strictViewScholars: string;
    strictViewBody: string;
    conditionalViewTitle: string;
    conditionalViewScholars: string;
    conditionalViewBody: string;
  };
  standards: {
    intro: string;
    colMetric: string;
    colAaoifi: string;
    colDjim: string;
    colStrict: string;
    rowRevenue: string;
    rowDebt: string;
    rowDeposits: string;
    rowDenominator: string;
    rowSuitedFor: string;
    aaoifiRevenue: string;
    djimRevenue: string;
    strictRevenue: string;
    aaoifiDebt: string;
    djimDebt: string;
    strictDebt: string;
    aaoifiDeposits: string;
    djimDeposits: string;
    strictDeposits: string;
    aaoifiDenom: string;
    djimDenom: string;
    strictDenom: string;
    aaoifiSuited: string;
    djimSuited: string;
    strictSuited: string;
  };
  purification: {
    whyTitle: string;
    whyBody: string;
    formulaTitle: string;
    formulaText: string;
    formulaNote: string;
    spendingTitle: string;
    spendingBody: string;
    warningNote: string;
  };
  transparency: {
    intro: string;
    debtTitle: string;
    debtBody: string;
    cashTitle: string;
    cashBody: string;
    sectorTitle: string;
    sectorBody: string;
    verifyTitle: string;
    verifyBody: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en: {
    appTitle: "Mizan Invest",
    appSubtitle: "Global Halal Stock Screener & Shariah Zakat Calculator",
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
    shariahGuideButton: "Shariah Guide & Dalil",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      FTSE: "FTSE (Assets)",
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
    zakatButton: "Zakat Calculator",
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
    metricRevenueGrowth: "Revenue Growth (YoY)",
    metricProfitMargin: "Net Margin (TTM)",
    metricRoe: "ROE (TTM)",
    metricPeRatio: "P/E Ratio (TTM)",
    metricForwardPe: "Forward P/E",
    metricDividendYield: "Dividend Yield (TTM)",
    metricFreeCashFlow: "Free Cash Flow (TTM)",
    metricDebtToEquity: "Debt-to-Equity (D/E)",
    metricMarketCap: "Market Cap",
    metric52WeekRange: "52-Week Range",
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
    portfolioCurrencyLabel: "Currency",
    portfolioPurchaseDateLabel: "Purchase Date (Optional)",
    portfolioQuantityLabel: "Quantity / Shares (Optional)",
    portfolioQuantityPlaceholder: "e.g., 10",
    portfolioQuantityShort: "Qty",
    portfolioHawlLabel: "Hawl (حول)",
    portfolioHawlDaysUnit: "days",
    portfolioHawlCompletionLabel: "Est. Hawl date",
    portfolioHawlStatusHolding: "Holding",
    portfolioHawlStatusApproaching: "Approaching Hawl",
    portfolioHawlStatusComplete: "Hawl Complete",
    portfolioHawlMissingPrompt: "No purchase date — edit to track Hawl (حول)",

    feedbackBadge: "v4.0 Roadmap",
    feedbackTitle: "Help Shape v4.0 (Vote Next Feature)",
    feedbackSubtitle:
      "Which feature would help your halal investing workflow most?",
    feedbackOptionLineAlerts: "LINE Status Alerts",
    feedbackOptionThaiSet: "Thai SET Full Screening",
    feedbackOptionZakatPdf: "Zakat & Purification (Tathir) PDF Report",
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
    footerGuideButton: "Read Full Shariah Methodology & Fiqh Evidence",
    footerDisclaimerTitle: "Disclaimer & Data Notes",
    footerDisclaimerText:
      "Financial ratios are calculated from live market capitalization, exchange-rate conversions, and reported balance-sheet figures (using total reported cash and short-term deposits as a conservative proxy for interest-bearing deposits). Zakat Nisab estimates use live gold reference prices when available. This tool is for informational purposes only and is not financial advice or a formal religious ruling. Always verify official financial statements (such as Form 56-1 One Report or Form 10-K) and consult qualified Shariah scholars or licensed financial advisors.",

    shariahGuide: {
      modalTitle: "Shariah Methodology, Fiqh Evidence & Standards Guide",
      modalSubtitle:
        "Verify the Islamic legal basis, scholarly views, and financial rules behind every screening decision.",
      closeAria: "Close Shariah guide",
      tabs: {
        principles: "Core Principles & Dalil",
        standards: "3 Standards Compared",
        purification: "Purification (Tathir)",
        transparency: "Data & Limitations",
      },
      principles: {
        sharikahTitle: "1. Legal Status of Company Shares (Sharikah)",
        sharikahBody:
          "Owning shares in a publicly traded company represents an undivided ownership stake (partnership / Sharikah) in the company's underlying assets, business operations, and liabilities—not merely a tradable paper certificate.",
        sharikahRef:
          "Reference: International Islamic Fiqh Academy (IIFA) Resolution No. 63 (1/7), 1992 & AAOIFI Shariah Standard No. 21.",
        classesTitle: "2. Three Classifications of Companies",
        class1Title: "Prohibited Business (Muharramah)",
        class1Body:
          "Companies whose core activity is Haram (e.g., conventional banking/riba, alcohol, gambling, pork, adult entertainment, tobacco). Unanimously prohibited based on Quran Al-Ma'idah 5:2 ('Do not cooperate in sin and aggression').",
        class2Title: "Pure Halal (Naqiyyah)",
        class2Body:
          "Companies with permissible core activities and 0% interest-bearing debt or interest-bearing deposits. Unanimously permissible to invest in.",
        class3Title: "Mixed Companies (Mukhtalitah)",
        class3Body:
          "Companies with permissible core businesses (e.g., technology, healthcare, energy) that occasionally use conventional interest-bearing loans or bank deposits.",
        ikhtilafTitle: "3. Scholarly Difference (Ikhtilaf) on Mixed Companies",
        ikhtilafIntro:
          "Contemporary Islamic jurists hold two well-established views regarding Mixed Companies. This app lets you choose the standard that aligns with your conviction:",
        strictViewTitle: "Strict View (Prohibition — 0% Tolerance)",
        strictViewScholars:
          "Permanent Committee (Al-Lajnah Ad-Da'imah), Muslim World League Fiqh Council (Res. 14/4), Sheikh Ibn Baz & Sheikh Ibn Uthaymeen.",
        strictViewBody:
          "Holds that any involvement in Riba—even a small percentage—is prohibited based on the clear texts forbidding Riba (Quran Al-Baqarah 2:278–279; Sahih Muslim 1598) and the principle of blocking the means to harm (Sadd adh-Dhara'i). Choose the 'Strict (0%)' standard if you follow this view.",
        conditionalViewTitle: "Conditional Permissibility View (Quantitative Caps)",
        conditionalViewScholars:
          "AAOIFI Shariah Standard No. 21, Al Rajhi Bank Shariah Board (Res. 485), and Dow Jones Islamic Market (DJIM) Shariah Board.",
        conditionalViewBody:
          "Permits investing in mixed companies under strict quantitative caps based on Fiqh maxims: Qa'idat at-Tabi'iyyah (subordinate elements are excused when the primary activity is lawful) and Al-Hajah al-'Ammah (public economic need), provided incidental non-compliant income is strictly purified (Purification / Tathir).",
      },
      standards: {
        intro:
          "Compare the three screening standards built into this screener. You can switch between them at any time.",
        colMetric: "Criterion",
        colAaoifi: "AAOIFI (<30%)",
        colDjim: "DJIM (<33%)",
        colStrict: "Strict / Pure (0%)",
        rowRevenue: "Prohibited Revenue",
        rowDebt: "Interest-Bearing Debt",
        rowDeposits: "Interest-Bearing Deposits",
        rowDenominator: "Denominator Basis",
        rowSuitedFor: "Best Suited For",
        aaoifiRevenue: "< 5% of total revenue",
        djimRevenue: "< 5% of total revenue",
        strictRevenue: "0% (None allowed)",
        aaoifiDebt: "< 30% of Market Cap",
        djimDebt: "< 33% of Market Cap",
        strictDebt: "0% (No interest debt)",
        aaoifiDeposits: "< 30% of Market Cap",
        djimDeposits: "< 33% of Market Cap",
        strictDeposits: "0% (No interest cash)",
        aaoifiDenom: "Live Market Cap",
        djimDenom: "24-month avg Market Cap (live Market Cap used as proxy here)",
        strictDenom: "Zero-tolerance on debt & deposits",
        aaoifiSuited: "Global institutional benchmark & most Shariah investors",
        djimSuited: "Investors following Dow Jones / S&P Islamic index rules",
        strictSuited: "Conservative investors avoiding all mixed companies",
      },
      purification: {
        whyTitle: "Why is Purification (Tathir) Obligatory?",
        whyBody:
          "Under AAOIFI Shariah Standard No. 21 (Clause 3/4/6), when an investor holds shares in a permissible mixed company that earns incidental non-compliant revenue (e.g., minor bank interest under 5%), the shareholder must cleanse that exact proportion from their income.",
        formulaTitle: "How to Calculate Purification",
        formulaText: "Purification Amount = Dividends Received × (Non-Compliant Revenue %)",
        formulaNote:
          "Use the built-in Purification Calculator inside any stock's detail modal or in the Portfolio Scanner to estimate this amount automatically.",
        spendingTitle: "Where Must Purified Funds Be Spent?",
        spendingBody:
          "Purified funds must be given to charitable causes or public welfare (e.g., helping the poor, medical aid, education, or public infrastructure) with the intention of ridding oneself of impermissible wealth.",
        warningNote:
          "Important: Purified funds do NOT count as voluntary charity (Sadaqah) for reward, nor can they be used to fulfill obligatory Zakat or pay personal taxes.",
      },
      transparency: {
        intro:
          "We are transparent about how live market quotes, financial statement figures, and gold reference prices are used across Shariah screening and Zakat calculations.",
        debtTitle: "Interest-Bearing Debt Ratio",
        debtBody:
          "Screening divides total reported short-term and long-term debt by live market capitalization (with automatic FX normalization for international equities). Reported total debt may occasionally include non-interest lease obligations or Islamic Sukuk.",
        cashTitle: "Interest-Bearing Deposits (Conservative Proxy)",
        cashBody:
          "Public market data feeds do not separate conventional interest-bearing deposits from non-interest cash or Islamic bank accounts. We use total reported cash and short-term deposits as a conservative proxy—so some companies may appear stricter than their actual Shariah ratio.",
        sectorTitle: "Core Business Activity & Live Market / Gold Data",
        sectorBody:
          "Core business screening maps company sector and industry classifications against prohibited activities (conventional banking, insurance, gambling, alcohol, tobacco, etc.). Live stock quotes, FX rates, and gold reference prices power screening ratios and Zakat Nisab estimates, falling back to reference rates if a live feed is unavailable.",
        verifyTitle: "Verify Official Filings & Consult Qualified Advisors",
        verifyBody:
          "Before making any investment or religious decision, review the company's official financial statements (such as Form 56-1 One Report for Thai SET equities or Form 10-K / annual reports for global equities) and footnotes to distinguish conventional deposits from Islamic bank accounts and Sukuk, and consult qualified Shariah scholars or licensed financial advisors.",
      },
    },

    zakatCalculator: {
      modalTitle: "Zakat Calculator (AAOIFI Standard No. 35)",
      modalSubtitle:
        "Calculate your annual Zakat on stocks, savings, gold, and business assets after completing one Hawl (year).",
      closeAria: "Close Zakat calculator",

      step1Title: "1. Nisab & Calendar Basis",
      currencyLabel: "Currency",
      nisabStandardLabel: "Nisab Standard",
      nisabGoldOption: "Gold (85g — AAOIFI Primary)",
      nisabSilverOption: "Silver (595g)",
      pricePerGramGold: "Gold Price / Gram",
      pricePerGramSilver: "Silver Price / Gram",
      goldTypeLabel: "Gold Type",
      thaiGoldLabel: "Thai Gold 96.5% (Baht)",
      pureGoldLabel: "Pure Gold 99.99% (Gram)",
      goldPricePerBahtLabel: "Gold Price / 1 Baht (THB)",
      goldPricePerGramLabel: "Gold Price / Gram (THB)",
      thaiGoldWeightLabel: "Thai Gold Weight (Baht)",
      thaiGoldSalungLabel: "Salung (Optional)",
      goldValueLabel: "Gold & Silver Value (THB)",
      goldConversionHint:
        "1 Baht of 96.5% gold ≈ 14.71g pure gold. 85g Nisab ≈ 5.78 Baht.",
      thaiGoldModeLabel: "Thai Gold Weight Mode",
      thaiGold965Option: "Thai Gold 96.5% (Baht)",
      thaiGold9999Option: "Pure Gold 99.99% (Gram)",
      thaiGoldBahtPriceLabel: "1 Baht Gold Bar Price (96.5%)",
      thaiGoldPureRateNote: "24K Pure Gold",
      thaiGoldNisabBahtUnit: "Baht (96.5% Gold)",
      goldLastUpdatedLabel: "Last updated",
      goldRefreshButton: "Refresh",
      goldRefreshingLabel: "Updating...",
      goldFallbackNote: "Reference fallback",
      calendarLabel: "Hawl (Year) Basis",
      calendarLunar: "Lunar / Hijri (2.5%)",
      calendarSolar: "Solar / Gregorian (2.577%)",

      step2Title: "2. Stock Zakat (AAOIFI Std 35 & Fiqh Academy Res. 28)",
      step2Subtitle:
        "Import holdings from your Portfolio or add stocks manually, then choose your holding intent.",
      importPortfolioButton: "Import from My Portfolio",
      importedPortfolioMsg: "Imported holdings from your Portfolio.",
      emptyPortfolioMsg: "Your Portfolio is currently empty. Add stocks manually below.",
      addStockRowButton: "+ Add Stock",
      applyAllIntentLabel: "Set all stocks to:",
      stockTickerPlaceholder: "Ticker (e.g. AAPL)",
      stockValuePlaceholder: "Market Value",
      intentTrading: "Active Trading (100% Market Value)",
      intentLongTerm: "Long-Term Investment (30% Proxy / Custom)",
      intentCompanyPays: "Company Already Pays Zakat (Exempt)",
      zakatablePctLabel: "Zakatable %",
      zakatableAmountShort: "Zakatable",
      removeRowAria: "Remove stock row",
      noStocksNote: "No stocks added yet. Click 'Import from My Portfolio' or '+ Add Stock'.",
      fxBoxTitle: "Auto FX Conversion (Editable)",
      fxConvertedShort: "Converted",

      step3Title: "3. Other Zakatable Assets & Short-Term Liabilities",
      cashLabel: "Cash & Bank Savings",
      goldSilverLabel: "Gold & Silver Value",
      thaiGoldWeightHelperLabel: "Quick Thai Gold 96.5% Weight Helper",
      thaiGoldBahtUnit: "Baht",
      thaiGoldSalungUnit: "Salung (¼ Baht)",
      inventoryCryptoLabel: "Business Inventory / Crypto",
      debtsLabel: "Minus: Short-Term Due Debts",

      step4Title: "4. Zakat Summary Result",
      totalStocksZakatable: "Zakatable Stock Value",
      totalOtherNet: "Other Net Zakatable Assets",
      netZakatableWealth: "Total Net Zakatable Wealth",
      nisabThresholdLabel: "Current Nisab Threshold",
      statusAboveNisab: "Above Nisab — Zakat Obligatory",
      statusBelowNisab: "Below Nisab — No Zakat Due",
      zakatRateLabel: "Applied Rate",
      totalZakatPayable: "Total Zakat Payable",
      shariahRefNote:
        "Reference: AAOIFI Shariah Standard No. 35 (Zakat) & International Islamic Fiqh Academy Resolution No. 28 (4/3). Zakat is due when net zakatable wealth meets or exceeds Nisab for one full Hawl. For long-term stocks, 30% is a widely used proxy when exact balance-sheet zakatable assets per share are unavailable.",
    },
  },

  th: {
    appTitle: "Mizan Invest",
    appSubtitle: "คัดกรองหุ้นฮาลาลระดับโลกและคำนวณซะกาตตามมาตรฐานสากล",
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
    shariahGuideButton: "หลักการศาสนาและหลักฐาน",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      FTSE: "FTSE (สินทรัพย์)",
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
    zakatButton: "คำนวณซะกาต",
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
    metricRevenueGrowth: "การเติบโตของรายได้ (YoY)",
    metricProfitMargin: "อัตรากำไรสุทธิ (TTM)",
    metricRoe: "ROE (TTM)",
    metricPeRatio: "P/E Ratio (TTM)",
    metricForwardPe: "Forward P/E",
    metricDividendYield: "อัตราเงินปันผล (TTM)",
    metricFreeCashFlow: "กระแสเงินสดอิสระ (TTM)",
    metricDebtToEquity: "หนี้สินต่อทุน (D/E)",
    metricMarketCap: "มูลค่าตลาด (Market Cap)",
    metric52WeekRange: "กรอบราคา 52 สัปดาห์",
    metricNotAvailable: "ไม่มีข้อมูล",
    trendChartTitle: "แนวโน้มรายได้เทียบกับกำไรสุทธิ",
    legendRevenue: "รายได้",
    legendNetIncome: "กำไรสุทธิ",

    purificationTitle: "เครื่องคำนวณการชำระล้างรายได้ ตัตฮีร (Purification)",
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
    portfolioPurificationTitle: "ยอดชำระล้างรายได้รวมทั้งพอร์ต ตัตฮีร (Purification)",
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
    portfolioCurrencyLabel: "สกุลเงิน",
    portfolioPurchaseDateLabel: "วันที่ซื้อ (ไม่บังคับ)",
    portfolioQuantityLabel: "จำนวนหุ้น/หน่วย (ไม่บังคับ)",
    portfolioQuantityPlaceholder: "เช่น 10",
    portfolioQuantityShort: "จำนวน",
    portfolioHawlLabel: "ฮาวล์ (حول)",
    portfolioHawlDaysUnit: "วัน",
    portfolioHawlCompletionLabel: "ครบฮาวล์โดยประมาณ",
    portfolioHawlStatusHolding: "กำลังถือครอง",
    portfolioHawlStatusApproaching: "ใกล้ครบฮาวล์",
    portfolioHawlStatusComplete: "ครบฮาวล์แล้ว",
    portfolioHawlMissingPrompt: "ยังไม่ระบุวันที่ซื้อ — กดแก้ไขเพื่อคำนวณฮาวล์ (حول)",

    feedbackBadge: "แผนพัฒนา v4.0",
    feedbackTitle: "ร่วมกำหนดทิศทาง v4.0 (โหวตฟีเจอร์ถัดไป)",
    feedbackSubtitle:
      "ฟีเจอร์ใดที่จะช่วยให้การลงทุนหุ้นฮะลาลของคุณสะดวกที่สุด?",
    feedbackOptionLineAlerts: "แจ้งเตือนสถานะผ่าน LINE",
    feedbackOptionThaiSet: "คัดกรองหุ้นไทย SET เต็มรูปแบบ",
    feedbackOptionZakatPdf: "รายงาน PDF ซะกาตและตัตฮีร (Purification)",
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
    footerGuideButton: "อ่านหลักการศาสนา หลักฐานฟิกฮ์ และเกณฑ์มาตรฐานฉบับเต็ม",
    footerDisclaimerTitle: "ข้อสงวนสิทธิ์และหมายเหตุข้อมูล",
    footerDisclaimerText:
      "อัตราส่วนทางการเงินคำนวณจากมูลค่าตลาดสด อัตราแลกเปลี่ยน และข้อมูลจากงบการเงินที่รายงาน (โดยใช้เงินสดและเงินฝากระยะสั้นรวมเป็นตัวแทนเชิงอนุรักษ์นิยมสำหรับเงินฝากที่มีดอกเบี้ย) ส่วนเกณฑ์นิศอบซะกาตอ้างอิงราคาทองคำสดเมื่อพร้อมใช้งาน เครื่องมือนี้จัดทำขึ้นเพื่อเป็นข้อมูลเท่านั้น ไม่ใช่คำแนะนำทางการเงินหรือคำวินิจฉัยทางศาสนา โปรดตรวจสอบงบการเงินฉบับทางการ (เช่น แบบ 56-1 One Report หรือ Form 10-K) และปรึกษาผู้ทรงคุณวุฒิทางศาสนาหรือที่ปรึกษาทางการเงินที่ได้รับอนุญาต",

    shariahGuide: {
      modalTitle: "คู่มือหลักการชารีอะห์ หลักฐานฟิกฮ์ และมาตรฐานการคัดกรอง",
      modalSubtitle:
        "ตรวจสอบหลักฐานทางศาสนา ทัศนะของนักวิชาการ และเกณฑ์ทางการเงินเบื้องหลังการคัดกรองหุ้นทุกตัว",
      closeAria: "ปิดคู่มือชารีอะห์",
      tabs: {
        principles: "หลักการพื้นฐานและหลักฐาน",
        standards: "เปรียบเทียบ 3 มาตรฐาน",
        purification: "การชำระล้างรายได้ ตัตฮีร (Purification)",
        transparency: "ความโปร่งใสและข้อจำกัด",
      },
      principles: {
        sharikahTitle: "1. สถานะของหุ้นบริษัทในฐานะหุ้นส่วน (ชาริกะห์ / Sharikah)",
        sharikahBody:
          "การถือหุ้นในบริษัทมหาชนถือเป็นการร่วมเป็นเจ้าของ (หุ้นส่วน / ชาริกะห์) ในทรัพย์สิน กิจการ และหนี้สินของบริษัทตามสัดส่วน ไม่ใช่เพียงแค่ตราสารกระดาษสำหรับซื้อขายเก็งกำไร",
        sharikahRef:
          "อ้างอิง: มติสภานิติศาสตร์อิสลามนานาชาติ (IIFA) ที่ 63 (1/7) ปี 1992 และมาตรฐานชารีอะห์ AAOIFI ฉบับที่ 21",
        classesTitle: "2. การจำแนกประเภทบริษัท 3 กลุ่ม",
        class1Title: "บริษัทที่ประกอบกิจการต้องห้าม (มุฮัรรอมะห์ / Muharramah)",
        class1Body:
          "บริษัทที่ธุรกิจหลักเป็นสิ่งต้องห้าม เช่น ธนาคารดอกเบี้ย (ริบา) สุรา การพนัน สุกร สื่อลามก หรือยาสูบ เป็นที่ต้องห้ามโดยเอกฉันท์ตามอัลกุรอาน ซูเราะห์อัลมาอิดะห์ 5:2 (และจงอย่าช่วยเหลือกันในเรื่องบาปและการละเมิด)",
        class2Title: "บริษัทฮะลาลบริสุทธิ์ (นะกียะห์ / Naqiyyah)",
        class2Body:
          "บริษัทที่ธุรกิจหลักเป็นที่อนุมัติ และไม่มีหนี้สินหรือเงินฝากที่มีดอกเบี้ย (ริบา 0%) เป็นที่อนุมัติให้ลงทุนได้โดยเอกฉันท์",
        class3Title: "บริษัทแบบผสม (มุคตะลิเฏาะห์ / Mukhtalitah)",
        class3Body:
          "บริษัทที่ธุรกิจหลักเป็นที่อนุมัติ (เช่น เทคโนโลยี การแพทย์ พลังงาน) แต่มีการกู้ยืมหรือฝากเงินกับธนาคารทั่วไปที่มีริบา (ดอกเบี้ย) ปะปนอยู่บางส่วน",
        ikhtilafTitle: "3. ความเห็นต่างทางวิชาการ (อิคติลาฟ) กรณีบริษัทแบบผสม",
        ikhtilafIntro:
          "นักวิชาการอิสลามร่วมสมัยมี 2 ทัศนะหลักเกี่ยวกับบริษัทแบบผสม แอปนี้เปิดให้คุณเลือกมาตรฐานที่ตรงกับความเชื่อมั่นของคุณ:",
        strictViewTitle: "ทัศนะเข้มงวด (ไม่อนุมัติ — เกณฑ์ 0%)",
        strictViewScholars:
          "คณะกรรมการถาวรเพื่อการวิจัยและฟัตวา (อัลลัจนะห์ อัดดาอิมะห์), สภานิติศาสตร์สันนิบาตโลกมุสลิม (มติที่ 14/4), เชคอิบนุบาซ และเชคอิบนุอุษัยมีน",
        strictViewBody:
          "เห็นว่าการเข้าไปเกี่ยวข้องกับริบา (ดอกเบี้ย) แม้เพียงเล็กน้อยถือเป็นที่ต้องห้าม ตามหลักฐานที่ชัดเจนในการห้ามริบา (อัลกุรอาน อัลบะเกาะเราะห์ 2:278–279; เศาะฮีห์มุสลิม 1598) และหลักการปิดช่องทางสู่ความเสียหาย (ซัดดุซซะรออิอ์) หากคุณยึดถือทัศนะนี้ ให้เลือกมาตรฐาน 'เข้มงวด (0%)'",
        conditionalViewTitle: "ทัศนะอนุมัติแบบมีเงื่อนไข (จำกัดสัดส่วนเข้มงวด)",
        conditionalViewScholars:
          "มาตรฐานชารีอะห์ AAOIFI ฉบับที่ 21, คณะกรรมการชารีอะห์ธนาคารอัลรอญิฮี (มติที่ 485) และคณะกรรมการชารีอะห์ดัชนี Dow Jones Islamic Market (DJIM)",
        conditionalViewBody:
          "อนุญาตให้ลงทุนในบริษัทแบบผสมได้ภายใต้เพดานสัดส่วนที่เข้มงวด โดยอ้างอิงหลักนิติศาสตร์อิสลามเรื่อง 'สิ่งที่ตามมาเป็นส่วนน้อยย่อมได้รับการผ่อนผัน' (กออิดะห์ อัตตาบิอียะห์) และ 'ความจำเป็นส่วนรวมทางเศรษฐกิจ' (อัลฮาญะห์ อัลอัมมะห์) พร้อมกำหนดหน้าที่ต้องทำการชำระล้างรายได้ ตัตฮีร (Purification)",
      },
      standards: {
        intro:
          "เปรียบเทียบเกณฑ์การคัดกรองทั้ง 3 มาตรฐานที่มีให้เลือกในแอป คุณสามารถสลับมาตรฐานได้ทุกเมื่อ",
        colMetric: "เกณฑ์การตรวจสอบ",
        colAaoifi: "AAOIFI (<30%)",
        colDjim: "DJIM (<33%)",
        colStrict: "เข้มงวด / บริสุทธิ์ (0%)",
        rowRevenue: "รายได้จากกิจการต้องห้าม",
        rowDebt: "หนี้สินที่มีดอกเบี้ย",
        rowDeposits: "เงินฝากที่มีดอกเบี้ย",
        rowDenominator: "ฐานตัวหาร (มูลค่าตลาด)",
        rowSuitedFor: "เหมาะสำหรับใคร",
        aaoifiRevenue: "< 5% ของรายได้รวม",
        djimRevenue: "< 5% ของรายได้รวม",
        strictRevenue: "0% (ไม่อนุญาตเลย)",
        aaoifiDebt: "< 30% ของมูลค่าตลาด",
        djimDebt: "< 33% ของมูลค่าตลาด",
        strictDebt: "0% (ไม่มีหนี้ดอกเบี้ย)",
        aaoifiDeposits: "< 30% ของมูลค่าตลาด",
        djimDeposits: "< 33% ของมูลค่าตลาด",
        strictDeposits: "0% (ไม่มีเงินฝากดอกเบี้ย)",
        aaoifiDenom: "มูลค่าตลาดปัจจุบัน (Live Market Cap)",
        djimDenom: "มูลค่าตลาดเฉลี่ย 24 เดือน (แอปนี้ใช้มูลค่าตลาดสดเป็นค่าประมาณ)",
        strictDenom: "ไม่ยอมรับหนี้และเงินฝากที่มีดอกเบี้ยเลย",
        aaoifiSuited: "มาตรฐานสากลที่สถาบันการเงินอิสลามและนักลงทุนส่วนใหญ่ยึดถือ",
        djimSuited: "นักลงทุนที่อ้างอิงเกณฑ์ดัชนี Dow Jones / S&P Islamic",
        strictSuited: "นักลงทุนสายอนุรักษ์นิยมที่หลีกเลี่ยงบริษัทแบบผสมทั้งหมด",
      },
      purification: {
        whyTitle: "ทำไมต้องทำการชำระล้างรายได้ ตัตฮีร (Purification / التطهير)?",
        whyBody:
          "ตามมาตรฐานชารีอะห์ AAOIFI ฉบับที่ 21 (ข้อ 3/4/6) เมื่อนักลงทุนถือหุ้นในบริษัทแบบผสมที่ผ่านเกณฑ์แต่มีรายได้ที่ไม่สอดคล้องชารีอะห์ปะปนเล็กน้อย (เช่น ดอกเบี้ยเงินฝากต่ำกว่า 5%) ผู้ถือหุ้นมีหน้าที่ต้องแยกสัดส่วนรายได้นั้นออกไปชำระล้าง",
        formulaTitle: "สูตรคำนวณยอดชำระล้างรายได้",
        formulaText: "ยอดชำระล้าง = เงินปันผลที่ได้รับ × (สัดส่วนรายได้ที่ไม่สอดคล้องชารีอะห์ %)",
        formulaNote:
          "คุณสามารถใช้ 'เครื่องคำนวณการชำระล้างรายได้ ตัตฮีร (Purification)' ในหน้ารายละเอียดหุ้นแต่ละตัว หรือในหน้าพอร์ตโฟลิโอเพื่อคำนวณอัตโนมัติได้ทันที",
        spendingTitle: "เงินที่ชำระล้างแล้วต้องนำไปใช้ที่ใด?",
        spendingBody:
          "ต้องนำไปบริจาคเพื่อสาธารณประโยชน์หรือการกุศล (เช่น ช่วยเหลือผู้ยากไร้ การแพทย์ การศึกษา หรือสาธารณูปโภค) ด้วยเจตนาขจัดทรัพย์ที่ไม่ฮะลาลออกจากตัว",
        warningNote:
          "ข้อควรระวัง: เงินส่วนนี้ไม่ถือเป็นการทำทานสมัครใจ (ศอดะเกาะห์) เพื่อหวังผลบุญ และไม่สามารถนำไปหักกลบแทนการจ่ายซะกาตภาคบังคับหรือภาษีส่วนตัวได้",
      },
      transparency: {
        intro:
          "เรามุ่งมั่นให้ความโปร่งใสเกี่ยวกับวิธีนำข้อมูลราคาตลาดสด ตัวเลขงบการเงิน และราคาทองคำอ้างอิงมาใช้ในการคัดกรองชารีอะห์และการคำนวณซะกาต",
        debtTitle: "อัตราส่วนหนี้สินที่มีดอกเบี้ย",
        debtBody:
          "ระบบคำนวณจากหนี้สินระยะสั้นและระยะยาวรวมที่รายงาน หารด้วยมูลค่าตลาดสด (พร้อมแปลงสกุลเงินอัตโนมัติสำหรับหุ้นต่างประเทศ) ทั้งนี้หนี้สินรวมที่รายงานอาจรวมหนี้สินตามสัญญาเช่าที่ไม่มีดอกเบี้ยหรือศุกูก (Sukuk) ไว้ด้วยในบางบริษัท",
        cashTitle: "เงินฝากที่มีดอกเบี้ย (ตัวแทนเชิงอนุรักษ์นิยม)",
        cashBody:
          "แหล่งข้อมูลตลาดสาธารณะไม่ได้แยกเงินฝากธนาคารทั่วไปที่มีดอกเบี้ยออกจากเงินสดหรือบัญชีธนาคารอิสลาม ระบบจึงใช้ยอดเงินสดและเงินฝากระยะสั้นรวมเป็นตัวแทนเชิงอนุรักษ์นิยม ทำให้บางบริษัทอาจดูเข้มงวดกว่าสัดส่วนชารีอะห์จริง",
        sectorTitle: "กิจกรรมธุรกิจหลัก และข้อมูลตลาด/ทองคำสด",
        sectorBody:
          "การคัดกรองธุรกิจหลักอ้างอิงหมวดธุรกิจและอุตสาหกรรมเพื่อกรองกิจการต้องห้าม (ธนาคารทั่วไป ประกันภัย การพนัน สุรา ยาสูบ ฯลฯ) ส่วนราคาหุ้นสด อัตราแลกเปลี่ยน และราคาทองคำอ้างอิงถูกนำมาใช้คำนวณอัตราส่วนคัดกรองและเกณฑ์นิศอบซะกาต โดยจะใช้ราคาอ้างอิงสำรองหากข้อมูลสดไม่พร้อมใช้งาน",
        verifyTitle: "ตรวจสอบงบการเงินทางการและปรึกษาผู้เชี่ยวชาญ",
        verifyBody:
          "ก่อนตัดสินใจลงทุนหรือดำเนินการทางศาสนา ควรตรวจสอบงบการเงินฉบับทางการของบริษัท (เช่น แบบ 56-1 One Report สำหรับหุ้นไทย SET หรือ Form 10-K / รายงานประจำปีสำหรับหุ้นต่างประเทศ) และหมายเหตุประกอบงบการเงิน เพื่อแยกแยะเงินฝากธนาคารทั่วไปออกจากบัญชีธนาคารอิสลามและศุกูก พร้อมปรึกษาผู้ทรงคุณวุฒิทางศาสนาหรือที่ปรึกษาทางการเงินที่ได้รับอนุญาต",
      },
    },

    zakatCalculator: {
      modalTitle: "เครื่องคำนวณซะกาตมาตรฐานสากล (AAOIFI ฉบับที่ 35)",
      modalSubtitle:
        "คำนวณซะกาตประจำปีสำหรับหุ้น เงินออม ทองคำ และสินทรัพย์ธุรกิจ เมื่อครอบครองครบหนึ่งฮาวล์ (Hawl)",
      closeAria: "ปิดเครื่องคำนวณซะกาต",

      step1Title: "1. ตั้งค่าเกณฑ์นิศอบ (Nisab) และปฏิทินฮาวล์ (Hawl)",
      currencyLabel: "สกุลเงิน",
      nisabStandardLabel: "มาตรฐานนิศอบ (Nisab)",
      nisabGoldOption: "ทองคำ (85 กรัม — เกณฑ์หลัก AAOIFI)",
      nisabSilverOption: "เงิน (595 กรัม)",
      pricePerGramGold: "ราคาทองคำ / กรัม",
      pricePerGramSilver: "ราคาเงิน / กรัม",
      goldTypeLabel: "ชนิดทองคำ",
      thaiGoldLabel: "ทองแท่งไทย 96.5% (บาท)",
      pureGoldLabel: "ทองบริสุทธิ์ 99.99% (กรัม)",
      goldPricePerBahtLabel: "ราคาต่อ 1 บาททอง (THB)",
      goldPricePerGramLabel: "ราคาต่อกรัม (THB)",
      thaiGoldWeightLabel: "น้ำหนักทองไทย (บาท)",
      thaiGoldSalungLabel: "สลึง (ถ้ามี)",
      goldValueLabel: "มูลค่าทองคำและเงิน (THB)",
      goldConversionHint:
        "ทองแท่ง 96.5% 1 บาท ≈ 14.71 กรัมทองคำบริสุทธิ์ (นิศอบ 85 กรัม ≈ 5.78 บาท)",
      thaiGoldModeLabel: "รูปแบบราคาทองคำ (THB)",
      thaiGold965Option: "ทองแท่งไทย 96.5% (บาท)",
      thaiGold9999Option: "ทองคำบริสุทธิ์ 99.99% (กรัม)",
      thaiGoldBahtPriceLabel: "ราคาทองแท่ง 96.5% ต่อ 1 บาท",
      thaiGoldPureRateNote: "ทองคำบริสุทธิ์ 24K",
      thaiGoldNisabBahtUnit: "บาททอง 96.5%",
      goldLastUpdatedLabel: "อัปเดตล่าสุด",
      goldRefreshButton: "รีเฟรช",
      goldRefreshingLabel: "กำลังอัปเดต...",
      goldFallbackNote: "ราคาอ้างอิงสำรอง",
      calendarLabel: "ฐานปีฮาวล์ (Hawl)",
      calendarLunar: "ปีจันทรคติ / ฮิจเราะห์ (2.5%)",
      calendarSolar: "ปีสุริยคติ / สากล (2.577%)",

      step2Title: "2. ซะกาตหุ้น (มาตรฐานชารีอะห์ AAOIFI ฉบับที่ 35 และมติที่ 28)",
      step2Subtitle:
        "ดึงรายการหุ้นจากพอร์ตโฟลิโอของคุณ หรือเพิ่มหุ้นเอง แล้วเลือกเจตนาการถือครอง",
      importPortfolioButton: "นำเข้าจากพอร์ตของฉัน",
      importedPortfolioMsg: "นำเข้าหุ้นจากพอร์ตโฟลิโอเรียบร้อยแล้ว",
      emptyPortfolioMsg: "พอร์ตโฟลิโอของคุณยังว่างอยู่ สามารถเพิ่มหุ้นด้วยตนเองด้านล่าง",
      addStockRowButton: "+ เพิ่มหุ้น",
      applyAllIntentLabel: "ตั้งค่าทุกหุ้นเป็น:",
      stockTickerPlaceholder: "ชื่อย่อหุ้น (เช่น PTT.BK)",
      stockValuePlaceholder: "มูลค่าตลาด",
      intentTrading: "หุ้นเก็งกำไร / ซื้อขาย (100% ของมูลค่าตลาด)",
      intentLongTerm: "หุ้นลงทุนระยะยาว (เกณฑ์ประมาณ 30% / กำหนดเอง)",
      intentCompanyPays: "บริษัทจ่ายซะกาตแล้ว เช่น หุ้นซาอุฯ (ยกเว้น)",
      zakatablePctLabel: "สัดส่วนสินทรัพย์ซะกาต %",
      zakatableAmountShort: "ฐานซะกาต",
      removeRowAria: "ลบรายการหุ้น",
      noStocksNote: "ยังไม่มีรายการหุ้น คลิก 'นำเข้าจากพอร์ตของฉัน' หรือ '+ เพิ่มหุ้น'",
      fxBoxTitle: "อัตราแลกเปลี่ยนอัตโนมัติ (แก้ไขได้)",
      fxConvertedShort: "แปลงเป็น",

      step3Title: "3. สินทรัพย์ซะกาตอื่น ๆ และหนี้สินระยะสั้น",
      cashLabel: "เงินสดและเงินฝากธนาคาร",
      goldSilverLabel: "มูลค่าทองคำและเงิน",
      thaiGoldWeightHelperLabel: "ตัวช่วยคำนวณน้ำหนักทองไทย 96.5%",
      thaiGoldBahtUnit: "บาท",
      thaiGoldSalungUnit: "สลึง (¼ บาท)",
      inventoryCryptoLabel: "สินค้าคงคลังธุรกิจ / คริปโต",
      debtsLabel: "หัก: หนี้สินระยะสั้นที่ถึงกำหนดชำระ",

      step4Title: "4. สรุปผลการคำนวณซะกาต",
      totalStocksZakatable: "มูลค่าหุ้นที่เข้าเกณฑ์ซะกาต",
      totalOtherNet: "สินทรัพย์ซะกาตอื่น ๆ สุทธิ",
      netZakatableWealth: "ทรัพย์สินสุทธิที่เข้าเกณฑ์ซะกาต",
      nisabThresholdLabel: "เกณฑ์นิศอบ (Nisab) ปัจจุบัน",
      statusAboveNisab: "ถึงเกณฑ์นิศอบ — จำเป็นต้องจ่ายซะกาต",
      statusBelowNisab: "ต่ำกว่าเกณฑ์นิศอบ — ยังไม่ต้องจ่ายซะกาต",
      zakatRateLabel: "อัตราซะกาตที่ใช้",
      totalZakatPayable: "ยอดซะกาตที่ต้องจ่ายทั้งหมด",
      shariahRefNote:
        "อ้างอิง: มาตรฐานชารีอะห์ AAOIFI ฉบับที่ 35 (ซะกาต) และมติสภานิติศาสตร์อิสลามนานาชาติที่ 28 (4/3) ซะกาตมีผลบังคับเมื่อทรัพย์สินสุทธิถึงเกณฑ์นิศอบ (Nisab) ครบ 1 ฮาวล์ (Hawl) สำหรับหุ้นลงทุนระยะยาว สัดส่วน 30% เป็นค่าประมาณมาตรฐานกรณีไม่สามารถคำนวณสินทรัพย์หมุนเวียนต่อหุ้นจากงบการเงินได้โดยตรง",
    },
  },

  ar: {
    appTitle: "Mizan Invest | ميزان إنفست",
    appSubtitle: "فاحص الأسهم الحلال العالمي وحاسبة الزكاة الشرعية",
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
    shariahGuideButton: "الدليل الشرعي والضوابط",
    standardLabels: {
      AAOIFI: "AAOIFI (<30%)",
      DJIM: "DJIM (<33%)",
      FTSE: "FTSE (الأصول)",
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
    zakatButton: "حاسبة الزكاة",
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
    metricRevenueGrowth: "نمو الإيرادات (سنوي YoY)",
    metricProfitMargin: "هامش صافي الربح (TTM)",
    metricRoe: "العائد على الحقوق ROE (TTM)",
    metricPeRatio: "مكرر الربحية P/E (TTM)",
    metricForwardPe: "مكرر الربحية المستقبلي (Forward P/E)",
    metricDividendYield: "عائد التوزيعات (TTM)",
    metricFreeCashFlow: "التدفق النقدي الحر (TTM)",
    metricDebtToEquity: "الدين إلى حقوق الملكية (D/E)",
    metricMarketCap: "القيمة السوقية",
    metric52WeekRange: "نطاق 52 أسبوعاً",
    metricNotAvailable: "غير متاح",
    trendChartTitle: "اتجاه الإيرادات مقابل صافي الدخل",
    legendRevenue: "الإيرادات",
    legendNetIncome: "صافي الدخل",

    purificationTitle: "حاسبة التطهير (Purification)",
    purificationShow: "إظهار ▼",
    purificationHide: "إخفاء ▲",
    purificationDividendsLabel: "الأرباح الموزعة المستلمة",
    purificationNonCompliantPctLabel: "نسبة الإيرادات غير المتوافقة %",
    purificationAmountLabel: "مبلغ التطهير (Purification) الواجب التصدق به",
    purificationExplanation:
      "تصدق بهذا الجزء من أرباحك الموزعة للتطهير (Purification) من الدخل غير المتوافق شرعياً.",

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
      "تحليل نسب التوافق الشرعي المرجحة وإجمالي التطهير (Purification) عبر جميع أسهم محفظتك.",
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
    portfolioPurificationTitle: "إجمالي التطهير (Purification) للمحفظة",
    portfolioPurificationDesc:
      "إجمالي المبلغ التقديري للتصدق به للتطهير (Purification) من التوزيعات غير المتوافقة شرعياً عبر جميع الأسهم.",
    portfolioHoldingsTitle: "مكونات المحفظة",
    portfolioEmptyTitle: "محفظتك فارغة حالياً",
    portfolioEmptyDesc:
      "أضف أول سهم من الأعلى أو انقر على '+ المحفظة' داخل تفاصيل أي سهم.",
    portfolioWeightLabel: "الوزن",
    portfolioDebtShort: "الديون",
    portfolioDepositsShort: "الودائع",
    portfolioDividendsShort: "التوزيعات التقديرية",
    portfolioCustomPctLabel: "نسبة التطهير (Purification) %",
    portfolioEditButton: "تعديل",
    portfolioSaveButton: "حفظ",
    portfolioRemoveButton: "حذف",
    portfolioCurrencyLabel: "العملة",
    portfolioPurchaseDateLabel: "تاريخ الشراء (اختياري)",
    portfolioQuantityLabel: "الكمية / الأسهم (اختياري)",
    portfolioQuantityPlaceholder: "مثل 10",
    portfolioQuantityShort: "الكمية",
    portfolioHawlLabel: "الحول",
    portfolioHawlDaysUnit: "يوم",
    portfolioHawlCompletionLabel: "تاريخ اكتمال الحول",
    portfolioHawlStatusHolding: "قيد الاحتفاظ",
    portfolioHawlStatusApproaching: "يقترب من الحول",
    portfolioHawlStatusComplete: "اكتمل الحول",
    portfolioHawlMissingPrompt: "لم يُحدد تاريخ الشراء — اضغط للتعديل لحساب الحول",

    feedbackBadge: "خارطة طريق v4.0",
    feedbackTitle: "ساهم في تشكيل v4.0 (صوّت للميزة القادمة)",
    feedbackSubtitle: "أي ميزة ستساعدك أكثر في استثمارك المتوافق مع الشريعة؟",
    feedbackOptionLineAlerts: "تنبيهات الحالة عبر LINE",
    feedbackOptionThaiSet: "فحص كامل لأسهم السوق التايلندي SET",
    feedbackOptionZakatPdf: "تقرير PDF للزكاة والتطهير (Purification)",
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
    footerGuideButton: "اقرأ المنهجية الشرعية والأدلة الفقهية بالكامل",
    footerDisclaimerTitle: "إخلاء المسؤولية وملاحظات البيانات",
    footerDisclaimerText:
      "تُحتسب النسب المالية من القيمة السوقية المباشرة وأسعار الصرف والبيانات المالية المعلنة (مع استخدام إجمالي النقد والودائع قصيرة الأجل كمؤشر متحفظ للودائع الربوية)، كما تعتمد تقديرات نصاب الزكاة على أسعار الذهب المرجعية المباشرة عند توفرها. هذه الأداة للأغراض المعلوماتية فقط ولا تُعد نصيحة مالية أو فتوى شرعية. تحقق دائماً من القوائم المالية الرسمية (مثل تقرير 56-1 One Report أو نموذج 10-K) واستشر العلماء الشرعيين المؤهلين أو المستشارين الماليين المرخصين.",

    shariahGuide: {
      modalTitle: "دليل المنهجية الشرعية والأدلة الفقهية والمعايير",
      modalSubtitle:
        "تحقق من التأصيل الشرعي وآراء الفقهاء والضوابط المالية وراء كل نتيجة فحص.",
      closeAria: "إغلاق الدليل الشرعي",
      tabs: {
        principles: "الأصول والأدلة الشرعية",
        standards: "مقارنة المعايير الثلاثة",
        purification: "أحكام التطهير (Purification)",
        transparency: "شفافية البيانات والقيود",
      },
      principles: {
        sharikahTitle: "1. التكييف الفقهي لامتلاك الأسهم (الشركة)",
        sharikahBody:
          "يمثل السهم حصة شائعة (شراكة) في أصول الشركة وموجوداتها ونشاطها والتزاماتها، وليس مجرد ورقة مالية منفصلة عن واقع الشركة.",
        sharikahRef:
          "المرجع: قرار مجمع الفقه الإسلامي الدولي رقم 63 (1/7) لعام 1992م، ومعيار أيوفي الشرعي رقم 21.",
        classesTitle: "2. تصنيف الشركات المساهمة إلى ثلاثة أقسام",
        class1Title: "الشركات المحرّمة",
        class1Body:
          "الشركات التي يكون أصل نشاطها محرماً (مثل البنوك الربوية، الخمور، القمار، لحم الخنزير، التبغ). يحرم الاستثمار فيها بالإجماع لقوله تعالى: ﴿وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ﴾ [المائدة: 2].",
        class2Title: "الشركات النقية (الحلال الخالص)",
        class2Body:
          "الشركات التي يكون نشاطها مباحاً وتخلو تماماً من الديون والودائع الربوية (0% ربا). يجوز الاستثمار فيها بالإجماع.",
        class3Title: "الشركات المختلطة",
        class3Body:
          "الشركات التي يكون نشاطها الأساسي مباحاً (مثل التقنية، الصحة، الطاقة) ولكنها تتعامل أحياناً بقروض أو ودائع ربوية بنسب محدودة.",
        ikhtilafTitle: "3. الخلاف الفقهي المعاصر في الشركات المختلطة",
        ikhtilafIntro:
          "انقسم الفقهاء المعاصرون في حكم الشركات المختلطة إلى قولين معتبرين، ويتيح لك التطبيق اختيار المعيار الموافق لاطمئنانك الشرعي:",
        strictViewTitle: "القول بالتحريم (المعيار المتشدد — 0%)",
        strictViewScholars:
          "اللجنة الدائمة للإفتاء، والمجمع الفقهي الإسلامي لرابطة العالم الإسلامي (قرار 14/4)، والشيخان ابن باز وابن عثيمين رحمهما الله.",
        strictViewBody:
          "يرى تحريم أي تعامل بالربا ولو بنسبة ضئيلة استناداً إلى النصوص القاطعة في تحريم الربا (البقرة: 278–279؛ صحيح مسلم 1598) وقاعدة سد الذرائع. اختر معيار 'متشدد (0%)' إن كنت تأخذ بهذا القول.",
        conditionalViewTitle: "القول بالجواز بشروط وضوابط كمية",
        conditionalViewScholars:
          "معيار أيوفي الشرعي رقم 21، والهيئة الشرعية لمصرف الراجحي (قرار 485)، والهيئة الشرعية لمؤشر داو جونز الإسلامي (DJIM).",
        conditionalViewBody:
          "يجيز الاستثمار في الشركات المختلطة وفق ضوابط كمية صارمة استناداً إلى القواعد الفقهية: 'يُغتفر في التابع ما لا يُغتفر في المتبوع' و'الحاجة العامة تنزل منزلة الضرورة'، مع وجوب التطهير (Purification) للجزء المحرم من العوائد.",
      },
      standards: {
        intro:
          "قارن بين المعايير الشرعية الثلاثة المدمجة في الفاحص، ويمكنك التبديل بينها في أي وقت.",
        colMetric: "المعيار / الضابط",
        colAaoifi: "AAOIFI (<30%)",
        colDjim: "DJIM (<33%)",
        colStrict: "متشدد / نقي (0%)",
        rowRevenue: "الإيرادات المحرمة",
        rowDebt: "الديون الربوية",
        rowDeposits: "الودائع الربوية",
        rowDenominator: "أساس المقام (القيمة السوقية)",
        rowSuitedFor: "الأنسب لـ",
        aaoifiRevenue: "أقل من 5% من إجمالي الإيرادات",
        djimRevenue: "أقل من 5% من إجمالي الإيرادات",
        strictRevenue: "0% (لا يُسمح بأي إيراد محرم)",
        aaoifiDebt: "أقل من 30% من القيمة السوقية",
        djimDebt: "أقل من 33% من القيمة السوقية",
        strictDebt: "0% (لا ديون ربوية)",
        aaoifiDeposits: "أقل من 30% من القيمة السوقية",
        djimDeposits: "أقل من 33% من القيمة السوقية",
        strictDeposits: "0% (لا ودائع ربوية)",
        aaoifiDenom: "القيمة السوقية المباشرة",
        djimDenom: "متوسط القيمة السوقية لـ 24 شهراً (تُستخدم القيمة المباشرة هنا كتقريب)",
        strictDenom: "عدم التسامح مطلقاً مع الديون والودائع الربوية",
        aaoifiSuited: "المعيار المؤسسي العالمي ومعظم المستثمرين الملتزمين بالشريعة",
        djimSuited: "المستثمرون المتبعون لمعايير مؤشرات داو جونز / S&P الإسلامية",
        strictSuited: "المستثمرون المتحفظون الذين يتجنبون الشركات المختلطة بالكامل",
      },
      purification: {
        whyTitle: "لماذا يجب التطهير (Purification)؟",
        whyBody:
          "وفقاً لمعيار أيوفي الشرعي رقم 21 (البند 3/4/6)، عند امتلاك أسهم في شركة مختلطة جائزة تحصل على إيرادات محرمة عرضية (مثل فوائد بنكية دون 5%)، يجب على المساهم إخراج ما يقابل تلك النسبة للتطهير (Purification).",
        formulaTitle: "طريقة حساب مبلغ التطهير (Purification)",
        formulaText: "مبلغ التطهير (Purification) = الأرباح الموزعة المستلمة × (نسبة الإيرادات غير المتوافقة %)",
        formulaNote:
          "استخدم حاسبة التطهير (Purification) المدمجة داخل تفاصيل أي سهم أو في فاحص المحفظة لحساب المبلغ تلقائياً.",
        spendingTitle: "مصارف أموال التطهير (Purification)",
        spendingBody:
          "تُصرف أموال التطهير (Purification) في وجوه البر والمصالح العامة (مثل إعانة الفقراء، العلاج، التعليم، أو المرافق العامة) بنية التخلص من المال الحرام.",
        warningNote:
          "تنبيه هام: لا يُحتسب مال التطهير (Purification) صدقةً تطوعيةً يُرجى بها أجر الصدقة، ولا يجوز احتسابه من الزكاة الواجبة أو سداد الضرائب الشخصية.",
      },
      transparency: {
        intro:
          "نلتزم بالشفافية حول كيفية استخدام أسعار السوق المباشرة وبيانات القوائم المالية وأسعار الذهب المرجعية في الفحص الشرعي وحسابات الزكاة.",
        debtTitle: "نسبة الديون الربوية",
        debtBody:
          "يُحسب هذا المؤشر بقسمة إجمالي الديون قصيرة وطويلة الأجل المعلنة على القيمة السوقية المباشرة (مع توحيد العملات تلقائياً للأسهم العالمية). قد يشمل إجمالي الديون المعلن أحياناً التزامات إيجار غير ربوية أو صكوكاً إسلامية.",
        cashTitle: "الودائع الربوية (مؤشر متحفظ)",
        cashBody:
          "لا تفصل مزودات بيانات السوق العامة بين الودائع البنكية التقليدية والودائع الإسلامية أو النقد غير المدر للفائدة، لذا نستخدم إجمالي النقد والودائع قصيرة الأجل كمؤشر متحفظ، مما قد يجعل التقييم أكثر تشدداً من الواقع.",
        sectorTitle: "النشاط الأساسي وبيانات السوق والذهب المباشرة",
        sectorBody:
          "يتم فحص النشاط الأساسي عبر مطابقة تصنيف القطاع والصناعة مع الأنشطة المحرمة (البنوك التقليدية، التأمين، القمار، الخمور، التبغ وغيرها). وتُستخدم أسعار الأسهم المباشرة وأسعار الصرف وأسعار الذهب المرجعية لحساب نسب الفحص ونصاب الزكاة، مع الرجوع إلى أسعار مرجعية احتياطية عند تعذر التحديث المباشر.",
        verifyTitle: "تحقق من القوائم الرسمية واستشر أهل الاختصاص",
        verifyBody:
          "قبل اتخاذ أي قرار استثماري أو شرعي، راجع القوائم المالية الرسمية للشركة (مثل تقرير 56-1 One Report لأسهم تايلاند أو نموذج 10-K والتقارير السنوية للأسهم العالمية) وإيضاحاتها للتمييز الدقيق بين الودائع التقليدية والودائع الإسلامية والصكوك، واستشر العلماء الشرعيين المؤهلين أو المستشارين الماليين المرخصين.",
      },
    },

    zakatCalculator: {
      modalTitle: "حاسبة الزكاة العالمية (معيار أيوفي الشرعي رقم 35)",
      modalSubtitle:
        "احسب زكاتك السنوية على الأسهم والمدخرات والذهب والأصول التجارية بعد مرور الحول.",
      closeAria: "إغلاق حاسبة الزكاة",

      step1Title: "1. إعدادات النصاب والحول",
      currencyLabel: "العملة",
      nisabStandardLabel: "معيار النصاب",
      nisabGoldOption: "الذهب (85 جرام — معيار أيوفي الأساسي)",
      nisabSilverOption: "الفضة (595 جرام)",
      pricePerGramGold: "سعر جرام الذهب",
      pricePerGramSilver: "سعر جرام الفضة",
      goldTypeLabel: "نوع الذهب",
      thaiGoldLabel: "ذهب تايلاندي 96.5% (بات)",
      pureGoldLabel: "ذهب نقي 99.99% (جرام)",
      goldPricePerBahtLabel: "سعر الذهب لكل 1 بات",
      goldPricePerGramLabel: "سعر الذهب للجرام",
      thaiGoldWeightLabel: "وزن الذهب بالبات",
      thaiGoldSalungLabel: "سالونغ (اختياري)",
      goldValueLabel: "قيمة الذهب والفضة",
      goldConversionHint:
        "1 بات من الذهب عيار 96.5% ≈ 14.71 جرام ذهب نقي. نصاب 85 جرام ≈ 5.78 بات.",
      thaiGoldModeLabel: "وضع وزن الذهب التايلندي",
      thaiGold965Option: "ذهب تايلندي 96.5% (بات)",
      thaiGold9999Option: "ذهب خالص 99.99% (جرام)",
      thaiGoldBahtPriceLabel: "سعر سبيكة 1 بات ذهب (96.5%)",
      thaiGoldPureRateNote: "ذهب خالص عيار 24",
      thaiGoldNisabBahtUnit: "بات ذهب 96.5%",
      goldLastUpdatedLabel: "آخر تحديث",
      goldRefreshButton: "تحديث",
      goldRefreshingLabel: "جارٍ التحديث...",
      goldFallbackNote: "سعر مرجعي احتياطي",
      calendarLabel: "أساس الحول (السنة)",
      calendarLunar: "السنة الهجرية / القمرية (2.5%)",
      calendarSolar: "السنة الميلادية / الشمسية (2.577%)",

      step2Title: "2. زكاة الأسهم (معيار أيوفي 35 وقرار مجمع الفقه 28)",
      step2Subtitle:
        "استورد أسهمك من المحفظة أو أضفها يدوياً ثم حدد نية الاحتفاظ لكل سهم.",
      importPortfolioButton: "استيراد من محفظتي",
      importedPortfolioMsg: "تم استيراد الأسهم من محفظتك بنجاح.",
      emptyPortfolioMsg: "محفظتك فارغة حالياً. يمكنك إضافة الأسهم يدوياً أدناه.",
      addStockRowButton: "+ إضافة سهم",
      applyAllIntentLabel: "تعيين الكل كـ:",
      stockTickerPlaceholder: "رمز السهم (مثل AAPL)",
      stockValuePlaceholder: "القيمة السوقية",
      intentTrading: "أسهم المضاربة / المتاجرة (100% من القيمة السوقية)",
      intentLongTerm: "أسهم الاستثمار طويل الأجل (تقدير 30% / مخصص)",
      intentCompanyPays: "الشركة تزكي نيابةً عن المساهمين (معفى)",
      zakatablePctLabel: "نسبة الأصول الزكوية %",
      zakatableAmountShort: "الوعاء الزكوي",
      removeRowAria: "حذف السهم",
      noStocksNote: "لم تُضف أي أسهم بعد. انقر على 'استيراد من محفظتي' أو '+ إضافة سهم'.",
      fxBoxTitle: "تحويل العملات التلقائي (قابل للتعديل)",
      fxConvertedShort: "المحول",

      step3Title: "3. الأصول الزكوية الأخرى والالتزامات قصيرة الأجل",
      cashLabel: "النقد والمدخرات البنكية",
      goldSilverLabel: "قيمة الذهب والفضة",
      thaiGoldWeightHelperLabel: "مساعد حساب وزن الذهب التايلندي 96.5%",
      thaiGoldBahtUnit: "بات",
      thaiGoldSalungUnit: "سالونغ (¼ بات)",
      inventoryCryptoLabel: "عروض التجارة / الأصول الرقمية",
      debtsLabel: "يُخصم: الديون الحالة قصيرة الأجل",

      step4Title: "4. ملخص حساب الزكاة",
      totalStocksZakatable: "الوعاء الزكوي للأسهم",
      totalOtherNet: "صافي الأصول الزكوية الأخرى",
      netZakatableWealth: "إجمالي صافي الثروة الزكوية",
      nisabThresholdLabel: "حد النصاب الحالي",
      statusAboveNisab: "بلغ النصاب — الزكاة واجبة",
      statusBelowNisab: "دون النصاب — لا تجب الزكاة",
      zakatRateLabel: "نسبة الزكاة المطبقة",
      totalZakatPayable: "إجمالي الزكاة الواجب إخراجها",
      shariahRefNote:
        "المرجع: معيار أيوفي الشرعي رقم 35 (الزكاة) وقرار مجمع الفقه الإسلامي الدولي رقم 28 (4/3). تجب الزكاة إذا بلغ صافي المال النصاب وحال عليه الحول. وفي أسهم الاستثمار طويل الأجل يُستخدم تقدير 30% شائعاً عند تعذر استخراج الأصول الزكوية الدقيقة لكل سهم من القوائم المالية.",
    },
  },
};
