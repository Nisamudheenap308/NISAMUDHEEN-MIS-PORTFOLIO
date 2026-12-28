import { useMemo, useState } from 'react';
import { AnimatedAed, SlidingTabBar } from './MotionPrimitives';

/* ============================================================================
   TYPES & ILLUSTRATIVE MULTI-PERIOD, MULTI-DIVISION DATASET
   ============================================================================ */

type PeriodId = 'fy26' | 'q4' | 'q3' | 'q2';
type CompareMode = 'budget' | 'py';
type DivisionId = 'all' | 'commercial' | 'distribution' | 'amc';
type VarianceFilter = 'all' | 'favorable' | 'unfavorable' | 'material';
type AccountCategory = 'revenue' | 'cogs' | 'opex';
type CategoryFilter = 'all' | AccountCategory;
type SortKey = 'code' | 'actual' | 'baseline' | 'profitImpact' | 'variancePct';
type SortDir = 'asc' | 'desc';

interface VarianceAccountLine {
  id: string;
  code: string;
  account: string;
  category: AccountCategory;
  actual: number;
  budget: number;
  py: number;
  driver: string;
  rootCause: string;
  action: string;
  forecastNote: string;
}

interface MonthlyPoint {
  month: string;
  actualRev: number;
  budgetRev: number;
  pyRev: number;
  actualOp: number;
  budgetOp: number;
  pyOp: number;
}

interface ComputedVarianceRow extends VarianceAccountLine {
  baseline: number;
  variance: number;
  variancePct: number;
  profitImpact: number;
  favorable: boolean;
  material: boolean;
}

interface BridgeStep {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  start: number;
  end: number;
  kind: 'total' | 'favorable' | 'unfavorable';
  note: string;
}

const DIVISION_META: Record<
  DivisionId,
  { label: string; revScale: number; costBias: number; mixNote: string }
> = {
  all: {
    label: 'All Divisions',
    revScale: 1,
    costBias: 1,
    mixNote: 'Consolidated view across Commercial Projects, Distribution & Fleet, and AMC & Services.',
  },
  commercial: {
    label: 'Commercial Projects',
    revScale: 0.44,
    costBias: 0.985,
    mixNote: 'Higher-ticket contracting revenue with milestone billing and stronger gross margin.',
  },
  distribution: {
    label: 'Distribution & Fleet',
    revScale: 0.34,
    costBias: 1.03,
    mixNote: 'Volume-driven supply operations sensitive to fuel, freight, and warehouse utilization.',
  },
  amc: {
    label: 'AMC & Services',
    revScale: 0.22,
    costBias: 0.96,
    mixNote: 'Recurring maintenance contracts delivering predictable cash conversion and stable OpEx.',
  },
};

const PERIOD_META: Record<
  PeriodId,
  { label: string; scale: number; months: string[]; varianceTilt: number }
> = {
  fy26: {
    label: 'FY 2026 YTD',
    scale: 1,
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    varianceTilt: 1,
  },
  q4: {
    label: 'Q4 2026',
    scale: 0.29,
    months: ['Oct', 'Nov', 'Dec'],
    varianceTilt: 1.18,
  },
  q3: {
    label: 'Q3 2026',
    scale: 0.25,
    months: ['Jul', 'Aug', 'Sep'],
    varianceTilt: 0.92,
  },
  q2: {
    label: 'Q2 2026',
    scale: 0.24,
    months: ['Apr', 'May', 'Jun'],
    varianceTilt: 0.86,
  },
};

