export type CompanyLogoKey = 'omnitec' | 'adnoc' | 'iocl' | 'finite';

export interface ExperienceRole {
  id: string;
  logo: CompanyLogoKey;
  role: string;
  organization: string;
  location: string;
  region: 'UAE' | 'India';
  period: string;
  scopeNote: string;
  highlights: string[];
  toolsAndStandards: string[];
}

export type CompetencyCategory =
  | 'accounting'
  | 'tax'
  | 'modeling'
  | 'automation'
  | 'ifrs'
  | 'systems'
  | 'soft-skills';

export interface CompetencyGroup {
  id: string;
  index: string;
  title: string;
  category: CompetencyCategory;
  summary: string;
  items: { label: string; detail?: string }[];
}

export interface WorkflowStage {
  step: string;
  title: string;
  manual: string;
  automated: string;
  controlOutput: string;
}

export interface SampleInvoice {
  id: string;
  invoiceNo: string;
  vendorName: string;
  trn: string;
  supplyDate: string;
  docType: 'Standard Tax Invoice' | 'Credit Note';
  netAmountAed: number;
  vatRatePct: number;
  declaredVatAed: number;
  linkedInvoiceNo?: string;
  scenarioLabel: string;
}

export interface FinancialModelScenario {
  id: string;
  label: string;
  monthlyRevenueAed: number;
  grossMarginPct: number;
  opexRatioPct: number;
  receivableDays: number;
  note: string;
}

export interface SystemsPipelineLayer {
  step: string;
  title: string;
  tools: string;
  output: string;
}

export const PROFILE = {
  name: 'Nisamudheen Aliparampil',
  headline: 'Turning ledger data into variance insights and executive decisions.',
  roleLine: 'Dubai, UAE · Financial Analyst · Dashboards & BI · Payroll & Accounting',
  summary:
    'Detail-oriented Financial Analyst and Accountant with 6+ years of experience across financial analysis, executive dashboard creation, budget-vs-actual variance analysis, HR payroll & WPS processing, UAE end-of-service gratuity (EOSB) & leave tracking, MIS reporting, full-cycle accounting, UAE VAT filing, and Corporate Tax compliance in the UAE and India. Combines rigorous general ledger control with dynamic Excel, Power Query, BI dashboards, VBA automation, and structured forecasting models.',
  phone: '+971 50 569 4025',
  phoneHref: 'tel:+971505694025',
  whatsappHref: 'https://wa.me/971505694025',
  email: 'nisamudheen.officialuae@gmail.com',
  emailHref: 'mailto:nisamudheen.officialuae@gmail.com',
  linkedinHref: 'https://www.linkedin.com/in/nisamudheen-a-49556a298',
  linkedinLabel: 'linkedin.com/in/nisamudheen-a-49556a298',
  location: 'Dubai, United Arab Emirates',
  photoPath: '/assets/aistudio/profile__2__99746762.jpeg',
  bannerPath: '/assets/aistudio/banner_454da0de.png',
  companyLogosSheetPath: '/assets/aistudio/image_19cc5ece.png',
  cvPath: '/assets/aistudio/Nisamudheen_Aliparampil_-_CV_62749901.pdf',
  cvFileName: 'Nisamudheen_Aliparampil_CV.pdf',
};

export const HERO_PILLARS = [
  {
    id: 'accuracy',
    label: 'Accounting & Audit',
    tone: 'navy' as const,
    href: '#experience',
    summary: 'Full-cycle GL ownership & 3 consecutive years of zero audit discrepancies.',
  },
  {
    id: 'growth',
    label: 'Dashboards & BI',
    tone: 'gold' as const,
    href: '#analytics',
    summary: 'Executive KPI dashboards, interactive Power Query & Excel/BI reporting packs.',
  },
  {
    id: 'insights',
    label: 'Variance Analysis',
    tone: 'navy' as const,
    href: '#analytics',
    summary: 'Budget-vs-actual bridges, margin decomposition, and root-cause commentary.',
  },
];

