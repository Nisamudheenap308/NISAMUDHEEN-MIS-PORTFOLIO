import { useMemo, useState } from 'react';
import { AnimatedAed, SlidingTabBar } from './MotionPrimitives';

/* ============================================================================
   TYPES & CONSTANTS
   ============================================================================ */

type SuiteTab = 'all' | 'vat' | 'ct' | 'vba';

type VatPricingMode = 'exclusive' | 'inclusive';

type VatCategoryId =
  | 'std_sales'
  | 'zero_sales'
  | 'exempt_sales'
  | 'dz_out_of_scope_sales'
  | 'dz_mainland_sales'
  | 'rcm_import'
  | 'std_purchase_rec'
  | 'non_rec_purchase'
  | 'dz_purchase';

interface VatCategoryMeta {
  id: VatCategoryId;
  label: string;
  shortLabel: string;
  group: 'sales' | 'purchases' | 'rcm';
  rate: number;
  recoverable: boolean;
  ruleNote: string;
}

interface VatLineItem {
  id: string;
  description: string;
  category: VatCategoryId;
  pricingMode: VatPricingMode;
  enteredAmount: number;
}

type CorporateTaxRegime = 'standard' | 'small_business' | 'qfzp';

type ReconStatus = 'matched' | 'timing' | 'discrepancy';

interface BankReconRow {
  id: string;
  date: string;
  ref: string;
  counterparty: string;
  bookAmount: number | null;
  bankAmount: number | null;
  status: ReconStatus;
  finding: string;
}

const VAT_RATE = 0.05;
const CT_THRESHOLD_AED = 375000;
const CT_STANDARD_RATE = 0.09;
const CT_LOSS_RELIEF_CAP = 0.75;

const VAT_CATEGORIES: Record<VatCategoryId, VatCategoryMeta> = {
  std_sales: {
    id: 'std_sales',
    label: 'Standard-Rated Sales (5% Output VAT)',
    shortLabel: 'Standard Sales (5%)',
    group: 'sales',
    rate: VAT_RATE,
    recoverable: false,
    ruleNote: 'Taxable UAE mainland supply of goods or services.',
  },
  zero_sales: {
    id: 'zero_sales',
    label: 'Zero-Rated Supplies (0% Output VAT)',
    shortLabel: 'Zero-Rated (0%)',
    group: 'sales',
    rate: 0,
    recoverable: false,
    ruleNote: 'Exports outside implementing GCC states, qualifying transport/healthcare.',
  },
  exempt_sales: {
    id: 'exempt_sales',
    label: 'Exempt Supplies (0% — No Output VAT)',
    shortLabel: 'Exempt Supply',
    group: 'sales',
    rate: 0,
    recoverable: false,
    ruleNote: 'Subsequent residential leases, bare land, local passenger transport, margin finance.',
  },
  dz_out_of_scope_sales: {
    id: 'dz_out_of_scope_sales',
    label: 'Designated / Free Zone Goods Supply (0% Out-of-Scope)',
    shortLabel: 'Designated Zone (0%)',
    group: 'sales',
    rate: 0,
    recoverable: false,
    ruleNote: 'Goods supplied within or transferred between FTA Designated Zones (Cabinet Dec. 59).',
  },
  dz_mainland_sales: {
    id: 'dz_mainland_sales',
    label: 'Designated Zone to Mainland Supply (5% Output VAT)',
    shortLabel: 'DZ to Mainland (5%)',
    group: 'sales',
    rate: VAT_RATE,
    recoverable: false,
    ruleNote: 'Goods imported into UAE mainland or services supplied inside a Designated Zone.',
  },
  rcm_import: {
    id: 'rcm_import',
    label: 'Reverse Charge Mechanism — Imported Services/Goods (5%)',
    shortLabel: 'Reverse Charge (5%)',
    group: 'rcm',
    rate: VAT_RATE,
    recoverable: true,
    ruleNote: 'Self-accounted 5% Output VAT & 5% Recoverable Input VAT (net AED 0 for taxable business).',
  },
  std_purchase_rec: {
    id: 'std_purchase_rec',
    label: 'Standard-Rated Purchases — Recoverable Input VAT (5%)',
    shortLabel: 'Recoverable Purchase (5%)',
    group: 'purchases',
    rate: VAT_RATE,
    recoverable: true,
    ruleNote: 'Taxable business expenses supported by compliant Tax Invoice & Supplier TRN.',
  },
  non_rec_purchase: {
    id: 'non_rec_purchase',
    label: 'Blocked / Non-Recoverable Input VAT (5% Disallowed)',
    shortLabel: 'Non-Recoverable (5%)',
    group: 'purchases',
    rate: VAT_RATE,
    recoverable: false,
    ruleNote: 'Art. 53 blocked input tax: client entertainment, personal motor vehicles, exempt-use costs.',
  },
  dz_purchase: {
    id: 'dz_purchase',
    label: 'Designated / Free Zone Qualifying Goods Purchase (0%)',
    shortLabel: 'DZ Purchase (0%)',
    group: 'purchases',
    rate: 0,
    recoverable: false,
    ruleNote: 'Out-of-scope goods acquired within a UAE Designated Zone.',
  },
};

const VAT_CATEGORY_LIST: VatCategoryMeta[] = Object.values(VAT_CATEGORIES);

const INITIAL_VAT_LINES: VatLineItem[] = [
  {
    id: 'vat-1',
    description: 'UAE Mainland Commercial Contracts (Q1)',
    category: 'std_sales',
    pricingMode: 'exclusive',
    enteredAmount: 420000,
  },
  {
    id: 'vat-2',
    description: 'Direct Export Shipment — Outside GCC',
    category: 'zero_sales',
    pricingMode: 'exclusive',
    enteredAmount: 135000,
  },
  {
    id: 'vat-3',
    description: 'JAFZA Designated Zone Goods Transfer',
    category: 'dz_out_of_scope_sales',
    pricingMode: 'exclusive',
    enteredAmount: 85000,
  },
  {
    id: 'vat-4',
    description: 'Overseas Cloud ERP & SaaS Subscription (RCM)',
    category: 'rcm_import',
    pricingMode: 'exclusive',
    enteredAmount: 40000,
  },
  {
    id: 'vat-5',
    description: 'UAE Supplier Inventory & Logistics (Incl. VAT)',
    category: 'std_purchase_rec',
    pricingMode: 'inclusive',
    enteredAmount: 231000,
  },
  {
    id: 'vat-6',
    description: 'Client Hospitality & Entertainment (Blocked)',
    category: 'non_rec_purchase',
    pricingMode: 'inclusive',
    enteredAmount: 12600,
  },
];