const BASE_ACCOUNTS: VarianceAccountLine[] = [
  {
    id: 'rev-core',
    code: '4010',
    account: 'Product & Contract Revenue',
    category: 'revenue',
    actual: 8640000,
    budget: 8100000,
    py: 7680000,
    driver: 'Volume expansion (+6.7% vs. Budget)',
    rootCause:
      'Two commercial supply contracts closed ahead of plan in Q3–Q4 alongside stronger repeat order frequency across key UAE accounts.',
    action:
      'Lock Q1 replenishment schedules with procurement to sustain delivery lead times without spot-freight surcharges.',
    forecastNote:
      'Run-rate supports lifting FY 2027 rolling revenue forecast by +4.5% assuming current backlog conversion.',
  },
  {
    id: 'rev-amc',
    code: '4025',
    account: 'Service & AMC Retainers',
    category: 'revenue',
    actual: 2860000,
    budget: 2720000,
    py: 2490000,
    driver: 'Renewal retention & pricing mix',
    rootCause:
      'Annual maintenance contract renewals reached 94% retention, with tiered SLA upgrades improving blended contract realization.',
    action:
      'Prioritize multi-year renewal offers 60 days ahead of expiry to protect recurring gross profit.',
    forecastNote:
      'Deferred revenue schedule secures 72% of Q1 2027 baseline service billing prior to new sales.',
  },
  {
    id: 'rev-spot',
    code: '4090',
    account: 'Discounts, Rebates & Credits',
    category: 'revenue',
    actual: -290000,
    budget: -240000,
    py: -215000,
    driver: 'Unfavorable promotional rebates',
    rootCause:
      'End-of-quarter volume rebates exceeded budget allowances by AED 50k to close delayed enterprise orders before cutoff.',
    action:
      'Introduce CFO sign-off threshold for discretionary discounts above 3% of gross invoice value.',
    forecastNote:
      'Tightening rebate governance restores ~45 bps of net revenue margin over the next two quarters.',
  },
  {
    id: 'cogs-mat',
    code: '5110',
    account: 'Direct Materials & Inventory Cost',
    category: 'cogs',
    actual: 4580000,
    budget: 4320000,
    py: 4110000,
    driver: 'Volume growth + supplier price drift',
    rootCause:
      'Higher revenue volume drove most of the spend increase; unit purchase cost rose 1.8% on imported components due to supplier revision.',
    action:
      'Consolidate top 12 SKUs into quarterly blanket POs and benchmark secondary GCC vendors before Q2.',
    forecastNote:
      'Contractual price caps can recover ~AED 95k annualized direct margin if executed by month-end.',
  },
  {
    id: 'cogs-freight',
    code: '5240',
    account: 'Freight, Customs & Depot Dispatch',
    category: 'cogs',
    actual: 815000,
    budget: 710000,
    py: 685000,
    driver: 'Unfavorable (+14.8% spot shipping)',
    rootCause:
      'Urgent air-freight consignments during peak project handovers pushed logistics cost above the budgeted land-freight assumption.',
    action:
      'Add a 10-day reorder safety buffer in ERP planning and enforce weekly freight-to-sales KPI tracking.',
    forecastNote:
      'Returning air-freight mix below 8% normalizes dispatch cost to 6.8% of net revenue.',
  },
  {
    id: 'cogs-labor',
    code: '5320',
    account: 'Direct Site Labor & Installation',
    category: 'cogs',
    actual: 1090000,
    budget: 1125000,
    py: 1060000,
    driver: 'Favorable crew utilization',
    rootCause:
      'Improved scheduling and reduced rework hours lowered overtime billing by 3.1% despite higher delivery volume.',
    action:
      'Standardize technician dispatch templates across regional hubs to preserve productivity gains.',
    forecastNote:
      'Direct labor efficiency tracks 30 bps ahead of annual plan entering next fiscal year.',
  },
  {
    id: 'opex-payroll',
    code: '6110',
    account: 'Salaries, Benefits & Staff Costs',
    category: 'opex',
    actual: 1580000,
    budget: 1560000,
    py: 1470000,
    driver: 'Minor hiring timing variance (+1.3%)',
    rootCause:
      'Full-quarter onboarding of an operations coordinator slightly offset delayed backfills in administrative roles.',
    action:
      'Reconcile headcount forecast monthly against approved hiring requisitions and leave accruals.',
    forecastNote:
      'Expected to stay within ±1.5% tolerance with no structural payroll overrun.',
  },
  {
    id: 'opex-rent',
    code: '6220',
    account: 'Facilities, Lease & Utilities',
    category: 'opex',
    actual: 525000,
    budget: 540000,
    py: 515000,
    driver: 'Favorable utility & lease savings',
    rootCause:
      'Negotiated warehouse lease renewal held base rent flat while energy optimization trimmed summer cooling spend.',
    action:
      'Maintain quarterly meter-vs-budget variance tracking across depot facilities.',
    forecastNote:
      'Fixed lease commitment locks 92% of FY 2027 occupancy cost under IFRS 16 schedule.',
  },
  {
    id: 'opex-it',
    code: '6340',
    account: 'ERP, Software & Automation Tools',
    category: 'opex',
    actual: 205000,
    budget: 235000,
    py: 185000,
    driver: 'Favorable (-12.8% license cleanup)',
    rootCause:
      'Consolidated duplicate reporting subscriptions after migrating recurring MIS prep to Power Query and automated sheets.',
    action:
      'Reinvest part of the savings into dashboard data governance and automated AP exception alerts.',
    forecastNote:
      'Sustained annual software savings of AED 30k+ with faster month-end close.',
  },
  {
    id: 'opex-mkt',
    code: '6450',
    account: 'Sales, Marketing & Travel',
    category: 'opex',
    actual: 348000,
    budget: 295000,
    py: 268000,
    driver: 'Unfavorable (+18.0% event overrun)',
    rootCause:
      'Unbudgeted trade exhibition participation and regional client travel elevated commercial spend above Q3–Q4 allocation.',
    action:
      'Require ROI tracking sheet linking event spend to qualified pipeline before releasing H1 budgets.',
    forecastNote:
      'Pipeline conversion should offset incremental acquisition cost within two quarters.',
  },
  {
    id: 'opex-prof',
    code: '6530',
    account: 'Audit, Tax & Professional Fees',
    category: 'opex',
    actual: 162000,
    budget: 175000,
    py: 158000,
    driver: 'Favorable (-7.4% audit readiness)',
    rootCause:
      'Structured reconciliation packs and pre-validated VAT/CT schedules reduced external audit overruns and advisory hours.',
    action:
      'Continue continuous quarterly close tie-outs to keep external audit requests minimal.',
    forecastNote:
      'External fee run-rate projected stable at AED 160k–168k for the next cycle.',
  },
];

const MONTHLY_BASE: MonthlyPoint[] = [
  { month: 'Jan', actualRev: 820, budgetRev: 800, pyRev: 750, actualOp: 138, budgetOp: 132, pyOp: 112 },
  { month: 'Feb', actualRev: 855, budgetRev: 825, pyRev: 775, actualOp: 146, budgetOp: 138, pyOp: 118 },
  { month: 'Mar', actualRev: 910, budgetRev: 870, pyRev: 810, actualOp: 162, budgetOp: 149, pyOp: 126 },
  { month: 'Apr', actualRev: 880, budgetRev: 850, pyRev: 795, actualOp: 151, budgetOp: 144, pyOp: 121 },
  { month: 'May', actualRev: 935, budgetRev: 890, pyRev: 830, actualOp: 168, budgetOp: 153, pyOp: 132 },
  { month: 'Jun', actualRev: 960, budgetRev: 910, pyRev: 855, actualOp: 174, budgetOp: 158, pyOp: 136 },
  { month: 'Jul', actualRev: 905, budgetRev: 880, pyRev: 820, actualOp: 154, budgetOp: 148, pyOp: 125 },
  { month: 'Aug', actualRev: 925, budgetRev: 895, pyRev: 840, actualOp: 160, budgetOp: 152, pyOp: 129 },
  { month: 'Sep', actualRev: 985, budgetRev: 930, pyRev: 875, actualOp: 179, budgetOp: 163, pyOp: 141 },
  { month: 'Oct', actualRev: 965, budgetRev: 920, pyRev: 865, actualOp: 171, budgetOp: 160, pyOp: 138 },
  { month: 'Nov', actualRev: 990, budgetRev: 935, pyRev: 880, actualOp: 180, budgetOp: 164, pyOp: 142 },
  { month: 'Dec', actualRev: 980, budgetRev: 875, pyRev: 860, actualOp: 122, budgetOp: 160, pyOp: 129 },
];

const DASHBOARD_PILLARS = [
  {
    index: '01',
    title: 'Data Modeling & ETL',
    tools: 'Power Query · Excel · Google Apps Script',
    detail:
      'Clean raw ERP exports (Tally, Zoho, WINGS) into normalized fact and dimension tables with automated TRN, cost-center, and period mapping.',
  },
  {
    index: '02',
    title: 'Executive KPI Dashboards',
    tools: 'Interactive Excel · Oracle BI · Drill-Down Slicers',
    detail:
      'Design decision-first management screens linking revenue run-rate, gross margin, EBITDA, AR aging, and DSO conversion on a single view.',
  },
  {
    index: '03',
    title: 'Variance & FP&A Discipline',
    tools: 'Price / Volume / Mix · Profit Bridges · Rolling Forecast',
    detail:
      'Isolate operational drivers behind every budget miss or beat with structured root-cause commentary and concrete corrective actions.',
  },
];