export const KEY_HIGHLIGHTS = [
  {
    value: '6+ Years',
    label: 'Financial Analysis & Accounting',
    context: 'Full-cycle GL, MIS & FP&A across UAE & India',
  },
  {
    value: 'Dashboards & BI',
    label: 'FP&A, Variance & HR Payroll',
    context: 'Profit bridges, margins, EOSB gratuity & leave trackers',
  },
  {
    value: '3 Consecutive Years',
    label: 'Zero Audit Discrepancies',
    context: 'Statutory annual audits at Indian Oil Corp.',
  },
  {
    value: 'UAE VAT, CT & AML',
    label: 'Compliance & CMA (USA)',
    context: 'VAT filing, Corporate Tax, AML · CMA Candidate',
  },
];

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: 'omnitec',
    logo: 'omnitec',
    role: 'Accountant',
    organization: 'Omnitec Group',
    location: 'Dubai, UAE',
    region: 'UAE',
    period: 'Oct 2025 – Present',
    scopeNote:
      'Full-cycle accounting, MIS reporting, UAE VAT filing, UAE Corporate Tax compliance, e-invoicing readiness, and finance systems modeling',
    highlights: [
      'Manage full-cycle accounting from daily transaction recording to general ledger maintenance and audit finalization.',
      'Prepare, reconcile, and submit UAE VAT returns (VAT filing), ensuring input/output tax accuracy, valid TRN documentation, and timely FTA compliance.',
      'Support UAE Corporate Tax compliance by maintaining tax-ready ledgers, tracking deductible and non-deductible expenses, and preparing schedules for Corporate Tax computation and filing.',
      'Build monthly MIS reports, budget-vs-actual variance packs, and structured financial models to give management visibility into margins, cash flow, and cost centers.',
      'Design and maintain automated finance workflows using Excel, Power Query, Google Sheets, and custom scripts, reducing manual data preparation and speeding up recurring reporting.',
      'Built automated reconciliation and validation checks that flag missing or inconsistent invoice data before submission, improving accuracy and reducing rework.',
      'Apply AI-assisted tools and low-code utilities to streamline transaction matching, exception reporting, and monthly management reports.',
      'Support UAE e-invoicing readiness by checking invoice data, TRNs, VAT codes, and credit note handling, and reconciling e-invoice data with the ledger and VAT returns.',
      'Perform bank reconciliations, monitor AP/AR ledgers for timely payments and collections, and support internal and external audits with well-organized records.',
    ],
    toolsAndStandards: [
      'UAE VAT Filing & E-Invoicing',
      'UAE Corporate Tax',
      'MIS Reporting & Modeling',
      'Excel & Power Query',
      'Google Apps Script',
      'AP/AR & Bank Reconciliation',
    ],
  },
  {
    id: 'adnoc',
    logo: 'adnoc',
    role: 'Sales Specialist',
    organization: 'ADNOC Distribution',
    location: 'Dubai, UAE',
    region: 'UAE',
    period: 'May 2023 – Sep 2025',
    scopeNote: 'High-volume service station financial tracking, cash control, and fuel inventory reconciliation',
    highlights: [
      'Managed retail sales and financial tracking in a high-volume service station while consistently meeting performance targets.',
      'Prepared daily sales reports, shift reconciliations, and cash handling records to support audit readiness.',
      'Coordinated stock control, fuel inventory replenishment, and consumption reconciliations to minimize stock discrepancies.',
      'Worked with supply chain and logistics teams to reconcile operational expenses and product availability.',
      'Maintained full adherence to ADNOC safety guidelines and UAE compliance standards.',
    ],
    toolsAndStandards: [
      'Shift & Cash Reconciliations',
      'Fuel Inventory Control',
      'Audit Readiness',
      'Supply Chain Expense Tracking',
    ],
  },
  {
    id: 'iocl',
    logo: 'iocl',
    role: 'Accountant',
    organization: 'Indian Oil Corporation Limited',
    location: 'Kerala, India',
    region: 'India',
    period: 'Feb 2020 – Mar 2023',
    scopeNote: 'High-volume petroleum distribution accounting across Tankage, Custody and Delivery (TCD)',
    highlights: [
      'Handled accounting for a large petroleum distribution unit, processing high-volume transactions across Tankage, Custody and Delivery (TCD) operations.',
      'Prepared and submitted monthly, quarterly, and annual financial statements and MIS summaries in line with statutory requirements.',
      'Oversaw logistics cost accounting, inventory reconciliation, and expense tracking for fuel depot dispatch.',
      'Coordinated with statutory auditors during annual audits, achieving zero audit discrepancies for three consecutive years.',
    ],
    toolsAndStandards: [
      'TCD Operations Accounting',
      'Statutory & MIS Reporting',
      'Logistics Cost Accounting',
      'Annual Statutory Audits',
    ],
  },
  {
    id: 'finite',
    logo: 'finite',
    role: 'Accountant',
    organization: 'Finite Accounts Solutions',
    location: 'Mannarkkad, India',
    region: 'India',
    period: 'Jan 2019 – Feb 2020',
    scopeNote: 'Multi-client general ledger, statutory tax filings, payroll, and monthly financial reporting',
    highlights: [
      'Managed accounts payable, accounts receivable, and general ledger entries for multiple corporate clients.',
      'Prepared monthly, quarterly, and annual financial statements and P&L reports.',
      'Completed bank reconciliations, customer invoicing, and payroll processing accurately and on schedule.',
      'Prepared and filed local tax returns and supported financial planning.',
    ],
    toolsAndStandards: [
      'Multi-Client GL & AP/AR',
      'Bank Reconciliations',
      'Payroll & Invoicing',
      'GST & Local Tax Returns',
    ],
  },
];