const VBA_CAPABILITIES = [
  {
    code: '01',
    title: 'Automated Data Matching',
    metric: '10k+ rows / sec',
    detail:
      'VBA Scripting.Dictionary and multi-key lookup engines matching invoices, POs, remittances, and bank lines with zero manual VLOOKUP bottlenecks.',
  },
  {
    code: '02',
    title: 'Intelligent Sorting & Cleanup',
    metric: 'Zero-touch ETL',
    detail:
      'Custom macro pipelines that normalize ERP CSV exports, standardize dates/TRNs, strip trailing spaces, and structure trial balance feeds.',
  },
  {
    code: '03',
    title: 'Automated Audit & Exception Checks',
    metric: '100% population scan',
    detail:
      'Rule-driven auditing macros flagging duplicate invoice numbers, weekend journal postings, VAT rate variances, and missing narration fields.',
  },
  {
    code: '04',
    title: 'End-to-End Bank Reconciliation',
    metric: '1-to-1 & 1-to-many',
    detail:
      'Automated clearing engine matching bank statement entries against GL cashbook postings by reference, date tolerance window, and exact amount.',
  },
  {
    code: '05',
    title: 'Book-to-Bank Balance Comparison',
    metric: 'Instant bridge',
    detail:
      'Live variance bridge isolating deposits in transit, unpresented cheques, unrecorded bank fees, and FX spread differences down to the fil.',
  },
  {
    code: '06',
    title: 'Automated Reconciliation Reporting',
    metric: 'One-click pack',
    detail:
      'Macro-generated executive reconciliation sign-off sheets, aging summaries, and audit-ready PDF/Excel workbooks with protected formula locks.',
  },
];

const SAMPLE_BANK_RECON_ROWS: BankReconRow[] = [
  {
    id: 'rec-1',
    date: '2026-03-04',
    ref: 'FT-88412',
    counterparty: 'Al Futtaim Fleet Services',
    bookAmount: 145000,
    bankAmount: 145000,
    status: 'matched',
    finding: 'Exact match on Reference & Amount',
  },
  {
    id: 'rec-2',
    date: '2026-03-09',
    ref: 'CHQ-00419',
    counterparty: 'Emirates Logistics LLC',
    bookAmount: -62400,
    bankAmount: -62400,
    status: 'matched',
    finding: 'Cleared cheque matched to AP Ledger',
  },
  {
    id: 'rec-3',
    date: '2026-03-18',
    ref: 'FT-88905',
    counterparty: 'Dubai Creek Commercial Tower',
    bookAmount: 88500,
    bankAmount: 88500,
    status: 'matched',
    finding: 'Matched via VBA Reference Dictionary',
  },
  {
    id: 'rec-4',
    date: '2026-03-27',
    ref: 'CHQ-00438',
    counterparty: 'Gulf Technical Supplies',
    bookAmount: -18750,
    bankAmount: null,
    status: 'timing',
    finding: 'Unpresented cheque — issued in book, pending bank clearance',
  },
  {
    id: 'rec-5',
    date: '2026-03-30',
    ref: 'DEP-0330',
    counterparty: 'POS Settlement Batch #19',
    bookAmount: 24300,
    bankAmount: null,
    status: 'timing',
    finding: 'Deposit in transit — credited on next banking day',
  },
  {
    id: 'rec-6',
    date: '2026-03-31',
    ref: 'CHG-FX09',
    counterparty: 'ENBD SWIFT & Account Fee',
    bookAmount: null,
    bankAmount: -425,
    status: 'discrepancy',
    finding: 'Unrecorded bank charge — requires GL journal entry',
  },
  {
    id: 'rec-7',
    date: '2026-03-22',
    ref: 'FT-89114',
    counterparty: 'Horizon Maintenance Est.',
    bookAmount: -14580,
    bankAmount: -14850,
    status: 'discrepancy',
    finding: 'Transposition discrepancy (AED 270.00) between GL and bank debit',
  },
];

/* ============================================================================
   HELPERS
   ============================================================================ */

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function formatAed(amount: number, showDecimals = true): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(abs);
  return amount < 0 ? `-AED ${formatted}` : `AED ${formatted}`;
}

function computeVatLine(
  enteredAmount: number,
  pricingMode: VatPricingMode,
  category: VatCategoryId
) {
  const safeAmount = Math.max(0, Number.isFinite(enteredAmount) ? enteredAmount : 0);
  const meta = VAT_CATEGORIES[category];
  let net = safeAmount;
  let vat = 0;
  let gross = safeAmount;

  if (meta.rate > 0) {
    if (pricingMode === 'inclusive') {
      net = round2(safeAmount / (1 + meta.rate));
      vat = round2(safeAmount - net);
      gross = round2(safeAmount);
    } else {
      net = round2(safeAmount);
      vat = round2(safeAmount * meta.rate);
      gross = round2(net + vat);
    }
  } else {
    net = round2(safeAmount);
    vat = 0;
    gross = round2(safeAmount);
  }

  let outputVat = 0;
  let recoverableInputVat = 0;
  let nonRecoverableInputVat = 0;

  if (meta.group === 'sales') {
    outputVat = vat;
  } else if (meta.group === 'rcm') {
    outputVat = vat;
    recoverableInputVat = vat;
  } else if (meta.group === 'purchases') {
    if (meta.recoverable) {
      recoverableInputVat = vat;
    } else {
      nonRecoverableInputVat = vat;
    }
  }

  return {
    meta,
    net,
    vat,
    gross,
    outputVat,
    recoverableInputVat,
    nonRecoverableInputVat,
  };
}

/* ============================================================================
   MAIN COMPONENT
   ============================================================================ */