/* ============================================================================
   HELPERS
   ============================================================================ */

function round0(n: number): number {
  return Math.round(n);
}

function formatAedCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}AED ${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}AED ${Math.round(abs / 1_000).toLocaleString('en-AE')}k`;
  }
  return `${sign}AED ${Math.round(abs).toLocaleString('en-AE')}`;
}

function formatAedWhole(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-AE', {
    maximumFractionDigits: 0,
  }).format(Math.round(abs));
  return amount < 0 ? `-AED ${formatted}` : `AED ${formatted}`;
}

function formatSignedAed(amount: number): string {
  if (Math.round(amount) === 0) return 'AED 0';
  return amount > 0 ? `+${formatAedWhole(amount)}` : formatAedWhole(amount);
}

function csvCell(val: string | number): string {
  const str = String(val);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/* ============================================================================
   COMPONENT
   ============================================================================ */

export default function AnalyticsDashboard() {
  const [period, setPeriod] = useState<PeriodId>('fy26');
  const [compareMode, setCompareMode] = useState<CompareMode>('budget');
  const [division, setDivision] = useState<DivisionId>('all');
  const [varianceFilter, setVarianceFilter] = useState<VarianceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('profitImpact');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRowId, setSelectedRowId] = useState<string>('cogs-freight');
  const [activeBridgeId, setActiveBridgeId] = useState<string>('cogs-var');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string>('');

  const compareLabel = compareMode === 'budget' ? 'Budget' : 'Prior Year';

  /* --- Compute filtered, scaled P&L variance ledger --- */
  const modelData = useMemo(() => {
    const pMeta = PERIOD_META[period];
    const dMeta = DIVISION_META[division];
    const scale = pMeta.scale * dMeta.revScale;

    const rows: ComputedVarianceRow[] = BASE_ACCOUNTS.map((item) => {
      const budget = round0(item.budget * scale);
      const py = round0(item.py * scale);
      const baseline = compareMode === 'budget' ? budget : py;
      const rawActual =
        item.category === 'revenue'
          ? item.actual * scale
          : item.actual * scale * dMeta.costBias;
      // Apply gentle period tilt strictly to variance delta so Q2/Q3/Q4 tell distinct stories
      const adjustedActual = round0(baseline + (rawActual - baseline) * pMeta.varianceTilt);

      const variance = adjustedActual - baseline;
      const absBase = Math.max(Math.abs(baseline), 1);
      const variancePct = (variance / absBase) * 100;
      const profitImpact = item.category === 'revenue' ? variance : -variance;
      const favorable = profitImpact >= 0;
      const material = Math.abs(variancePct) >= 5;

      return {
        ...item,
        actual: adjustedActual,
        budget,
        py,
        baseline,
        variance,
        variancePct,
        profitImpact,
        favorable,
        material,
      };
    });

    const sumCat = (cat: AccountCategory, key: 'actual' | 'baseline') =>
      rows.filter((r) => r.category === cat).reduce((s, r) => s + r[key], 0);

    const actualRev = sumCat('revenue', 'actual');
    const baseRev = sumCat('revenue', 'baseline');
    const actualCogs = sumCat('cogs', 'actual');
    const baseCogs = sumCat('cogs', 'baseline');
    const actualOpex = sumCat('opex', 'actual');
    const baseOpex = sumCat('opex', 'baseline');

    const actualGp = actualRev - actualCogs;
    const baseGp = baseRev - baseCogs;
    const actualOp = actualGp - actualOpex;
    const baseOp = baseGp - baseOpex;

    const actualGmPct = actualRev > 0 ? (actualGp / actualRev) * 100 : 0;
    const baseGmPct = baseRev > 0 ? (baseGp / baseRev) * 100 : 0;
    const gmDeltaBps = Math.round((actualGmPct - baseGmPct) * 100);

    const actualOpPct = actualRev > 0 ? (actualOp / actualRev) * 100 : 0;
    const baseOpPct = baseRev > 0 ? (baseOp / baseRev) * 100 : 0;
    const opMarginDeltaBps = Math.round((actualOpPct - baseOpPct) * 100);

    const opexRatioPct = actualRev > 0 ? (actualOpex / actualRev) * 100 : 0;
    const baseOpexRatioPct = baseRev > 0 ? (baseOpex / baseRev) * 100 : 0;

    // Profit Bridge Decomposition (Baseline Op Profit -> Actual Op Profit)
    const revTotalVar = actualRev - baseRev;
    // Split revenue variance cleanly into core volume vs pricing/rebate mix
    const rebateRow = rows.find((r) => r.id === 'rev-spot');
    const mixPriceVar = rebateRow ? rebateRow.profitImpact : 0;
    const revVolumeVar = revTotalVar - mixPriceVar;
    const cogsVar = -(actualCogs - baseCogs);
    const opexVar = -(actualOpex - baseOpex);

    let running = baseOp;
    const stepBase: BridgeStep = {
      id: 'base-op',
      label: `${compareLabel} Operating Profit`,
      shortLabel: compareMode === 'budget' ? 'Budget OP' : 'PY OP',
      value: baseOp,
      start: 0,
      end: baseOp,
      kind: 'total',
      note: `Starting baseline before period variance adjustments (${formatAedWhole(baseOp)}).`,
    };

    const stepVol: BridgeStep = {
      id: 'rev-vol',
      label: 'Volume & Contract Growth',
      shortLabel: 'Volume',
      value: revVolumeVar,
      start: running,
      end: (running += revVolumeVar),
      kind: revVolumeVar >= 0 ? 'favorable' : 'unfavorable',
      note: `Core product and AMC contract sales contributed ${formatSignedAed(revVolumeVar)} to operating profit vs. ${compareLabel}.`,
    };

    const stepMix: BridgeStep = {
      id: 'price-mix',
      label: 'Rebates & Pricing Mix',
      shortLabel: 'Price/Mix',
      value: mixPriceVar,
      start: running,
      end: (running += mixPriceVar),
      kind: mixPriceVar >= 0 ? 'favorable' : 'unfavorable',
      note: `Commercial rebates and credit allowances impacted net revenue realization by ${formatSignedAed(mixPriceVar)}.`,
    };

    const stepCogs: BridgeStep = {
      id: 'cogs-var',
      label: 'Direct Cost & Freight Variance',
      shortLabel: 'Direct Cost',
      value: cogsVar,
      start: running,
      end: (running += cogsVar),
      kind: cogsVar >= 0 ? 'favorable' : 'unfavorable',
      note: `Materials, spot air-freight, and site labor combined for ${formatSignedAed(cogsVar)} profit impact.`,
    };

    const stepOpex: BridgeStep = {
      id: 'opex-var',
      label: 'Operating Expense Variance',
      shortLabel: 'OpEx',
      value: opexVar,
      start: running,
      end: (running += opexVar),
      kind: opexVar >= 0 ? 'favorable' : 'unfavorable',
      note: `Overheads (payroll, facilities, software savings, marketing) netted ${formatSignedAed(opexVar)} vs. ${compareLabel}.`,
    };

    const stepActual: BridgeStep = {
      id: 'actual-op',
      label: 'Actual Operating Profit',
      shortLabel: 'Actual OP',
      value: actualOp,
      start: 0,
      end: actualOp,
      kind: 'total',
      note: `Ending operating profit of ${formatAedWhole(actualOp)} (${actualOpPct.toFixed(1)}% margin, ${formatSignedAed(actualOp - baseOp)} vs. ${compareLabel}).`,
    };

    const bridgeSteps = [stepBase, stepVol, stepMix, stepCogs, stepOpex, stepActual];

    // Monthly trend series for selected period & division
    const monthPoints = MONTHLY_BASE.filter((m) => pMeta.months.includes(m.month)).map((m) => {
      const baselineRev = (compareMode === 'budget' ? m.budgetRev : m.pyRev) * dMeta.revScale * 1000;
      const actualMonthRev = m.actualRev * dMeta.revScale * 1000;
      const baselineOp = (compareMode === 'budget' ? m.budgetOp : m.pyOp) * dMeta.revScale * 1000;
      const actualMonthOp = (m.actualOp / dMeta.costBias) * dMeta.revScale * 1000;
      const marginPct = actualMonthRev > 0 ? (actualMonthOp / actualMonthRev) * 100 : 0;
      return {
        month: m.month,
        actualRev: round0(actualMonthRev),
        baselineRev: round0(baselineRev),
        actualOp: round0(actualMonthOp),
        baselineOp: round0(baselineOp),
        marginPct,
      };
    });

    return {
      rows,
      actualRev,
      baseRev,
      actualGp,
      baseGp,
      actualOp,
      baseOp,
      actualGmPct,
      gmDeltaBps,
      actualOpPct,
      opMarginDeltaBps,
      opexRatioPct,
      baseOpexRatioPct,
      bridgeSteps,
      monthPoints,
      favCount: rows.filter((r) => r.favorable).length,
      unfavCount: rows.filter((r) => !r.favorable).length,
      materialCount: rows.filter((r) => r.material).length,
    };
  }, [period, compareMode, division, compareLabel]);

  /* --- Division Profitability Snapshot (clickable executive cards) --- */
  const divisionSnapshots = useMemo(() => {
    const pMeta = PERIOD_META[period];
    const divIds: Exclude<DivisionId, 'all'>[] = ['commercial', 'distribution', 'amc'];
    return divIds.map((id) => {
      const dMeta = DIVISION_META[id];
      const sc = pMeta.scale * dMeta.revScale;
      const rev = BASE_ACCOUNTS.filter((a) => a.category === 'revenue').reduce(
        (s, a) => s + a.actual * sc,
        0
      );
      const cogs = BASE_ACCOUNTS.filter((a) => a.category === 'cogs').reduce(
        (s, a) => s + a.actual * sc * dMeta.costBias,
        0
      );
      const opex = BASE_ACCOUNTS.filter((a) => a.category === 'opex').reduce(
        (s, a) => s + a.actual * sc * dMeta.costBias,
        0
      );
      const gp = rev - cogs;
      const op = gp - opex;
      return {
        id,
        label: dMeta.label,
        sharePct: dMeta.revScale * 100,
        rev,
        gmPct: rev > 0 ? (gp / rev) * 100 : 0,
        opPct: rev > 0 ? (op / rev) * 100 : 0,
      };
    });
  }, [period]);

  /* --- Filtered & sorted table rows --- */
  const visibleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = modelData.rows.filter((row) => {
      if (categoryFilter !== 'all' && row.category !== categoryFilter) return false;
      if (varianceFilter === 'favorable' && !row.favorable) return false;
      if (varianceFilter === 'unfavorable' && row.favorable) return false;
      if (varianceFilter === 'material' && !row.material) return false;
      if (q) {
        return (
          row.account.toLowerCase().includes(q) ||
          row.code.toLowerCase().includes(q) ||
          row.driver.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === 'code') return a.code.localeCompare(b.code) * dir;
      return (a[sortKey] - b[sortKey]) * dir;
    });
  }, [modelData.rows, categoryFilter, varianceFilter, searchQuery, sortKey, sortDir]);

  const maxAbsImpact = useMemo(() => {
    return Math.max(...modelData.rows.map((r) => Math.abs(r.profitImpact)), 1);
  }, [modelData.rows]);

  const handleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(nextKey);
      setSortDir(nextKey === 'code' ? 'asc' : 'desc');
    }
  };

  const renderSortMark = (key: SortKey) => {
    if (sortKey !== key) return <span className="sort-mark is-idle">↕</span>;
    return <span className="sort-mark">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const activeRow = useMemo(() => {
    return (
      visibleRows.find((r) => r.id === selectedRowId) ??
      modelData.rows.find((r) => r.id === selectedRowId) ??
      modelData.rows[0]
    );
  }, [visibleRows, modelData.rows, selectedRowId]);

  const activeBridgeStep = useMemo(() => {
    return (
      modelData.bridgeSteps.find((s) => s.id === activeBridgeId) ??
      modelData.bridgeSteps[modelData.bridgeSteps.length - 1]
    );
  }, [modelData.bridgeSteps, activeBridgeId]);

  const activeMonthPoint = useMemo(() => {
    if (!hoveredMonth) {
      return modelData.monthPoints[modelData.monthPoints.length - 1];
    }
    return (
      modelData.monthPoints.find((m) => m.month === hoveredMonth) ??
      modelData.monthPoints[modelData.monthPoints.length - 1]
    );
  }, [hoveredMonth, modelData.monthPoints]);

  /* --- Real CSV Download handler --- */
  const handleExportCsv = () => {
    const headers = [
      'GL Code',
      'Account',
      'Category',
      `Actual (${PERIOD_META[period].label})`,
      `${compareLabel} (${PERIOD_META[period].label})`,
      'Variance (AED)',
      'Variance (%)',
      'Profit Impact',
      'Key Driver',
    ];
    const lines = [
      headers.map(csvCell).join(','),
      ...visibleRows.map((r) =>
        [
          r.code,
          r.account,
          r.category.toUpperCase(),
          r.actual,
          r.baseline,
          r.variance,
          `${r.variancePct.toFixed(1)}%`,
          r.favorable ? 'Favorable' : 'Unfavorable',
          r.driver,
        ]
          .map(csvCell)
          .join(',')
      ),
    ];

    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `variance_analysis_${period}_${division}_vs_${compareMode}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
      setExportNotice(`Exported ${visibleRows.length} rows to CSV.`);
      window.setTimeout(() => setExportNotice(''), 2800);
    } catch {
      setExportNotice('Export unavailable in this browser context.');
    }
  };

  /* --- Chart SVG geometry helpers --- */
  const wfWidth = 600;
  const wfHeight = 250;
  const wfPad = { top: 28, right: 16, bottom: 42, left: 66 };
  const wfPlotW = wfWidth - wfPad.left - wfPad.right;
  const wfPlotH = wfHeight - wfPad.top - wfPad.bottom;

  const wfValues = modelData.bridgeSteps.flatMap((s) => [s.start, s.end, 0]);
  const wfMax = Math.max(...wfValues, 1) * 1.12;
  const wfMin = Math.min(...wfValues, 0);
  const wfSpan = Math.max(wfMax - wfMin, 1);
  const wfY = (v: number) => wfPad.top + wfPlotH - ((v - wfMin) / wfSpan) * wfPlotH;
  const wfZeroY = wfY(0);

  const wfSlotW = wfPlotW / modelData.bridgeSteps.length;
  const wfBarW = Math.min(54, wfSlotW * 0.62);

  // Trend combo chart geometry
  const trWidth = 600;
  const trHeight = 250;
  const trPad = { top: 28, right: 44, bottom: 42, left: 58 };
  const trPlotW = trWidth - trPad.left - trPad.right;
  const trPlotH = trHeight - trPad.top - trPad.bottom;

  const trMaxRev = Math.max(
    ...modelData.monthPoints.flatMap((m) => [m.actualRev, m.baselineRev]),
    1
  ) * 1.16;
  const trYRev = (v: number) => trPad.top + trPlotH - (v / trMaxRev) * trPlotH;

  const trMargins = modelData.monthPoints.map((m) => m.marginPct);
  const trMinM = Math.max(0, Math.floor(Math.min(...trMargins) - 4));
  const trMaxM = Math.ceil(Math.max(...trMargins) + 4);
  const trMSpan = Math.max(trMaxM - trMinM, 1);
  const trYM = (m: number) => trPad.top + trPlotH - ((m - trMinM) / trMSpan) * trPlotH;

  const trSlotW = trPlotW / Math.max(modelData.monthPoints.length, 1);
  const trPairW = Math.min(46, trSlotW * 0.68);
  const trSingleW = (trPairW - 4) / 2;

  const marginPolyline = modelData.monthPoints
    .map((pt, i) => `${trPad.left + i * trSlotW + trSlotW / 2},${trYM(pt.marginPct).toFixed(1)}`)
    .join(' ');

  const avgMarginPct =
    modelData.monthPoints.reduce((s, m) => s + m.marginPct, 0) /
    Math.max(modelData.monthPoints.length, 1);

  // Subtle KPI micro-sparkline path generator
  const buildSparkPath = (values: number[], w = 86, h = 24) => {
    if (values.length < 2) return '';
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(max - min, 1);
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * w;
        const y = h - 3 - ((v - min) / span) * (h - 6);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const revSpark = buildSparkPath(modelData.monthPoints.map((m) => m.actualRev));
  const opSpark = buildSparkPath(modelData.monthPoints.map((m) => m.actualOp));

  return (
    <section id="analytics" className="section-block">
      <div className="container">
        <div className="section-header-row">
          <div>
            <p className="section-kicker">02. Financial Analysis &amp; BI Dashboards</p>
            <h2 className="section-title">
              Executive Dashboard &amp; Variance Analysis Studio
            </h2>
            <p className="section-lead">
              An interactive FP&amp;A workspace demonstrating how I translate raw accounting
              ledgers into executive dashboards, profit-bridge waterfalls, and actionable
              budget-vs-actual variance commentary.
            </p>
          </div>

          <div className="analytics-export-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={handleExportCsv}
            >
              Export Variance CSV
            </button>
            {exportNotice ? (
              <span className="analytics-export-note" role="status">
                {exportNotice}
              </span>
            ) : null}
          </div>
        </div>

        {/* Interactive Slicer Toolbar */}
        <div className="analytics-toolbar" aria-label="Dashboard filters">
          <div className="analytics-slicer-group">
            <span className="analytics-slicer-label">Period</span>
            <SlidingTabBar
              ariaLabel="Reporting period"
              value={period}
              onChange={setPeriod}
              options={[
                { id: 'fy26', label: 'FY 2026 YTD' },
                { id: 'q4', label: 'Q4' },
                { id: 'q3', label: 'Q3' },
                { id: 'q2', label: 'Q2' },
              ]}
            />
          </div>

          <div className="analytics-slicer-group">
            <span className="analytics-slicer-label">Compare Against</span>
            <SlidingTabBar
              ariaLabel="Comparison baseline"
              value={compareMode}
              onChange={setCompareMode}
              options={[
                { id: 'budget', label: 'vs. Budget' },
                { id: 'py', label: 'vs. Prior Year' },
              ]}
            />
          </div>

          <div className="analytics-slicer-group">
            <label htmlFor="analytics-division" className="analytics-slicer-label">
              Business Unit
            </label>
            <select
              id="analytics-division"
              className="form-input analytics-select"
              value={division}
              onChange={(e) => setDivision(e.target.value as DivisionId)}
            >
              {(Object.keys(DIVISION_META) as DivisionId[]).map((id) => (
                <option key={id} value={id}>
                  {DIVISION_META[id].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="analytics-context-note">
          Showing <strong>{PERIOD_META[period].label}</strong> ·{' '}
          <strong>{DIVISION_META[division].label}</strong> vs.{' '}
          <strong>{compareLabel}</strong> — {DIVISION_META[division].mixNote}
        </p>

        {/* Executive KPI Strip with Micro-Sparklines */}
        <div className="analytics-kpi-grid" data-reveal="">
          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <div className="kpi-head-line">
              <span className="suite-kpi-label">Net Revenue (Actual)</span>
              {revSpark ? (
                <svg className="kpi-sparkline" viewBox="0 0 86 24" aria-hidden="true">
                  <polyline points={revSpark} fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
            <AnimatedAed
              value={modelData.actualRev}
              decimals={false}
              className="analytics-kpi-val"
            />
            <span
              className={`analytics-delta tabular ${
                modelData.actualRev >= modelData.baseRev ? 'delta-fav' : 'delta-unfav'
              }`}
            >
              {modelData.actualRev >= modelData.baseRev ? 'Favorable ' : 'Unfavorable '}
              {formatSignedAed(modelData.actualRev - modelData.baseRev)} (
              {(((modelData.actualRev - modelData.baseRev) / Math.max(modelData.baseRev, 1)) * 100).toFixed(1)}
              %)
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">Gross Profit &amp; Margin</span>
            <AnimatedAed
              value={modelData.actualGp}
              decimals={false}
              className="analytics-kpi-val"
            />
            <span
              className={`analytics-delta tabular ${
                modelData.gmDeltaBps >= 0 ? 'delta-fav' : 'delta-unfav'
              }`}
            >
              {modelData.actualGmPct.toFixed(1)}% GM ·{' '}
              {modelData.gmDeltaBps >= 0 ? '+' : ''}
              {modelData.gmDeltaBps} bps vs. {compareLabel}
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <div className="kpi-head-line">
              <span className="suite-kpi-label">Operating Profit (EBIT)</span>
              {opSpark ? (
                <svg className="kpi-sparkline" viewBox="0 0 86 24" aria-hidden="true">
                  <polyline points={opSpark} fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
            <AnimatedAed
              value={modelData.actualOp}
              decimals={false}
              className="analytics-kpi-val suite-kpi-val-gold"
            />
            <span
              className={`analytics-delta tabular ${
                modelData.actualOp >= modelData.baseOp ? 'delta-fav' : 'delta-unfav'
              }`}
            >
              {modelData.actualOp >= modelData.baseOp ? 'Favorable ' : 'Unfavorable '}
              {formatSignedAed(modelData.actualOp - modelData.baseOp)} (
              {modelData.opMarginDeltaBps >= 0 ? '+' : ''}
              {modelData.opMarginDeltaBps} bps)
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">OpEx Ratio &amp; Variance Flags</span>
            <span className="analytics-kpi-val num-display tabular">
              {modelData.opexRatioPct.toFixed(1)}%
            </span>
            <span className="analytics-delta tabular delta-muted">
              vs. {modelData.baseOpexRatioPct.toFixed(1)}% plan · {modelData.materialCount} material
              items (≥5%)
            </span>
          </div>
        </div>

        {/* Clickable Division Profitability Strip */}
        <div className="division-strip" aria-label="Filter by business unit profitability">
          {divisionSnapshots.map((snap) => {
            const isSelected = division === snap.id;
            return (
              <button
                key={snap.id}
                type="button"
                className={`division-snap-btn${isSelected ? ' is-selected' : ''}`}
                onClick={() => setDivision((prev) => (prev === snap.id ? 'all' : snap.id))}
              >
                <span className="div-snap-head">
                  <span className="div-snap-name">{snap.label}</span>
                  <span className="div-snap-share tabular">{snap.sharePct.toFixed(0)}% mix</span>
                </span>
                <span className="div-snap-metrics tabular">
                  <span>Rev {formatAedCompact(snap.rev)}</span>
                  <span aria-hidden="true">·</span>
                  <span>GM {snap.gmPct.toFixed(1)}%</span>
                  <span aria-hidden="true">·</span>
                  <span className="div-snap-op">OP {snap.opPct.toFixed(1)}%</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Dual-Chart Visualization Row */}
        <div className="analytics-charts-grid" data-reveal="">
          {/* Left Chart: Profit Bridge Waterfall */}
          <article className="analytics-chart-card">
            <div className="analytics-chart-head">
              <div>
                <h3 className="analytics-chart-title">
                  Operating Profit Bridge ({compareLabel} to Actual)
                </h3>
                <p className="analytics-chart-sub">
                  Click any bar to inspect its variance driver impact
                </p>
              </div>
              <span className="analytics-chart-tag tabular">AED</span>
            </div>

            <svg
              className="analytics-svg"
              viewBox={`0 0 ${wfWidth} ${wfHeight}`}
              role="img"
              aria-label={`Operating profit waterfall bridge from ${compareLabel} to Actual`}
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const val = wfMin + wfSpan * frac;
                const y = wfY(val);
                return (
                  <g key={`wf-grid-${frac}`}>
                    <line
                      x1={wfPad.left}
                      y1={y}
                      x2={wfWidth - wfPad.right}
                      y2={y}
                      className="chart-grid-line"
                    />
                    <text
                      x={wfPad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="chart-axis-text"
                    >
                      {formatAedCompact(val).replace('AED ', '')}
                    </text>
                  </g>
                );
              })}

              {/* Baseline zero line */}
              <line
                x1={wfPad.left}
                y1={wfZeroY}
                x2={wfWidth - wfPad.right}
                y2={wfZeroY}
                className="chart-zero-line"
              />

              {/* Connectors & Waterfall Bars */}
              {modelData.bridgeSteps.map((step, i) => {
                const cx = wfPad.left + i * wfSlotW + wfSlotW / 2;
                const bx = cx - wfBarW / 2;
                const topVal = Math.max(step.start, step.end);
                const botVal = Math.min(step.start, step.end);
                const by = wfY(topVal);
                const bh = Math.max(4, Math.abs(wfY(botVal) - wfY(topVal)));
                const isSelected = activeBridgeStep.id === step.id;
                const nextStep = modelData.bridgeSteps[i + 1];

                return (
                  <g
                    key={step.id}
                    className={`wf-bar-group${isSelected ? ' is-selected' : ''}`}
                    onClick={() => setActiveBridgeId(step.id)}
                    onMouseEnter={() => setActiveBridgeId(step.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${step.label}: ${formatSignedAed(step.value)}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveBridgeId(step.id);
                      }
                    }}
                  >
                    {nextStep && i < modelData.bridgeSteps.length - 1 ? (
                      <line
                        x1={bx + wfBarW}
                        y1={wfY(step.end)}
                        x2={wfPad.left + (i + 1) * wfSlotW + wfSlotW / 2 - wfBarW / 2}
                        y2={wfY(step.end)}
                        className="chart-connector-line"
                      />
                    ) : null}

                    <rect
                      x={bx}
                      y={by}
                      width={wfBarW}
                      height={bh}
                      rx="4"
                      className={`wf-rect wf-${step.kind}`}
                    />
                    <text
                      x={cx}
                      y={by - 7}
                      textAnchor="middle"
                      className="chart-value-text"
                    >
                      {step.kind === 'total'
                        ? formatAedCompact(step.value).replace('AED ', '')
                        : `${step.value >= 0 ? '+' : ''}${formatAedCompact(step.value).replace('AED ', '')}`}
                    </text>
                    <text
                      x={cx}
                      y={wfHeight - 16}
                      textAnchor="middle"
                      className="chart-label-text"
                    >
                      {step.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="analytics-insight-bar" aria-live="polite">
              <strong>{activeBridgeStep.label}:</strong> {activeBridgeStep.note}
            </div>
          </article>

          {/* Right Chart: Monthly Actual vs Baseline Revenue & Operating Margin % */}
          <article className="analytics-chart-card">
            <div className="analytics-chart-head">
              <div>
                <h3 className="analytics-chart-title">
                  Monthly Revenue &amp; Operating Margin Trend
                </h3>
                <p className="analytics-chart-sub tabular">
                  {activeMonthPoint.month}: Actual {formatAedCompact(activeMonthPoint.actualRev)} ·{' '}
                  {compareLabel} {formatAedCompact(activeMonthPoint.baselineRev)} · Margin{' '}
                  {activeMonthPoint.marginPct.toFixed(1)}%
                </p>
              </div>
              <div className="trend-legend" aria-hidden="true">
                <span className="trend-legend-item">
                  <span className="legend-dot dot-actual" />
                  Actual
                </span>
                <span className="trend-legend-item">
                  <span className="legend-dot dot-base" />
                  {compareLabel}
                </span>
                <span className="trend-legend-item">
                  <span className="legend-dot dot-margin" />
                  OP %
                </span>
              </div>
            </div>

            <svg
              className="analytics-svg"
              viewBox={`0 0 ${trWidth} ${trHeight}`}
              role="img"
              aria-label={`Monthly revenue and operating margin trend vs ${compareLabel}`}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const vRev = trMaxRev * frac;
                const y = trYRev(vRev);
                const vM = trMinM + trMSpan * frac;
                return (
                  <g key={`tr-grid-${frac}`}>
                    <line
                      x1={trPad.left}
                      y1={y}
                      x2={trWidth - trPad.right}
                      y2={y}
                      className="chart-grid-line"
                    />
                    <text
                      x={trPad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="chart-axis-text"
                    >
                      {formatAedCompact(vRev).replace('AED ', '')}
                    </text>
                    <text
                      x={trWidth - trPad.right + 8}
                      y={y + 4}
                      textAnchor="start"
                      className="chart-axis-text"
                    >
                      {vM.toFixed(0)}%
                    </text>
                  </g>
                );
              })}

              {modelData.monthPoints.map((pt, i) => {
                const cx = trPad.left + i * trSlotW + trSlotW / 2;
                const pairX = cx - trPairW / 2;
                const yAct = trYRev(pt.actualRev);
                const yBase = trYRev(pt.baselineRev);
                const isActive = activeMonthPoint.month === pt.month;

                return (
                  <g
                    key={pt.month}
                    className={`trend-col${isActive ? ' is-selected' : ''}`}
                    onMouseEnter={() => setHoveredMonth(pt.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onClick={() => setHoveredMonth(pt.month)}
                  >
                    <rect
                      x={trPad.left + i * trSlotW + 2}
                      y={trPad.top}
                      width={Math.max(trSlotW - 4, 8)}
                      height={trPlotH}
                      className="trend-hover-band"
                    />
                    <rect
                      x={pairX}
                      y={yBase}
                      width={trSingleW}
                      height={Math.max(2, trPad.top + trPlotH - yBase)}
                      rx="2"
                      className="trend-bar-base"
                    />
                    <rect
                      x={pairX + trSingleW + 4}
                      y={yAct}
                      width={trSingleW}
                      height={Math.max(2, trPad.top + trPlotH - yAct)}
                      rx="2"
                      className="trend-bar-actual"
                    />
                    <text
                      x={cx}
                      y={trHeight - 16}
                      textAnchor="middle"
                      className="chart-label-text"
                    >
                      {pt.month}
                    </text>
                  </g>
                );
              })}

              {/* Average Margin Reference Line */}
              <line
                x1={trPad.left}
                y1={trYM(avgMarginPct)}
                x2={trWidth - trPad.right}
                y2={trYM(avgMarginPct)}
                className="chart-avg-line"
              />

              <polyline points={marginPolyline} className="trend-margin-line" fill="none" />
              {modelData.monthPoints.map((pt, i) => {
                const cx = trPad.left + i * trSlotW + trSlotW / 2;
                const cy = trYM(pt.marginPct);
                return (
                  <circle
                    key={`pt-${pt.month}`}
                    cx={cx}
                    cy={cy}
                    r={activeMonthPoint.month === pt.month ? 4.5 : 3}
                    className="trend-margin-dot"
                  />
                );
              })}
            </svg>

            <div className="analytics-insight-bar">
              <strong>Margin Signal:</strong> Highest operating margin achieved in{' '}
              {modelData.monthPoints.reduce((best, cur) =>
                cur.marginPct > best.marginPct ? cur : best
              ).month}{' '}
              driven by recurring AMC mix and controlled facilities overhead.
            </div>
          </article>
        </div>

        {/* Variance Matrix Table + Root-Cause Commentary Drawer */}
        <article className="suite-card analytics-matrix-card" data-reveal="">
          <div className="analytics-matrix-head">
            <div>
              <h3 className="suite-card-title">
                P&amp;L Variance Analysis Matrix &amp; Root-Cause Commentary
              </h3>
              <p className="suite-card-sub">
                Filter by variance impact or search any GL account. Select a row to inspect its
                operational driver, management action, and forecast implication.
              </p>
            </div>

            <div className="analytics-matrix-controls">
              <div className="analytics-filter-left">
                <SlidingTabBar
                  ariaLabel="Filter variance table"
                  value={varianceFilter}
                  onChange={setVarianceFilter}
                  options={[
                    { id: 'all', label: `All (${modelData.rows.length})` },
                    { id: 'favorable', label: `Favorable (${modelData.favCount})` },
                    { id: 'unfavorable', label: `Unfavorable (${modelData.unfavCount})` },
                    { id: 'material', label: `≥5% (${modelData.materialCount})` },
                  ]}
                />
                <select
                  aria-label="Filter by account category"
                  className="form-input analytics-select analytics-cat-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                >
                  <option value="all">All Categories</option>
                  <option value="revenue">Revenue</option>
                  <option value="cogs">Direct Costs</option>
                  <option value="opex">Operating Expenses</option>
                </select>
              </div>
              <input
                type="search"
                className="form-input analytics-search"
                placeholder="Search GL code or account..."
                aria-label="Search variance accounts"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <div className="analytics-empty-state">
              <p>No variance accounts match your current filter and search term.</p>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => {
                  setVarianceFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="suite-table-wrap">
              <table className="suite-data-table analytics-var-table" aria-label="Budget vs Actual variance table">
                <thead>
                  <tr>
                    <th scope="col">
                      <button type="button" className="th-sort-btn" onClick={() => handleSort('code')}>
                        GL {renderSortMark('code')}
                      </button>
                    </th>
                    <th scope="col">Account Line</th>
                    <th scope="col" className="num-col">
                      <button type="button" className="th-sort-btn is-num" onClick={() => handleSort('actual')}>
                        Actual {renderSortMark('actual')}
                      </button>
                    </th>
                    <th scope="col" className="num-col">
                      <button type="button" className="th-sort-btn is-num" onClick={() => handleSort('baseline')}>
                        {compareLabel} {renderSortMark('baseline')}
                      </button>
                    </th>
                    <th scope="col" className="num-col">
                      <button type="button" className="th-sort-btn is-num" onClick={() => handleSort('profitImpact')}>
                        Profit Impact {renderSortMark('profitImpact')}
                      </button>
                    </th>
                    <th scope="col" className="var-bar-col">Magnitude</th>
                    <th scope="col" className="num-col">
                      <button type="button" className="th-sort-btn is-num" onClick={() => handleSort('variancePct')}>
                        Var % {renderSortMark('variancePct')}
                      </button>
                    </th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const isSelected = activeRow.id === row.id;
                    const barPct = Math.min(100, (Math.abs(row.profitImpact) / maxAbsImpact) * 100);
                    return (
                      <tr
                        key={row.id}
                        className={`var-clickable-row${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setSelectedRowId(row.id)}
                      >
                        <td className="cell-mono">{row.code}</td>
                        <td className="cell-strong">{row.account}</td>
                        <td className="num-col tabular">{formatAedWhole(row.actual).replace('AED ', '')}</td>
                        <td className="num-col tabular">{formatAedWhole(row.baseline).replace('AED ', '')}</td>
                        <td
                          className={`num-col tabular ${
                            row.favorable ? 'var-text-fav' : 'var-text-unfav'
                          }`}
                        >
                          {formatSignedAed(row.profitImpact)}
                        </td>
                        <td className="var-bar-col" aria-hidden="true">
                          <div className="diverging-track">
                            <span className="diverging-zero" />
                            {row.favorable ? (
                              <span
                                className="diverging-bar is-fav"
                                style={{ width: `${Math.max(4, barPct / 2)}%` }}
                              />
                            ) : (
                              <span
                                className="diverging-bar is-unfav"
                                style={{ width: `${Math.max(4, barPct / 2)}%` }}
                              />
                            )}
                          </div>
                        </td>
                        <td className="num-col tabular">
                          {row.variancePct >= 0 ? '+' : ''}
                          {row.variancePct.toFixed(1)}%
                        </td>
                        <td>
                          <span
                            className={`var-status-text ${
                              row.favorable ? 'var-text-fav' : 'var-text-unfav'
                            }`}
                          >
                            {row.favorable ? '▲ Favorable' : '▼ Unfavorable'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Root-Cause Analyst Commentary Panel */}
          {activeRow ? (
            <div className="analyst-commentary-panel" aria-live="polite">
              <div className="commentary-head">
                <div>
                  <span className="commentary-kicker tabular">
                    GL {activeRow.code} · {activeRow.category.toUpperCase()} · {activeRow.driver}
                  </span>
                  <h4 className="commentary-title">{activeRow.account}</h4>
                </div>
                <span
                  className={`commentary-impact tabular ${
                    activeRow.favorable ? 'var-text-fav' : 'var-text-unfav'
                  }`}
                >
                  {activeRow.favorable ? '▲ Favorable ' : '▼ Unfavorable '}
                  {formatSignedAed(activeRow.profitImpact)}
                </span>
              </div>

              <div className="commentary-grid">
                <div>
                  <span className="commentary-col-label">Root-Cause Analysis</span>
                  <p className="commentary-col-text">{activeRow.rootCause}</p>
                </div>
                <div>
                  <span className="commentary-col-label">Recommended Action</span>
                  <p className="commentary-col-text">{activeRow.action}</p>
                </div>
                <div>
                  <span className="commentary-col-label">Forecast Implication</span>
                  <p className="commentary-col-text">{activeRow.forecastNote}</p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Dashboard Creation Methodology Strip */}
          <div className="dashboard-pillars-strip">
            {DASHBOARD_PILLARS.map((item) => (
              <div key={item.index} className="dashboard-pillar-item">
                <span className="vba-cap-code tabular">{item.index}</span>
                <h4 className="dashboard-pillar-title">{item.title}</h4>
                <span className="dashboard-pillar-tools">{item.tools}</span>
                <p className="dashboard-pillar-detail">{item.detail}</p>
              </div>
            ))}
          </div>

          <p className="analytics-sample-note">
            Illustrative portfolio dataset created solely to demonstrate financial analysis,
            dashboard design, profit-bridge modeling, and variance commentary workflows.
          </p>
        </article>
      </div>
    </section>
  );
}