export const COMPETENCY_GROUPS: CompetencyGroup[] = [
  {
    id: 'accounting',
    index: '01',
    title: 'Accounting & Reporting',
    category: 'accounting',
    summary: 'Full-cycle general ledger ownership from daily postings to audited annual statements.',
    items: [
      { label: 'Financial Accounting & Full-Cycle Bookkeeping' },
      { label: 'General Ledger Management & Chart of Accounts' },
      { label: 'Accounts Payable (AP) & Accounts Receivable (AR)' },
      { label: 'Bank Reconciliation & Discrepancy Resolution' },
      { label: 'Month-End and Year-End Closing' },
      { label: 'P&L, Balance Sheet & Cash Flow Preparation' },
      { label: 'Cash Management, Invoicing & WPS Payroll Processing' },
      { label: 'HR Payroll, EOSB Gratuity Accruals & Leave Tracking' },
      { label: 'Internal Controls & Audit-Ready Documentation' },
    ],
  },
  {
    id: 'mis-modeling',
    index: '02',
    title: 'Financial Analysis, Dashboards & Variance',
    category: 'modeling',
    summary: 'Executive KPI dashboards, budget-vs-actual variance bridges, and driver-based financial models.',
    items: [
      { label: 'Interactive Executive KPI & Board Dashboards' },
      { label: 'Budget vs. Actual & YoY Variance Analysis' },
      { label: 'Price / Volume / Mix Margin Decomposition' },
      { label: 'Profit Bridge (Waterfall) & Root-Cause Commentary' },
      { label: '3-Statement Financial & Rolling Cash Flow Modeling' },
      { label: 'Cost-Center Profitability & Working Capital (DSO/Aging)' },
    ],
  },
  {
    id: 'tax',
    index: '03',
    title: 'Tax & Regulatory Compliance',
    category: 'tax',
    summary:
      'UAE VAT filing and return reconciliation, UAE Corporate Tax compliance, e-invoicing data controls, and statutory audit coordination.',
    items: [
      { label: 'UAE VAT Filing, Compliance & Return Reconciliation' },
      { label: 'UAE Corporate Tax Compliance, Schedules & Filing Support' },
      { label: 'UAE E-Invoicing Readiness (TRNs, VAT Codes, Credit Notes)' },
      { label: 'GST Compliance (India) & Statutory Reporting' },
      { label: 'Internal and External Audit Support' },
      { label: 'Anti-Money Laundering (AML)' },
    ],
  },
  {
    id: 'automation',
    index: '04',
    title: 'Finance Automation & Optimization',
    category: 'automation',
    summary: 'Replacing manual spreadsheet prep with repeatable scripts, queries, and exception flags.',
    items: [
      { label: 'End-to-End Finance Workflow Automation' },
      { label: 'Automated Reconciliation & Transaction Matching' },
      { label: 'Pre-Submission Data Cleaning & Validation' },
      { label: 'Exception Reporting & Variance Flagging' },
      { label: 'Power Query Transformations & Google Apps Script' },
      { label: 'AI-Assisted Automation & Low-Code Utilities' },
    ],
  },
  {
    id: 'ifrs',
    index: '05',
    title: 'IFRS Key Standards',
    category: 'ifrs',
    summary: 'Practical application of international reporting standards in monthly and statutory closes.',
    items: [
      { label: 'IAS 1', detail: 'Presentation of Financial Statements' },
      { label: 'IAS 2', detail: 'Inventories & Stock Valuation' },
      { label: 'IAS 16', detail: 'Property, Plant and Equipment' },
      { label: 'IFRS 9', detail: 'Receivables & Expected Credit Loss (ECL)' },
      { label: 'IFRS 15', detail: 'Revenue from Contracts with Customers' },
      { label: 'IFRS 16', detail: 'Leases Accounting' },
    ],
  },
  {
    id: 'systems',
    index: '06',
    title: 'Systems & Technical Stack',
    category: 'systems',
    summary: 'ERP accounting suites paired with advanced spreadsheet engineering and BI tooling.',
    items: [
      { label: 'Advanced Excel & VBA', detail: 'Dynamic Dashboards, Slicers, XLOOKUP, Pivot Tables, Power Query & Macros' },
      { label: 'Google Workspace', detail: 'Google Sheets & Google Apps Script' },
      { label: 'ERP & Accounting', detail: 'Tally, Zoho Books, WINGS' },
      { label: 'BI & Dashboarding', detail: 'Oracle BI, Power Query Models & Automated Variance Packs' },
    ],
  },
  {
    id: 'soft-skills',
    index: '07',
    title: 'Professional & Soft Skills',
    category: 'soft-skills',
    summary: 'Clear executive communication, calm audit leadership, and cross-functional reliability.',
    items: [
      { label: 'Stakeholder & Management Communication', detail: 'Translating ledger figures into clear business commentary' },
      { label: 'Analytical Problem Solving', detail: 'Structured root-cause resolution for reconciliations and variances' },
      { label: 'Cross-Functional Collaboration', detail: 'Aligning operations, logistics, sales, and external auditors' },
      { label: 'Deadline Ownership & Discipline', detail: 'Consistent on-time month-end closes and statutory tax filings' },
      { label: 'Attention to Detail & Integrity', detail: 'Zero-discrepancy mindset across high-volume financial records' },
      { label: 'Multilingual Adaptability', detail: 'Seamless coordination across English, Arabic, Hindi & Malayalam teams' },
    ],
  },
];