export default function TaxAndVbaSuite() {
  const [activeTab, setActiveTab] = useState<SuiteTab>('all');

  /* --- 1. UAE VAT Calculator & Return Simulator state --- */
  const [vatLines, setVatLines] = useState<VatLineItem[]>(INITIAL_VAT_LINES);
  const [draftDesc, setDraftDesc] = useState<string>('');
  const [draftCategory, setDraftCategory] = useState<VatCategoryId>('std_sales');
  const [draftPricingMode, setDraftPricingMode] = useState<VatPricingMode>('exclusive');
  const [draftAmountStr, setDraftAmountStr] = useState<string>('50000');

  /* --- 2. UAE Corporate Tax Calculator state --- */
  const [ctRegime, setCtRegime] = useState<CorporateTaxRegime>('standard');
  const [ctAccountingProfitStr, setCtAccountingProfitStr] = useState<string>('1250000');
  const [ctNonDeductibleStr, setCtNonDeductibleStr] = useState<string>('25000');
  const [ctExemptIncomeStr, setCtExemptIncomeStr] = useState<string>('40000');
  const [ctPriorLossStr, setCtPriorLossStr] = useState<string>('0');
  const [qfzpQualifyingPct, setQfzpQualifyingPct] = useState<number>(85);

  /* --- 3. Excel & VBA Bank Reconciliation Simulator state --- */
  const [vbaReconciled, setVbaReconciled] = useState<boolean>(true);
  const [vbaFilter, setVbaFilter] = useState<'all' | ReconStatus>('all');
  const [vbaAutoAdjust, setVbaAutoAdjust] = useState<boolean>(false);

  /* --- Live Instant Calculation for Draft VAT Transaction --- */
  const draftAmountNum = useMemo(() => {
    const parsed = parseFloat(draftAmountStr.replace(/,/g, ''));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [draftAmountStr]);

  const draftPreview = useMemo(
    () => computeVatLine(draftAmountNum, draftPricingMode, draftCategory),
    [draftAmountNum, draftPricingMode, draftCategory]
  );

  /* --- Full VAT Return Aggregation (FTA Form 201 Structure) --- */
  const vatReturnSummary = useMemo(() => {
    const evaluated = vatLines.map((line) => ({
      ...line,
      calc: computeVatLine(line.enteredAmount, line.pricingMode, line.category),
    }));

    let standardSalesNet = 0;
    let standardSalesVat = 0;
    let zeroRatedSalesNet = 0;
    let exemptSalesNet = 0;
    let dzOutOfScopeSalesNet = 0;
    let dzMainlandSalesNet = 0;
    let dzMainlandSalesVat = 0;
    let rcmNet = 0;
    let rcmOutputVat = 0;
    let rcmInputVat = 0;
    let recoverablePurchaseNet = 0;
    let recoverablePurchaseVat = 0;
    let nonRecoverablePurchaseNet = 0;
    let nonRecoverablePurchaseVat = 0;
    let dzPurchaseNet = 0;

    for (const item of evaluated) {
      const { net, vat } = item.calc;
      switch (item.category) {
        case 'std_sales':
          standardSalesNet += net;
          standardSalesVat += vat;
          break;
        case 'zero_sales':
          zeroRatedSalesNet += net;
          break;
        case 'exempt_sales':
          exemptSalesNet += net;
          break;
        case 'dz_out_of_scope_sales':
          dzOutOfScopeSalesNet += net;
          break;
        case 'dz_mainland_sales':
          dzMainlandSalesNet += net;
          dzMainlandSalesVat += vat;
          break;
        case 'rcm_import':
          rcmNet += net;
          rcmOutputVat += vat;
          rcmInputVat += vat;
          break;
        case 'std_purchase_rec':
          recoverablePurchaseNet += net;
          recoverablePurchaseVat += vat;
          break;
        case 'non_rec_purchase':
          nonRecoverablePurchaseNet += net;
          nonRecoverablePurchaseVat += vat;
          break;
        case 'dz_purchase':
          dzPurchaseNet += net;
          break;
      }
    }

    const totalSalesNet = round2(
      standardSalesNet +
        zeroRatedSalesNet +
        exemptSalesNet +
        dzOutOfScopeSalesNet +
        dzMainlandSalesNet
    );
    const totalPurchasesNet = round2(
      recoverablePurchaseNet + nonRecoverablePurchaseNet + dzPurchaseNet + rcmNet
    );
    const totalOutputVat = round2(standardSalesVat + dzMainlandSalesVat + rcmOutputVat);
    const totalRecoverableInputVat = round2(recoverablePurchaseVat + rcmInputVat);
    const totalNonRecoverableVat = round2(nonRecoverablePurchaseVat);
    const netVat = round2(totalOutputVat - totalRecoverableInputVat);

    const maxBarRef = Math.max(
      totalOutputVat,
      totalRecoverableInputVat,
      totalNonRecoverableVat,
      Math.abs(netVat),
      1
    );

    return {
      evaluated,
      standardSalesNet: round2(standardSalesNet),
      standardSalesVat: round2(standardSalesVat),
      zeroRatedSalesNet: round2(zeroRatedSalesNet),
      exemptSalesNet: round2(exemptSalesNet),
      dzOutOfScopeSalesNet: round2(dzOutOfScopeSalesNet),
      dzMainlandSalesNet: round2(dzMainlandSalesNet),
      dzMainlandSalesVat: round2(dzMainlandSalesVat),
      rcmNet: round2(rcmNet),
      rcmOutputVat: round2(rcmOutputVat),
      rcmInputVat: round2(rcmInputVat),
      recoverablePurchaseNet: round2(recoverablePurchaseNet),
      recoverablePurchaseVat: round2(recoverablePurchaseVat),
      nonRecoverablePurchaseNet: round2(nonRecoverablePurchaseNet),
      nonRecoverablePurchaseVat: round2(nonRecoverablePurchaseVat),
      dzPurchaseNet: round2(dzPurchaseNet),
      totalSalesNet,
      totalPurchasesNet,
      totalOutputVat,
      totalRecoverableInputVat,
      totalNonRecoverableVat,
      netVat,
      maxBarRef,
    };
  }, [vatLines]);

  const handleAddVatLine = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (draftAmountNum <= 0) return;
    const categoryMeta = VAT_CATEGORIES[draftCategory];
    const cleanDesc = draftDesc.trim() || categoryMeta.shortLabel;
    setVatLines((prev) => [
      {
        id: `vat-${Date.now()}`,
        description: cleanDesc,
        category: draftCategory,
        pricingMode: draftPricingMode,
        enteredAmount: draftAmountNum,
      },
      ...prev,
    ]);
    setDraftDesc('');
  };

  const handleRemoveVatLine = (id: string) => {
    setVatLines((prev) => prev.filter((item) => item.id !== id));
  };

  /* --- UAE Corporate Tax Live Computation --- */
  const ctResult = useMemo(() => {
    const parseVal = (s: string) => {
      const n = parseFloat(s.replace(/,/g, ''));
      return Number.isFinite(n) && n > 0 ? n : 0;
    };

    const accountingProfit = parseVal(ctAccountingProfitStr);
    const nonDeductibleAddBack = parseVal(ctNonDeductibleStr);
    const exemptIncomeDeduction = parseVal(ctExemptIncomeStr);
    const priorLossInput = parseVal(ctPriorLossStr);

    const preLossTaxableIncome = Math.max(
      0,
      round2(accountingProfit + nonDeductibleAddBack - exemptIncomeDeduction)
    );
    const maxLossOffsetAllowed = round2(preLossTaxableIncome * CT_LOSS_RELIEF_CAP);
    const appliedLossRelief = Math.min(priorLossInput, maxLossOffsetAllowed);
    const taxableIncome = Math.max(0, round2(preLossTaxableIncome - appliedLossRelief));

    let zeroRatedBand = 0;
    let ninePercentBand = 0;
    let corporateTaxPayable = 0;

    if (ctRegime === 'small_business') {
      zeroRatedBand = taxableIncome;
      ninePercentBand = 0;
      corporateTaxPayable = 0;
    } else if (ctRegime === 'qfzp') {
      zeroRatedBand = round2(taxableIncome * (qfzpQualifyingPct / 100));
      ninePercentBand = round2(taxableIncome - zeroRatedBand);
      corporateTaxPayable = round2(ninePercentBand * CT_STANDARD_RATE);
    } else {
      zeroRatedBand = Math.min(taxableIncome, CT_THRESHOLD_AED);
      ninePercentBand = Math.max(0, round2(taxableIncome - CT_THRESHOLD_AED));
      corporateTaxPayable = round2(ninePercentBand * CT_STANDARD_RATE);
    }

    const netProfitAfterTax = round2(accountingProfit - corporateTaxPayable);
    const effectiveRatePct =
      accountingProfit > 0 ? round2((corporateTaxPayable / accountingProfit) * 100) : 0;
    const retentionPct =
      accountingProfit > 0 ? round2((netProfitAfterTax / accountingProfit) * 100) : 100;
    const zeroBandSharePct =
      taxableIncome > 0 ? Math.min(100, round2((zeroRatedBand / taxableIncome) * 100)) : 100;
    const nineBandSharePct = taxableIncome > 0 ? round2(100 - zeroBandSharePct) : 0;

    return {
      accountingProfit,
      nonDeductibleAddBack,
      exemptIncomeDeduction,
      priorLossInput,
      preLossTaxableIncome,
      maxLossOffsetAllowed,
      appliedLossRelief,
      taxableIncome,
      zeroRatedBand,
      ninePercentBand,
      corporateTaxPayable,
      netProfitAfterTax,
      effectiveRatePct,
      retentionPct,
      zeroBandSharePct,
      nineBandSharePct,
    };
  }, [
    ctAccountingProfitStr,
    ctNonDeductibleStr,
    ctExemptIncomeStr,
    ctPriorLossStr,
    ctRegime,
    qfzpQualifyingPct,
  ]);

  /* --- VBA Bank Reconciliation Live Summary --- */
  const bankReconSummary = useMemo(() => {
    const openingBalance = 310000;
    const bookMovements = SAMPLE_BANK_RECON_ROWS.reduce(
      (sum, row) => sum + (row.bookAmount ?? 0),
      0
    );
    const bankMovements = SAMPLE_BANK_RECON_ROWS.reduce(
      (sum, row) => sum + (row.bankAmount ?? 0),
      0
    );

    const closingBookBalance = round2(openingBalance + bookMovements);
    const closingBankBalance = round2(openingBalance + bankMovements);
    const rawVariance = round2(closingBookBalance - closingBankBalance);

    const depositsInTransit = 24300;
    const unpresentedCheques = -18750;
    const unrecordedBankFee = -425;
    const transpositionAdjustment = -270;

    const adjustedBankBalance = round2(
      closingBankBalance + depositsInTransit + unpresentedCheques
    );
    const adjustedBookBalance = vbaAutoAdjust
      ? round2(closingBookBalance + unrecordedBankFee + transpositionAdjustment)
      : closingBookBalance;
    const residualVariance = round2(adjustedBookBalance - adjustedBankBalance);

    const visibleRows =
      vbaFilter === 'all'
        ? SAMPLE_BANK_RECON_ROWS
        : SAMPLE_BANK_RECON_ROWS.filter((r) => r.status === vbaFilter);

    return {
      openingBalance,
      closingBookBalance,
      closingBankBalance,
      rawVariance,
      depositsInTransit,
      unpresentedCheques,
      unrecordedBankFee,
      transpositionAdjustment,
      adjustedBankBalance,
      adjustedBookBalance,
      residualVariance,
      visibleRows,
      matchedCount: SAMPLE_BANK_RECON_ROWS.filter((r) => r.status === 'matched').length,
      timingCount: SAMPLE_BANK_RECON_ROWS.filter((r) => r.status === 'timing').length,
      discrepancyCount: SAMPLE_BANK_RECON_ROWS.filter((r) => r.status === 'discrepancy').length,
    };
  }, [vbaFilter, vbaAutoAdjust]);

  const showVat = activeTab === 'all' || activeTab === 'vat';
  const showCt = activeTab === 'all' || activeTab === 'ct';
  const showVba = activeTab === 'all' || activeTab === 'vba';

  return (
    <section id="tax-tools" className="section-block">
      <div className="container">
        <div className="section-header-row">
          <div>
            <p className="section-kicker">04. Interactive UAE Tax &amp; VBA Suite</p>
            <h2 className="section-title">
              UAE VAT, Corporate Tax &amp; Excel/VBA Automation
            </h2>
            <p className="section-lead">
              Live compliance calculators modeled on UAE Federal Tax Authority rules alongside
              custom Excel &amp; VBA reconciliation systems engineered for audit accuracy.
            </p>
          </div>

          <SlidingTabBar
            ariaLabel="Filter UAE tax and VBA modules"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { id: 'all', label: 'All Modules' },
              { id: 'vat', label: 'UAE VAT Return' },
              { id: 'ct', label: 'Corporate Tax' },
              { id: 'vba', label: 'Excel & VBA' },
            ]}
          />
        </div>

        <div className="suite-stack" data-reveal="">
          {/* =================================================================
              MODULE 1: UAE VAT CALCULATOR & RETURN SIMULATOR
              ================================================================= */}
          {showVat ? (
            <article className="suite-card" aria-labelledby="vat-module-title">
              <div className="suite-card-head">
                <div>
                  <span className="suite-index tabular">01 · FTA VAT Form 201 Logic</span>
                  <h3 id="vat-module-title" className="suite-card-title">
                    UAE VAT Calculator &amp; Return Simulator (5%)
                  </h3>
                  <p className="suite-card-sub">
                    Calculate VAT-exclusive or VAT-inclusive amounts across standard-rated,
                    zero-rated, exempt, designated zone, reverse charge, and blocked input
                    categories with instant VAT return aggregation.
                  </p>
                </div>
                <div className="suite-head-actions">
                  <button
                    type="button"
                    className="copy-inline-btn"
                    onClick={() => setVatLines(INITIAL_VAT_LINES)}
                  >
                    Load Sample Quarter
                  </button>
                  <button
                    type="button"
                    className="copy-inline-btn"
                    onClick={() => setVatLines([])}
                  >
                    Clear Ledger
                  </button>
                </div>
              </div>

              <div className="vat-layout">
                {/* Left: Instant Transaction Calculator & Entry Form */}
                <form className="vat-form-panel" onSubmit={handleAddVatLine}>
                  <div className="suite-panel-label">Transaction Entry &amp; Instant Calculator</div>

                  <div className="suite-field-grid">
                    <div className="form-field">
                      <label htmlFor="vat-amount-input" className="form-label">
                        Transaction Amount (AED)
                      </label>
                      <input
                        id="vat-amount-input"
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-input tabular"
                        value={draftAmountStr}
                        onChange={(e) => setDraftAmountStr(e.target.value)}
                        placeholder="50000"
                      />
                    </div>

                    <div className="form-field">
                      <span className="form-label">Pricing Basis</span>
                      <SlidingTabBar
                        ariaLabel="VAT pricing mode"
                        roleMode="radiogroup"
                        variant="segmented"
                        value={draftPricingMode}
                        onChange={setDraftPricingMode}
                        options={[
                          { id: 'exclusive', label: 'VAT-Exclusive' },
                          { id: 'inclusive', label: 'VAT-Inclusive' },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="vat-category-select" className="form-label">
                      UAE VAT Transaction Type
                    </label>
                    <select
                      id="vat-category-select"
                      className="form-input suite-select"
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value as VatCategoryId)}
                    >
                      <optgroup label="Sales & Output Supplies">
                        {VAT_CATEGORY_LIST.filter((c) => c.group === 'sales').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Reverse Charge Mechanism">
                        {VAT_CATEGORY_LIST.filter((c) => c.group === 'rcm').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Purchases & Input VAT">
                        {VAT_CATEGORY_LIST.filter((c) => c.group === 'purchases').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <p className="field-hint">{draftPreview.meta.ruleNote}</p>
                  </div>

                  <div className="form-field">
                    <label htmlFor="vat-desc-input" className="form-label">
                      Description / Reference (Optional)
                    </label>
                    <input
                      id="vat-desc-input"
                      type="text"
                      className="form-input"
                      value={draftDesc}
                      onChange={(e) => setDraftDesc(e.target.value)}
                      placeholder="e.g., Mainland Commercial Invoice #402"
                    />
                  </div>

                  {/* Instant Single-Transaction Calculation Preview */}
                  <div className="instant-preview-box" aria-live="polite">
                    <div className="instant-preview-head">
                      <span>Instant Line Calculation</span>
                      <span className="instant-rate-tag tabular">
                        {draftPreview.meta.rate > 0 ? '5% UAE VAT' : '0% / Out of Scope'}
                      </span>
                    </div>
                    <div className="instant-preview-grid">
                      <div>
                        <span className="instant-label">Net Base</span>
                        <AnimatedAed value={draftPreview.net} className="instant-val" />
                      </div>
                      <div>
                        <span className="instant-label">VAT Amount</span>
                        <AnimatedAed
                          value={draftPreview.vat}
                          className="instant-val instant-val-gold"
                        />
                      </div>
                      <div>
                        <span className="instant-label">Gross Total</span>
                        <AnimatedAed value={draftPreview.gross} className="instant-val" />
                      </div>
                    </div>
                    <p className="instant-impact-note">
                      {draftPreview.meta.group === 'rcm'
                        ? `Reverse Charge: +${formatAed(draftPreview.outputVat)} Output VAT and +${formatAed(draftPreview.recoverableInputVat)} Recoverable Input VAT (Net AED 0.00).`
                        : draftPreview.meta.group === 'sales'
                          ? `Output VAT Impact: ${formatAed(draftPreview.outputVat)}`
                          : draftPreview.meta.recoverable
                            ? `Recoverable Input VAT: ${formatAed(draftPreview.recoverableInputVat)}`
                            : draftPreview.nonRecoverableInputVat > 0
                              ? `Non-Recoverable Blocked VAT: ${formatAed(draftPreview.nonRecoverableInputVat)} (expensed to P&L, excluded from recovery)`
                              : 'No VAT charged — reported as 0% / Out-of-Scope purchase.'}
                    </p>
                  </div>

                  <button type="submit" className="btn btn-primary suite-submit-btn">
                    Add Transaction to VAT Return
                  </button>
                </form>

                {/* Right: Live Return Summary Dashboard & Visual Chart */}
                <div className="vat-dashboard-panel">
                  <div className="suite-kpi-grid">
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">Total Sales (Net)</span>
                      <AnimatedAed
                        value={vatReturnSummary.totalSalesNet}
                        className="suite-kpi-val"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">Total Purchases (Net)</span>
                      <AnimatedAed
                        value={vatReturnSummary.totalPurchasesNet}
                        className="suite-kpi-val"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">Total Output VAT</span>
                      <AnimatedAed
                        value={vatReturnSummary.totalOutputVat}
                        className="suite-kpi-val"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">Recoverable Input VAT</span>
                      <AnimatedAed
                        value={vatReturnSummary.totalRecoverableInputVat}
                        className="suite-kpi-val suite-kpi-val-gold"
                      />
                    </div>
                  </div>

                  {/* Net VAT Payable / Refundable Banner */}
                  <div
                    className={`net-vat-banner ${
                      vatReturnSummary.netVat > 0
                        ? 'is-payable'
                        : vatReturnSummary.netVat < 0
                          ? 'is-refundable'
                          : 'is-neutral'
                    }`}
                  >
                    <div>
                      <span className="net-vat-label">
                        {vatReturnSummary.netVat > 0
                          ? 'Net VAT Payable to FTA'
                          : vatReturnSummary.netVat < 0
                            ? 'Net VAT Refundable / Credit'
                            : 'Net VAT Position (Balanced)'}
                      </span>
                      <span className="net-vat-formula tabular">
                        Output VAT ({formatAed(vatReturnSummary.totalOutputVat)}) − Recoverable
                        Input ({formatAed(vatReturnSummary.totalRecoverableInputVat)})
                        {vatReturnSummary.totalNonRecoverableVat > 0
                          ? ` · Blocked VAT: ${formatAed(vatReturnSummary.totalNonRecoverableVat)}`
                          : ''}
                      </span>
                    </div>
                    <AnimatedAed
                      value={Math.abs(vatReturnSummary.netVat)}
                      className="net-vat-amount"
                    />
                  </div>

                  {/* Clean Horizontal Comparison Chart */}
                  <div className="suite-chart-box">
                    <div className="suite-chart-title">VAT Return Position Overview</div>
                    <div className="suite-bars">
                      {[
                        {
                          label: 'Output VAT (Sales + RCM)',
                          val: vatReturnSummary.totalOutputVat,
                          tone: 'navy',
                        },
                        {
                          label: 'Recoverable Input VAT',
                          val: vatReturnSummary.totalRecoverableInputVat,
                          tone: 'gold',
                        },
                        {
                          label: 'Non-Recoverable Blocked VAT',
                          val: vatReturnSummary.totalNonRecoverableVat,
                          tone: 'muted',
                        },
                        {
                          label:
                            vatReturnSummary.netVat >= 0
                              ? 'Net VAT Payable'
                              : 'Net VAT Refundable',
                          val: Math.abs(vatReturnSummary.netVat),
                          tone: vatReturnSummary.netVat >= 0 ? 'navy' : 'ok',
                        },
                      ].map((bar) => {
                        const pct = Math.min(
                          100,
                          Math.max(
                            bar.val > 0 ? 4 : 0,
                            Math.round((bar.val / vatReturnSummary.maxBarRef) * 100)
                          )
                        );
                        return (
                          <div key={bar.label} className="suite-bar-row">
                            <div className="suite-bar-meta">
                              <span>{bar.label}</span>
                              <span className="tabular">{formatAed(bar.val)}</span>
                            </div>
                            <svg
                              className="suite-bar-svg"
                              viewBox="0 0 100 8"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                            >
                              <rect
                                className="suite-bar-track-rect"
                                x="0"
                                y="0"
                                width="100"
                                height="8"
                                rx="4"
                              />
                              <rect
                                className={`suite-bar-fill-rect tone-${bar.tone}`}
                                x="0"
                                y="0"
                                width={pct}
                                height="8"
                                rx="4"
                              />
                            </svg>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* FTA Return Category Summary Table */}
                  <div className="suite-table-wrap">
                    <table className="suite-data-table" aria-label="UAE VAT Return summary report">
                      <thead>
                        <tr>
                          <th scope="col">VAT Return Category</th>
                          <th scope="col" className="num-col">
                            Net Amount
                          </th>
                          <th scope="col" className="num-col">
                            VAT Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Standard-Rated Supplies (5%)</td>
                          <td className="num-col tabular">
                            {formatAed(
                              vatReturnSummary.standardSalesNet +
                                vatReturnSummary.dzMainlandSalesNet
                            )}
                          </td>
                          <td className="num-col tabular">
                            {formatAed(
                              vatReturnSummary.standardSalesVat +
                                vatReturnSummary.dzMainlandSalesVat
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td>Zero-Rated Supplies (0%)</td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.zeroRatedSalesNet)}
                          </td>
                          <td className="num-col tabular">AED 0.00</td>
                        </tr>
                        <tr>
                          <td>Exempt Supplies</td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.exemptSalesNet)}
                          </td>
                          <td className="num-col tabular">AED 0.00</td>
                        </tr>
                        <tr>
                          <td>Designated / Free Zone Out-of-Scope Goods</td>
                          <td className="num-col tabular">
                            {formatAed(
                              vatReturnSummary.dzOutOfScopeSalesNet +
                                vatReturnSummary.dzPurchaseNet
                            )}
                          </td>
                          <td className="num-col tabular">AED 0.00</td>
                        </tr>
                        <tr>
                          <td>Reverse Charge Supplies &amp; Recovery (5%)</td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.rcmNet)}
                          </td>
                          <td className="num-col tabular">
                            +{formatAed(vatReturnSummary.rcmOutputVat)} / −
                            {formatAed(vatReturnSummary.rcmInputVat)}
                          </td>
                        </tr>
                        <tr>
                          <td>Standard-Rated Recoverable Purchases (5%)</td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.recoverablePurchaseNet)}
                          </td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.recoverablePurchaseVat)}
                          </td>
                        </tr>
                        <tr>
                          <td>Non-Recoverable / Blocked Input VAT (Disallowed)</td>
                          <td className="num-col tabular">
                            {formatAed(vatReturnSummary.nonRecoverablePurchaseNet)}
                          </td>
                          <td className="num-col tabular muted-num">
                            {formatAed(vatReturnSummary.nonRecoverablePurchaseVat)} (Blocked)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Active Return Ledger Schedule */}
              <div className="vat-ledger-section">
                <div className="vat-ledger-head">
                  <span className="suite-panel-label">
                    Active VAT Return Schedule ({vatReturnSummary.evaluated.length} transactions)
                  </span>
                  <span className="competency-detail">
                    Click remove to recalculate net VAT instantly
                  </span>
                </div>

                {vatReturnSummary.evaluated.length === 0 ? (
                  <p className="suite-empty-note">
                    No transactions in the current VAT return. Enter an amount above or click
                    &ldquo;Load Sample Quarter&rdquo; to populate a full UAE VAT quarter.
                  </p>
                ) : (
                  <div className="suite-table-wrap">
                    <table className="suite-data-table" aria-label="VAT transactions ledger">
                      <thead>
                        <tr>
                          <th scope="col">Description</th>
                          <th scope="col">Treatment</th>
                          <th scope="col">Basis</th>
                          <th scope="col" className="num-col">
                            Net (AED)
                          </th>
                          <th scope="col" className="num-col">
                            VAT (AED)
                          </th>
                          <th scope="col" className="num-col">
                            Gross (AED)
                          </th>
                          <th scope="col" className="action-col">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {vatReturnSummary.evaluated.map((row) => (
                          <tr key={row.id}>
                            <td className="cell-strong">{row.description}</td>
                            <td>{row.calc.meta.shortLabel}</td>
                            <td>{row.pricingMode === 'inclusive' ? 'Incl.' : 'Excl.'}</td>
                            <td className="num-col tabular">{formatAed(row.calc.net)}</td>
                            <td className="num-col tabular">{formatAed(row.calc.vat)}</td>
                            <td className="num-col tabular">{formatAed(row.calc.gross)}</td>
                            <td className="action-col">
                              <button
                                type="button"
                                className="table-remove-btn"
                                onClick={() => handleRemoveVatLine(row.id)}
                                aria-label={`Remove ${row.description}`}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </article>
          ) : null}

          {/* =================================================================
              MODULE 2: UAE CORPORATE TAX CALCULATOR
              ================================================================= */}
          {showCt ? (
            <article className="suite-card" aria-labelledby="ct-module-title">
              <div className="suite-card-head">
                <div>
                  <span className="suite-index tabular">
                    02 · Federal Decree-Law No. 47 of 2022
                  </span>
                  <h3 id="ct-module-title" className="suite-card-title">
                    UAE Corporate Tax Calculator (0% / 9%)
                  </h3>
                  <p className="suite-card-sub">
                    Compute annual UAE Corporate Tax across the AED 375,000 tax-free threshold,
                    9% statutory tier, tax adjustments, Small Business Relief, and Qualifying
                    Free Zone Person (QFZP) income splits.
                  </p>
                </div>

                <SlidingTabBar
                  ariaLabel="Corporate tax regime"
                  roleMode="radiogroup"
                  value={ctRegime}
                  onChange={setCtRegime}
                  options={[
                    { id: 'standard', label: 'Standard (0% / 9%)' },
                    { id: 'small_business', label: 'Small Business Relief' },
                    { id: 'qfzp', label: 'Free Zone (QFZP)' },
                  ]}
                />
              </div>

              <div className="ct-layout">
                {/* Left: Inputs & Adjustments */}
                <div className="ct-inputs-panel">
                  <div className="suite-panel-label">Annual Profit &amp; Statutory Adjustments</div>

                  <div className="form-field">
                    <label htmlFor="ct-profit-input" className="form-label">
                      Annual Accounting Net Profit (AED)
                    </label>
                    <input
                      id="ct-profit-input"
                      type="number"
                      min="0"
                      step="1000"
                      className="form-input tabular"
                      value={ctAccountingProfitStr}
                      onChange={(e) => setCtAccountingProfitStr(e.target.value)}
                    />
                    <div className="preset-row" aria-label="Quick profit presets">
                      {[350000, 750000, 1250000, 3500000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className="preset-btn tabular"
                          onClick={() => setCtAccountingProfitStr(String(preset))}
                        >
                          {formatAed(preset, false)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="suite-field-grid">
                    <div className="form-field">
                      <label htmlFor="ct-nondeductible" className="form-label">
                        Non-Deductible (AED)
                      </label>
                      <input
                        id="ct-nondeductible"
                        type="number"
                        min="0"
                        step="500"
                        className="form-input tabular"
                        value={ctNonDeductibleStr}
                        onChange={(e) => setCtNonDeductibleStr(e.target.value)}
                      />
                      <span className="field-hint">
                        e.g., 50% client entertainment, fines
                      </span>
                    </div>

                    <div className="form-field">
                      <label htmlFor="ct-exempt" className="form-label">
                        Exempt Income (AED)
                      </label>
                      <input
                        id="ct-exempt"
                        type="number"
                        min="0"
                        step="500"
                        className="form-input tabular"
                        value={ctExemptIncomeStr}
                        onChange={(e) => setCtExemptIncomeStr(e.target.value)}
                      />
                      <span className="field-hint">
                        e.g., UAE dividends / participations
                      </span>
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="ct-loss" className="form-label">
                      Prior-Year Tax Loss Carried Forward (AED)
                    </label>
                    <input
                      id="ct-loss"
                      type="number"
                      min="0"
                      step="1000"
                      className="form-input tabular"
                      value={ctPriorLossStr}
                      onChange={(e) => setCtPriorLossStr(e.target.value)}
                    />
                    <span className="field-hint tabular">
                      Art. 37 caps tax loss offset at 75% of taxable income (max{' '}
                      {formatAed(ctResult.maxLossOffsetAllowed, false)}).
                    </span>
                  </div>

                  {ctRegime === 'qfzp' ? (
                    <div className="model-slider-group qfzp-slider-box">
                      <div className="model-slider-head">
                        <label htmlFor="qfzp-pct" className="model-slider-label">
                          Qualifying Free Zone Income Share (0% Rate)
                        </label>
                        <span className="model-slider-val tabular">{qfzpQualifyingPct}%</span>
                      </div>
                      <input
                        id="qfzp-pct"
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={qfzpQualifyingPct}
                        onChange={(e) => setQfzpQualifyingPct(Number(e.target.value))}
                        className="model-range"
                      />
                      <span className="field-hint">
                        Remaining {100 - qfzpQualifyingPct}% modeled as Non-Qualifying Income
                        taxed at 9% (subject to de minimis &amp; substance rules).
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Right: Results Dashboard, Visual Allocation & Schedule */}
                <div className="ct-results-panel">
                  <div className="suite-kpi-grid">
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">Adjusted Taxable Profit</span>
                      <AnimatedAed
                        value={ctResult.taxableIncome}
                        decimals={false}
                        className="suite-kpi-val"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">
                        {ctRegime === 'qfzp' ? '0% Qualifying Income' : '0% Tax-Free Band'}
                      </span>
                      <AnimatedAed
                        value={ctResult.zeroRatedBand}
                        decimals={false}
                        className="suite-kpi-val"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">
                        Corporate Tax Payable ({ctResult.effectiveRatePct.toFixed(2)}%)
                      </span>
                      <AnimatedAed
                        value={ctResult.corporateTaxPayable}
                        className="suite-kpi-val suite-kpi-val-gold"
                      />
                    </div>
                    <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                      <span className="suite-kpi-label">
                        Net Profit After Tax ({ctResult.retentionPct.toFixed(1)}%)
                      </span>
                      <AnimatedAed
                        value={ctResult.netProfitAfterTax}
                        className="suite-kpi-val"
                      />
                    </div>
                  </div>

                  {/* Stacked Visual Breakdown Bar */}
                  <div className="suite-chart-box">
                    <div className="suite-chart-title">Taxable Income Tier Allocation</div>
                    <svg
                      className="stacked-bar-svg"
                      viewBox="0 0 100 12"
                      preserveAspectRatio="none"
                      role="img"
                      aria-label={`0% tax-free band ${ctResult.zeroBandSharePct}%, 9% taxable band ${ctResult.nineBandSharePct}%`}
                    >
                      <rect
                        className="stacked-seg-zero-rect"
                        x="0"
                        y="0"
                        width={ctResult.zeroBandSharePct}
                        height="12"
                      />
                      <rect
                        className="stacked-seg-nine-rect"
                        x={ctResult.zeroBandSharePct}
                        y="0"
                        width={ctResult.nineBandSharePct}
                        height="12"
                      />
                    </svg>
                    <div className="stacked-legend">
                      <span className="stacked-legend-item">
                        <span className="legend-swatch swatch-zero" aria-hidden="true" />
                        <span>
                          0% Band: {formatAed(ctResult.zeroRatedBand, false)} (
                          {ctResult.zeroBandSharePct.toFixed(1)}%)
                        </span>
                      </span>
                      <span className="stacked-legend-item">
                        <span className="legend-swatch swatch-nine" aria-hidden="true" />
                        <span>
                          9% Taxable Band: {formatAed(ctResult.ninePercentBand, false)} (
                          {ctResult.nineBandSharePct.toFixed(1)}%)
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Detailed Computation Schedule */}
                  <div className="suite-table-wrap">
                    <table
                      className="suite-data-table"
                      aria-label="UAE Corporate Tax calculation breakdown"
                    >
                      <tbody>
                        <tr>
                          <td>Accounting Net Profit (IFRS)</td>
                          <td className="num-col tabular">
                            {formatAed(ctResult.accountingProfit)}
                          </td>
                        </tr>
                        <tr>
                          <td>(+) Non-Deductible Expenses Add-Back</td>
                          <td className="num-col tabular">
                            {formatAed(ctResult.nonDeductibleAddBack)}
                          </td>
                        </tr>
                        <tr>
                          <td>(−) Exempt Income Deduction</td>
                          <td className="num-col tabular">
                            {formatAed(-ctResult.exemptIncomeDeduction)}
                          </td>
                        </tr>
                        <tr>
                          <td>(−) Applied Prior Tax Loss Relief (Max 75%)</td>
                          <td className="num-col tabular">
                            {formatAed(-ctResult.appliedLossRelief)}
                          </td>
                        </tr>
                        <tr className="row-subtotal">
                          <td>Net Adjusted Taxable Income</td>
                          <td className="num-col tabular">
                            {formatAed(ctResult.taxableIncome)}
                          </td>
                        </tr>
                        <tr>
                          <td>
                            {ctRegime === 'small_business'
                              ? 'Small Business Relief Election (0%)'
                              : ctRegime === 'qfzp'
                                ? `Qualifying Free Zone Income (0%)`
                                : 'Tax-Free Threshold (0% up to AED 375,000)'}
                          </td>
                          <td className="num-col tabular">AED 0.00</td>
                        </tr>
                        <tr>
                          <td>
                            {ctRegime === 'qfzp'
                              ? `Non-Qualifying Income @ 9% (${formatAed(ctResult.ninePercentBand, false)})`
                              : `Taxable Profit Above AED 375,000 @ 9% (${formatAed(ctResult.ninePercentBand, false)})`}
                          </td>
                          <td className="num-col tabular cell-gold">
                            {formatAed(ctResult.corporateTaxPayable)}
                          </td>
                        </tr>
                        <tr className="row-subtotal">
                          <td>Net Profit After Corporate Tax</td>
                          <td className="num-col tabular">
                            {formatAed(ctResult.netProfitAfterTax)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Regulatory Guidance & Illustrative Disclaimer */}
              <div className="ct-notes-grid">
                <div className="ct-note-item">
                  <h4 className="ct-note-title">Exemptions &amp; Small Business Relief</h4>
                  <p className="ct-note-text">
                    Resident businesses with gross revenue ≤ AED 3,000,000 in current and prior
                    periods may elect Small Business Relief (0% tax) for tax periods ending on
                    or before 31 December 2026. UAE dividends and qualifying participations are
                    generally exempt.
                  </p>
                </div>
                <div className="ct-note-item">
                  <h4 className="ct-note-title">Deductions &amp; Loss Rules</h4>
                  <p className="ct-note-text">
                    Wholly business-related expenses are deductible; client entertainment is
                    capped at 50%, net interest deductions are capped at 30% of EBITDA (above
                    safe harbor), and carried-forward tax losses may offset up to 75% of annual
                    taxable income.
                  </p>
                </div>
                <div className="ct-note-item">
                  <h4 className="ct-note-title">Qualifying Free Zone Person (QFZP)</h4>
                  <p className="ct-note-text">
                    The 0% Free Zone rate applies only to Qualifying Income where the entity
                    maintains adequate UAE substance, audited IFRS financial statements,
                    arm&apos;s-length Transfer Pricing, and stays within the 5% / AED 5M de
                    minimis cap.
                  </p>
                </div>
              </div>

              <p className="illustrative-disclaimer" role="note">
                <strong>Illustrative Calculator Notice:</strong> Both the UAE VAT and Corporate
                Tax calculators above are provided strictly for illustrative modeling and
                educational demonstration based on UAE Federal Decree-Law No. 8 of 2017 (VAT)
                and Federal Decree-Law No. 47 of 2022 (Corporate Tax). They are not official
                Federal Tax Authority (FTA) filing tools and do not constitute formal tax or
                legal advice.
              </p>
            </article>
          ) : null}

          {/* =================================================================
              MODULE 3: EXCEL, VBA & FINANCIAL AUTOMATION SKILLS SHOWCASE
              ================================================================= */}
          {showVba ? (
            <article className="suite-card" aria-labelledby="vba-module-title">
              <div className="suite-card-head">
                <div>
                  <span className="suite-index tabular">
                    03 · Custom Finance Engineering
                  </span>
                  <h3 id="vba-module-title" className="suite-card-title">
                    Excel, VBA &amp; Financial Automation Capabilities
                  </h3>
                  <p className="suite-card-sub">
                    Custom-built Excel VBA workbooks and automated reconciliation tools engineered
                    to eliminate manual spreadsheet errors, accelerate month-end closing, and
                    produce audit-ready book-to-bank schedules.
                  </p>
                </div>
              </div>

              {/* 6 Capability Cards */}
              <div className="vba-capability-grid">
                {VBA_CAPABILITIES.map((cap) => (
                  <div
                    key={cap.code}
                    className="vba-cap-card tilt-surface"
                    data-tilt=""
                    data-tilt-max="3.5"
                  >
                    <div className="vba-cap-head">
                      <span className="vba-cap-code tabular">{cap.code}</span>
                      <span className="vba-cap-metric">{cap.metric}</span>
                    </div>
                    <h4 className="vba-cap-title">{cap.title}</h4>
                    <p className="vba-cap-detail">{cap.detail}</p>
                  </div>
                ))}
              </div>

              {/* Interactive Book-to-Bank Reconciliation & Discrepancy Engine Preview */}
              <div className="vba-recon-workbench">
                <div className="vba-recon-head">
                  <div>
                    <div className="suite-panel-label">
                      Interactive VBA Bank Reconciliation &amp; Discrepancy Preview
                    </div>
                    <p className="model-scenario-note">
                      Inspect how my custom Excel/VBA reconciliation macro compares General
                      Ledger cashbook entries against bank statement lines, isolates timing
                      differences, and flags exact posting discrepancies.
                    </p>
                  </div>

                  <div className="vba-recon-controls">
                    <button
                      type="button"
                      className={`btn btn-compact ${
                        vbaReconciled ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => setVbaReconciled((prev) => !prev)}
                    >
                      {vbaReconciled ? 'VBA Auto-Match: Active' : 'Run VBA Auto-Match'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-compact"
                      onClick={() => setVbaAutoAdjust((prev) => !prev)}
                    >
                      {vbaAutoAdjust
                        ? 'Revert Adjusting Entries'
                        : 'Post Adjusting Journals'}
                    </button>
                  </div>
                </div>

                {/* Book-to-Bank Bridge Summary Strip */}
                <div className="suite-kpi-grid">
                  <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                    <span className="suite-kpi-label">Closing Book Balance (GL)</span>
                    <AnimatedAed
                      value={bankReconSummary.closingBookBalance}
                      className="suite-kpi-val"
                    />
                  </div>
                  <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                    <span className="suite-kpi-label">Closing Bank Statement</span>
                    <AnimatedAed
                      value={bankReconSummary.closingBankBalance}
                      className="suite-kpi-val"
                    />
                  </div>
                  <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                    <span className="suite-kpi-label">Adjusted Bank Balance</span>
                    <AnimatedAed
                      value={bankReconSummary.adjustedBankBalance}
                      className="suite-kpi-val"
                    />
                  </div>
                  <div className="suite-kpi-card tilt-surface" data-tilt="" data-tilt-max="3">
                    <span className="suite-kpi-label">
                      {bankReconSummary.residualVariance === 0
                        ? 'Reconciled Variance'
                        : 'Unresolved Book Discrepancy'}
                    </span>
                    <AnimatedAed
                      value={bankReconSummary.residualVariance}
                      className={`suite-kpi-val ${
                        bankReconSummary.residualVariance === 0
                          ? 'val-status-ok'
                          : 'val-status-warn'
                      }`}
                    />
                  </div>
                </div>

                {/* Filter bar for Reconciliation Table */}
                <div className="vba-filter-row">
                  <SlidingTabBar
                    ariaLabel="Filter reconciliation rows"
                    value={vbaFilter}
                    onChange={setVbaFilter}
                    options={[
                      {
                        id: 'all',
                        label: `All Lines (${SAMPLE_BANK_RECON_ROWS.length})`,
                      },
                      {
                        id: 'matched',
                        label: `Matched (${bankReconSummary.matchedCount})`,
                      },
                      {
                        id: 'timing',
                        label: `Timing (${bankReconSummary.timingCount})`,
                      },
                      {
                        id: 'discrepancy',
                        label: `Discrepancies (${bankReconSummary.discrepancyCount})`,
                      },
                    ]}
                  />
                  <span className="competency-detail tabular">
                    Raw Book-vs-Bank Gap: {formatAed(bankReconSummary.rawVariance)}
                  </span>
                </div>

                {/* Reconciliation Table */}
                <div className="suite-table-wrap">
                  <table
                    className="suite-data-table"
                    aria-label="Book-to-bank reconciliation register"
                  >
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Ref</th>
                        <th scope="col">Counterparty</th>
                        <th scope="col" className="num-col">
                          Book (GL)
                        </th>
                        <th scope="col" className="num-col">
                          Bank Stmt
                        </th>
                        <th scope="col">VBA Audit Finding</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bankReconSummary.visibleRows.map((row) => (
                        <tr key={row.id}>
                          <td className="tabular">{row.date}</td>
                          <td className="tabular cell-mono">{row.ref}</td>
                          <td className="cell-strong">{row.counterparty}</td>
                          <td className="num-col tabular">
                            {row.bookAmount !== null ? formatAed(row.bookAmount) : '—'}
                          </td>
                          <td className="num-col tabular">
                            {row.bankAmount !== null ? formatAed(row.bankAmount) : '—'}
                          </td>
                          <td>
                            {vbaReconciled ? (
                              <span className={`recon-finding status-${row.status}`}>
                                {row.finding}
                              </span>
                            ) : (
                              <span className="muted-num">Pending VBA match run</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Technical Stack Footer */}
                <div className="vba-stack-footer">
                  <span>
                    <strong>Core Automation Stack:</strong> Excel VBA (Dictionaries, Arrays,
                    FileSystemObject) · Power Query (M) · Dynamic Array Formulas (XLOOKUP,
                    FILTER, SUMIFS) · Protected Audit &amp; Reconciliation Reporting Templates
                  </span>
                </div>
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  );
}