export const SYSTEMS_MODEL_LAYERS: SystemsPipelineLayer[] = [
  {
    step: '01',
    title: 'ERP & Source Ledgers',
    tools: 'Tally · Zoho Books · WINGS · Bank Feeds',
    output: 'Raw GL trial balances, AP/AR sub-ledgers, payroll, and tax invoices',
  },
  {
    step: '02',
    title: 'Power Query & Script ETL',
    tools: 'Power Query · Google Apps Script · Validation Rules',
    output: 'Cleaned transactions, TRN & 5% VAT checks, and mapped cost centers',
  },
  {
    step: '03',
    title: '3-Statement & Tax Engine',
    tools: 'Dynamic Excel Models · IFRS & UAE CT Schedules',
    output: 'Linked P&L, cash flow forecast, VAT return tie-out, and 9% CT computation',
  },
  {
    step: '04',
    title: 'Executive MIS Output',
    tools: 'Oracle BI · Board MIS Packs · Variance Dashboards',
    output: 'Monthly management KPIs, margin drivers, DSO tracking, and audit trails',
  },
];

export const FINANCIAL_MODEL_SCENARIOS: FinancialModelScenario[] = [
  {
    id: 'base',
    label: 'Base Operating Plan',
    monthlyRevenueAed: 280000,
    grossMarginPct: 42,
    opexRatioPct: 24,
    receivableDays: 38,
    note: 'Steady UAE service & distribution run-rate with disciplined collection cycle.',
  },
  {
    id: 'growth',
    label: 'Expansion Case',
    monthlyRevenueAed: 410000,
    grossMarginPct: 45,
    opexRatioPct: 23,
    receivableDays: 44,
    note: 'Higher contract volume with operating leverage and working capital scaling.',
  },
  {
    id: 'conservative',
    label: 'Cost-Control Case',
    monthlyRevenueAed: 195000,
    grossMarginPct: 39,
    opexRatioPct: 25,
    receivableDays: 32,
    note: 'Tightened discretionary spend and faster receivables conversion to protect cash.',
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: '01',
    title: 'Invoice & TRN Ingestion',
    manual: 'Line-by-line spreadsheet typing and visual check of supplier TRN numbers and VAT rates.',
    automated: 'Power Query + Apps Script ingestion validates 15-digit UAE TRN format and tax codes automatically.',
    controlOutput: 'Flags missing TRNs or invalid tax codes before ledger posting.',
  },
  {
    step: '02',
    title: 'Bank & Ledger Matching',
    manual: 'Manual VLOOKUP passes across bank statements, AP/AR sub-ledgers, and cash registers.',
    automated: 'Automated reconciliation rules match settlement references and isolate unmatched timing differences.',
    controlOutput: 'Generates an exception-only review queue for rapid sign-off.',
  },
  {
    step: '03',
    title: 'VAT Filing, CT & MIS Tie-Out',
    manual: 'Ad-hoc end-of-quarter tie-out between credit notes, tax invoices, and general ledger VAT control.',
    automated: 'Continuous reconciliation cross-checks e-invoice output, VAT return schedules, and Corporate Tax ledgers.',
    controlOutput: 'Audit-ready VAT filing & MIS pack aligned to P&L and Balance Sheet.',
  },
];

export const SAMPLE_INVOICES: SampleInvoice[] = [
  {
    id: 'inv-valid',
    invoiceNo: 'INV-2026-0418',
    vendorName: 'Al Noor Logistics LLC',
    trn: '100482917300003',
    supplyDate: '2026-11-18',
    docType: 'Standard Tax Invoice',
    netAmountAed: 14500.0,
    vatRatePct: 5,
    declaredVatAed: 725.0,
    scenarioLabel: 'Compliant Tax Invoice',
  },
  {
    id: 'inv-trn-error',
    invoiceNo: 'INV-2026-0419',
    vendorName: 'Gulf Fleet Maintenance',
    trn: '1004829173',
    supplyDate: '2026-11-21',
    docType: 'Standard Tax Invoice',
    netAmountAed: 6800.0,
    vatRatePct: 5,
    declaredVatAed: 340.0,
    scenarioLabel: 'Invalid 10-Digit TRN',
  },
  {
    id: 'inv-vat-mismatch',
    invoiceNo: 'INV-2026-0422',
    vendorName: 'Emirates Industrial Supply',
    trn: '100291847500003',
    supplyDate: '2026-11-24',
    docType: 'Standard Tax Invoice',
    netAmountAed: 9200.0,
    vatRatePct: 5,
    declaredVatAed: 410.0,
    scenarioLabel: '5% VAT Calculation Variance',
  },
  {
    id: 'inv-credit-note',
    invoiceNo: 'CN-2026-0084',
    vendorName: 'Al Noor Logistics LLC',
    trn: '100482917300003',
    supplyDate: '2026-11-27',
    docType: 'Credit Note',
    netAmountAed: 1200.0,
    vatRatePct: 5,
    declaredVatAed: 60.0,
    linkedInvoiceNo: '',
    scenarioLabel: 'Unlinked Credit Note Reference',
  },
];

export const EDUCATION_ITEMS = [
  {
    degree: 'Bachelor of Commerce (BCom), Accounting and Finance',
    institution: 'University of Calicut, Kerala, India',
    period: '2016 – 2019',
  },
  {
    degree: 'Higher Secondary, Commerce',
    institution: 'Kerala Board of Public Examination',
    period: '2014 – 2016',
  },
];

export const CERTIFICATIONS: { title: string; status?: string; note: string }[] = [
  {
    title: 'Anti-Money Laundering (AML)',
    note: 'Regulatory compliance, financial crime prevention, and transaction scrutiny.',
  },
  {
    title: 'Certificate Programme in Logistics Management',
    status: 'Completed',
    note: 'Supply chain cost control, depot dispatch, and inventory governance.',
  },
  {
    title: 'CMA (USA) — Certified Management Accountant',
    status: 'In Progress',
    note: 'Financial planning, performance analytics, internal controls, and decision analysis.',
  },
];

export const LANGUAGES = [
  { name: 'Malayalam', level: 'Native' },
  { name: 'English', level: 'Full Professional' },
  { name: 'Hindi', level: 'Professional Working' },
  { name: 'Arabic', level: 'Professional Working' },
];
