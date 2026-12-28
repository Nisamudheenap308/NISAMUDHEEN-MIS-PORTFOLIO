import { FormEvent, useMemo, useState } from 'react';
import { AnimatedAed, SlidingTabBar } from './MotionPrimitives';

/* ============================================================================
   TYPES & ILLUSTRATIVE UAE HR, PAYROLL, EOSB & LEAVE DATASET
   ============================================================================ */

type HrViewTab = 'overview' | 'eosb' | 'leave';
type DepartmentId = 'all' | 'operations' | 'finance' | 'sales';
type LeaveStatus = 'Approved' | 'Pending' | 'Rejected';
type LeaveType = 'Annual' | 'Sick' | 'Emergency' | 'Unpaid';
type LeaveFilter = 'all' | 'Approved' | 'Pending' | 'Rejected';

interface EmployeeRecord {
  id: string;
  empCode: string;
  name: string;
  role: string;
  department: Exclude<DepartmentId, 'all'>;
  deptLabel: string;
  joinDate: string; // YYYY-MM-DD
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowance: number;
  annualEntitlement: number;
  annualUsed: number;
  sickUsed: number;
  wpsStatus: 'Verified' | 'Active';
}

interface LeaveRequest {
  id: string;
  empId: string;
  empName: string;
  deptLabel: string;
  type: LeaveType;
  startDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
}

const REFERENCE_DATE = new Date('2026-12-28T00:00:00');

const EMPLOYEES: EmployeeRecord[] = [
  {
    id: 'emp-1',
    empCode: 'OM-104',
    name: 'Tariq Al Mansoori',
    role: 'Senior Project Engineer',
    department: 'operations',
    deptLabel: 'Operations',
    joinDate: '2019-06-15',
    basicSalary: 11500,
    housingAllowance: 4500,
    transportAllowance: 1800,
    otherAllowance: 700,
    annualEntitlement: 30,
    annualUsed: 22,
    sickUsed: 3,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-2',
    empCode: 'OM-108',
    name: 'Priya Menon',
    role: 'Financial Controller',
    department: 'finance',
    deptLabel: 'Finance & Admin',
    joinDate: '2020-09-01',
    basicSalary: 13200,
    housingAllowance: 5000,
    transportAllowance: 2000,
    otherAllowance: 800,
    annualEntitlement: 30,
    annualUsed: 18,
    sickUsed: 2,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-3',
    empCode: 'OM-115',
    name: 'Bilal Qureshi',
    role: 'Site Operations Lead',
    department: 'operations',
    deptLabel: 'Operations',
    joinDate: '2021-03-10',
    basicSalary: 7800,
    housingAllowance: 3200,
    transportAllowance: 1200,
    otherAllowance: 500,
    annualEntitlement: 30,
    annualUsed: 25,
    sickUsed: 5,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-4',
    empCode: 'OM-121',
    name: 'Rana Haddad',
    role: 'Key Account Manager',
    department: 'sales',
    deptLabel: 'Sales & AMC',
    joinDate: '2022-01-20',
    basicSalary: 9400,
    housingAllowance: 3600,
    transportAllowance: 1600,
    otherAllowance: 1400,
    annualEntitlement: 30,
    annualUsed: 15,
    sickUsed: 1,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-5',
    empCode: 'OM-127',
    name: 'Arjun Nair',
    role: 'Payroll & AP Accountant',
    department: 'finance',
    deptLabel: 'Finance & Admin',
    joinDate: '2022-11-05',
    basicSalary: 6500,
    housingAllowance: 2500,
    transportAllowance: 1000,
    otherAllowance: 400,
    annualEntitlement: 30,
    annualUsed: 12,
    sickUsed: 2,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-6',
    empCode: 'OM-132',
    name: 'Imran Siddiqui',
    role: 'Fleet & Dispatch Supervisor',
    department: 'operations',
    deptLabel: 'Operations',
    joinDate: '2023-05-12',
    basicSalary: 6200,
    housingAllowance: 2400,
    transportAllowance: 1100,
    otherAllowance: 300,
    annualEntitlement: 30,
    annualUsed: 19,
    sickUsed: 4,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-7',
    empCode: 'OM-138',
    name: 'Lina Darwish',
    role: 'AMC Renewal Specialist',
    department: 'sales',
    deptLabel: 'Sales & AMC',
    joinDate: '2024-02-01',
    basicSalary: 7200,
    housingAllowance: 2800,
    transportAllowance: 1200,
    otherAllowance: 800,
    annualEntitlement: 30,
    annualUsed: 14,
    sickUsed: 0,
    wpsStatus: 'Verified',
  },
  {
    id: 'emp-8',
    empCode: 'OM-144',
    name: 'Suresh Pillai',
    role: 'HR & Admin Coordinator',
    department: 'finance',
    deptLabel: 'Finance & Admin',
    joinDate: '2024-08-18',
    basicSalary: 5400,
    housingAllowance: 2100,
    transportAllowance: 900,
    otherAllowance: 400,
    annualEntitlement: 30,
    annualUsed: 10,
    sickUsed: 1,
    wpsStatus: 'Active',
  },
  {
    id: 'emp-9',
    empCode: 'OM-149',
    name: 'Youssef Karam',
    role: 'Commercial Sales Executive',
    department: 'sales',
    deptLabel: 'Sales & AMC',
    joinDate: '2025-04-01',
    basicSalary: 5800,
    housingAllowance: 2200,
    transportAllowance: 1000,
    otherAllowance: 600,
    annualEntitlement: 30,
    annualUsed: 9,
    sickUsed: 2,
    wpsStatus: 'Active',
  },
  {
    id: 'emp-10',
    empCode: 'OM-156',
    name: 'Deepak Verma',
    role: 'Installation Technician',
    department: 'operations',
    deptLabel: 'Operations',
    joinDate: '2026-03-15',
    basicSalary: 4200,
    housingAllowance: 1600,
    transportAllowance: 800,
    otherAllowance: 200,
    annualEntitlement: 30,
    annualUsed: 4,
    sickUsed: 1,
    wpsStatus: 'Active',
  },
];

const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'lv-1',
    empId: 'emp-1',
    empName: 'Tariq Al Mansoori',
    deptLabel: 'Operations',
    type: 'Annual',
    startDate: '2027-01-12',
    days: 5,
    reason: 'Scheduled family travel',
    status: 'Approved',
  },
  {
    id: 'lv-2',
    empId: 'emp-3',
    empName: 'Bilal Qureshi',
    deptLabel: 'Operations',
    type: 'Annual',
    startDate: '2027-01-18',
    days: 4,
    reason: 'Annual leave balance utilization',
    status: 'Pending',
  },
  {
    id: 'lv-3',
    empId: 'emp-4',
    empName: 'Rana Haddad',
    deptLabel: 'Sales & AMC',
    type: 'Annual',
    startDate: '2027-02-04',
    days: 7,
    reason: 'Home country visit',
    status: 'Pending',
  },
  {
    id: 'lv-4',
    empId: 'emp-6',
    empName: 'Imran Siddiqui',
    deptLabel: 'Operations',
    type: 'Sick',
    startDate: '2026-12-19',
    days: 2,
    reason: 'Medical certificate submitted',
    status: 'Approved',
  },
  {
    id: 'lv-5',
    empId: 'emp-5',
    empName: 'Arjun Nair',
    deptLabel: 'Finance & Admin',
    type: 'Emergency',
    startDate: '2026-12-22',
    days: 3,
    reason: 'Personal urgent matter',
    status: 'Approved',
  },
  {
    id: 'lv-6',
    empId: 'emp-9',
    empName: 'Youssef Karam',
    deptLabel: 'Sales & AMC',
    type: 'Unpaid',
    startDate: '2027-02-15',
    days: 2,
    reason: 'Extended personal leave',
    status: 'Pending',
  },
];

const MONTHLY_ABSENCE_SERIES = [
  { month: 'Jan', days: 18, staffAway: 3 },
  { month: 'Feb', days: 14, staffAway: 2 },
  { month: 'Mar', days: 11, staffAway: 2 },
  { month: 'Apr', days: 16, staffAway: 3 },
  { month: 'May', days: 22, staffAway: 4 },
  { month: 'Jun', days: 34, staffAway: 5 },
  { month: 'Jul', days: 42, staffAway: 6 },
  { month: 'Aug', days: 46, staffAway: 7 },
  { month: 'Sep', days: 24, staffAway: 4 },
  { month: 'Oct', days: 15, staffAway: 3 },
  { month: 'Nov', days: 13, staffAway: 2 },
  { month: 'Dec', days: 29, staffAway: 5 },
];

const DEPT_META: Record<DepartmentId, string> = {
  all: 'All Departments',
  operations: 'Operations',
  finance: 'Finance & Admin',
  sales: 'Sales & AMC',
};

/* ============================================================================
   UAE LABOR LAW CALCULATIONS (FEDERAL DECREE-LAW NO. 33 OF 2021)
   ============================================================================ */

function calcServiceYears(joinDateStr: string, exitDate: Date = REFERENCE_DATE): number {
  const start = new Date(`${joinDateStr}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 0;
  const diffMs = exitDate.getTime() - start.getTime();
  return Math.max(0, diffMs / (1000 * 60 * 60 * 24 * 365.25));
}

interface EosbBreakdown {
  serviceYears: number;
  eligible: boolean;
  first5Years: number;
  extraYears: number;
  first5Gratuity: number;
  extraGratuity: number;
  rawGratuity: number;
  statutoryCap: number;
  cappedGratuity: number;
  capApplied: boolean;
}

function calcUaeEosb(
  basicSalary: number,
  totalGrossMonthly: number,
  serviceYears: number
): EosbBreakdown {
  const safeBasic = Math.max(0, basicSalary);
  const safeGross = Math.max(safeBasic, totalGrossMonthly);
  const safeYears = Math.max(0, serviceYears);
  const dailyBasic = safeBasic / 30;
  const statutoryCap = safeGross * 24; // 2 years total wage cap

  if (safeYears < 1) {
    return {
      serviceYears: safeYears,
      eligible: false,
      first5Years: safeYears,
      extraYears: 0,
      first5Gratuity: 0,
      extraGratuity: 0,
      rawGratuity: 0,
      statutoryCap,
      cappedGratuity: 0,
      capApplied: false,
    };
  }

  const first5Years = Math.min(5, safeYears);
  const extraYears = Math.max(0, safeYears - 5);
  const first5Gratuity = dailyBasic * 21 * first5Years;
  const extraGratuity = dailyBasic * 30 * extraYears;
  const rawGratuity = first5Gratuity + extraGratuity;
  const capApplied = rawGratuity > statutoryCap;
  const cappedGratuity = Math.min(rawGratuity, statutoryCap);

  return {
    serviceYears: safeYears,
    eligible: true,
    first5Years,
    extraYears,
    first5Gratuity,
    extraGratuity,
    rawGratuity,
    statutoryCap,
    cappedGratuity,
    capApplied,
  };
}

function getGrossSalary(emp: EmployeeRecord): number {
  return emp.basicSalary + emp.housingAllowance + emp.transportAllowance + emp.otherAllowance;
}

function formatAedWhole(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-AE', {
    maximumFractionDigits: 0,
  }).format(Math.round(abs));
  return amount < 0 ? `-AED ${formatted}` : `AED ${formatted}`;
}

function formatAedCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${Math.round(abs)}`;
}

function csvCell(val: string | number): string {
  const str = String(val);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/* ============================================================================
   COMPONENT
   ============================================================================ */

export default function HrPayrollDashboard() {
  const [activeTab, setActiveTab] = useState<HrViewTab>('overview');
  const [department, setDepartment] = useState<DepartmentId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string>('');

  // Interactive Salary Component Donut hover state
  const [activeSlice, setActiveSlice] = useState<string>('basic');

  // EOSB & Final Settlement Calculator state
  const [selectedEmpId, setSelectedEmpId] = useState<string>('emp-1');
  const [calcBasic, setCalcBasic] = useState<number>(EMPLOYEES[0].basicSalary);
  const [calcAllowances, setCalcAllowances] = useState<number>(
    EMPLOYEES[0].housingAllowance + EMPLOYEES[0].transportAllowance + EMPLOYEES[0].otherAllowance
  );
  const [eosbYears, setEosbYears] = useState<number>(
    Number(calcServiceYears(EMPLOYEES[0].joinDate).toFixed(2))
  );
  const [calcUnusedLeave, setCalcUnusedLeave] = useState<number>(
    EMPLOYEES[0].annualEntitlement - EMPLOYEES[0].annualUsed
  );
  const [calcNetAdjustment, setCalcNetAdjustment] = useState<number>(0);

  // Leave Tracker state
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [leaveFilter, setLeaveFilter] = useState<LeaveFilter>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('Aug');
  const [showLeaveForm, setShowLeaveForm] = useState<boolean>(false);
  const [newLeaveEmpId, setNewLeaveEmpId] = useState<string>('emp-2');
  const [newLeaveType, setNewLeaveType] = useState<LeaveType>('Annual');
  const [newLeaveStart, setNewLeaveStart] = useState<string>('2027-03-08');
  const [newLeaveDays, setNewLeaveDays] = useState<number>(4);
  const [newLeaveReason, setNewLeaveReason] = useState<string>('');

  /* --- Filtered Employee Roster & Derived KPIs --- */
  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EMPLOYEES.filter((emp) => {
      if (department !== 'all' && emp.department !== department) return false;
      if (q) {
        return (
          emp.name.toLowerCase().includes(q) ||
          emp.role.toLowerCase().includes(q) ||
          emp.empCode.toLowerCase().includes(q) ||
          emp.deptLabel.toLowerCase().includes(q)
        );
      }
      return true;
    }).map((emp) => {
      const gross = getGrossSalary(emp);
      const years = calcServiceYears(emp.joinDate);
      const eosb = calcUaeEosb(emp.basicSalary, gross, years);
      const leaveRemaining = Math.max(0, emp.annualEntitlement - emp.annualUsed);
      return {
        ...emp,
        gross,
        years,
        eosbAccrued: eosb.cappedGratuity,
        eligibleForEosb: eosb.eligible,
        leaveRemaining,
      };
    });
  }, [department, searchQuery]);

  const summaryKpis = useMemo(() => {
    const headcount = filteredEmployees.length;
    const totalMonthlyBasic = filteredEmployees.reduce((s, e) => s + e.basicSalary, 0);
    const totalMonthlyHousing = filteredEmployees.reduce((s, e) => s + e.housingAllowance, 0);
    const totalMonthlyTransport = filteredEmployees.reduce((s, e) => s + e.transportAllowance, 0);
    const totalMonthlyOther = filteredEmployees.reduce((s, e) => s + e.otherAllowance, 0);
    const totalMonthlyGross =
      totalMonthlyBasic + totalMonthlyHousing + totalMonthlyTransport + totalMonthlyOther;
    const totalEosbLiability = filteredEmployees.reduce((s, e) => s + e.eosbAccrued, 0);
    const totalRemainingLeave = filteredEmployees.reduce((s, e) => s + e.leaveRemaining, 0);
    const avgLeaveBalance = headcount > 0 ? totalRemainingLeave / headcount : 0;
    const visibleEmpIds = new Set(filteredEmployees.map((e) => e.id));
    const pendingLeaveCount = leaveRequests.filter(
      (lr) => lr.status === 'Pending' && visibleEmpIds.has(lr.empId)
    ).length;

    return {
      headcount,
      totalMonthlyBasic,
      totalMonthlyHousing,
      totalMonthlyTransport,
      totalMonthlyOther,
      totalMonthlyGross,
      totalEosbLiability,
      avgLeaveBalance,
      pendingLeaveCount,
      annualizedPayroll: totalMonthlyGross * 12,
      basicSharePct: totalMonthlyGross > 0 ? (totalMonthlyBasic / totalMonthlyGross) * 100 : 0,
    };
  }, [filteredEmployees, leaveRequests]);

  /* --- Department Breakdown Chart Data --- */
  const deptChartData = useMemo(() => {
    const depts: Exclude<DepartmentId, 'all'>[] = ['operations', 'finance', 'sales'];
    return depts.map((id) => {
      const list = EMPLOYEES.filter((e) => e.department === id);
      const payroll = list.reduce((s, e) => s + getGrossSalary(e), 0);
      const eosb = list.reduce(
        (s, e) => s + calcUaeEosb(e.basicSalary, getGrossSalary(e), calcServiceYears(e.joinDate)).cappedGratuity,
        0
      );
      return {
        id,
        label: DEPT_META[id],
        headcount: list.length,
        payroll,
        eosb,
      };
    });
  }, []);

  /* --- Salary Composition Donut Slices --- */
  const salarySlices = useMemo(() => {
    const total = Math.max(summaryKpis.totalMonthlyGross, 1);
    const items = [
      { id: 'basic', label: 'Basic Salary', amount: summaryKpis.totalMonthlyBasic, color: 'var(--accent)' },
      { id: 'housing', label: 'Housing Allowance', amount: summaryKpis.totalMonthlyHousing, color: 'var(--gold)' },
      { id: 'transport', label: 'Transport Allowance', amount: summaryKpis.totalMonthlyTransport, color: 'var(--status-ok)' },
      { id: 'other', label: 'Other / Performance', amount: summaryKpis.totalMonthlyOther, color: 'var(--text-muted)' },
    ];
    let offsetPct = 0;
    return items.map((item) => {
      const pct = (item.amount / total) * 100;
      const slice = { ...item, pct, offsetPct };
      offsetPct += pct;
      return slice;
    });
  }, [summaryKpis]);

  const focusedSlice = salarySlices.find((s) => s.id === activeSlice) ?? salarySlices[0];

  /* --- EOSB Live Calculator Result --- */
  const calcBreakdown = useMemo(() => {
    const totalGross = calcBasic + calcAllowances;
    const eosb = calcUaeEosb(calcBasic, totalGross, eosbYears);
    const leaveEncashment = (Math.max(0, calcBasic) / 30) * Math.max(0, calcUnusedLeave);
    const finalSettlement = eosb.cappedGratuity + leaveEncashment + calcNetAdjustment;
    return {
      totalGross,
      eosb,
      leaveEncashment,
      finalSettlement,
    };
  }, [calcBasic, calcAllowances, eosbYears, calcUnusedLeave, calcNetAdjustment]);

  /* --- Filtered Leave Requests --- */
  const visibleLeaveRequests = useMemo(() => {
    const empIds = new Set(filteredEmployees.map((e) => e.id));
    return leaveRequests.filter((lr) => {
      if (department !== 'all' || searchQuery.trim()) {
        if (!empIds.has(lr.empId)) return false;
      }
      if (leaveFilter !== 'all' && lr.status !== leaveFilter) return false;
      return true;
    });
  }, [leaveRequests, filteredEmployees, department, searchQuery, leaveFilter]);

  const selectedMonthPoint =
    MONTHLY_ABSENCE_SERIES.find((m) => m.month === selectedMonth) ?? MONTHLY_ABSENCE_SERIES[7];

  /* --- Handlers --- */
  const handleLoadEmployeeIntoEosb = (empId: string, jumpToTab = false) => {
    const emp = EMPLOYEES.find((e) => e.id === empId);
    if (!emp) return;
    setSelectedEmpId(emp.id);
    setCalcBasic(emp.basicSalary);
    setCalcAllowances(emp.housingAllowance + emp.transportAllowance + emp.otherAllowance);
    setEosbYears(Number(calcServiceYears(emp.joinDate).toFixed(2)));
    setCalcUnusedLeave(Math.max(0, emp.annualEntitlement - emp.annualUsed));
    setCalcNetAdjustment(0);
    if (jumpToTab) setActiveTab('eosb');
  };

  const handleLeaveStatusChange = (reqId: string, nextStatus: LeaveStatus) => {
    setLeaveRequests((prev) =>
      prev.map((item) => (item.id === reqId ? { ...item, status: nextStatus } : item))
    );
  };

  const handleSubmitLeave = (e: FormEvent) => {
    e.preventDefault();
    const emp = EMPLOYEES.find((x) => x.id === newLeaveEmpId) ?? EMPLOYEES[0];
    const safeDays = Math.max(1, Math.min(30, Number(newLeaveDays) || 1));
    const newEntry: LeaveRequest = {
      id: `lv-${Date.now()}`,
      empId: emp.id,
      empName: emp.name,
      deptLabel: emp.deptLabel,
      type: newLeaveType,
      startDate: newLeaveStart || '2027-03-08',
      days: safeDays,
      reason: newLeaveReason.trim() || `${newLeaveType} leave request`,
      status: 'Pending',
    };
    setLeaveRequests((prev) => [newEntry, ...prev]);
    setNewLeaveReason('');
    setShowLeaveForm(false);
    setLeaveFilter('all');
  };

  const handleExportHrCsv = () => {
    const headers = [
      'Employee ID',
      'Name',
      'Role',
      'Department',
      'Join Date',
      'Years of Service',
      'Basic Salary (AED)',
      'Allowances (AED)',
      'Gross Monthly Salary (AED)',
      'Accrued EOSB Gratuity (AED)',
      'Annual Leave Used',
      'Annual Leave Balance',
      'WPS Status',
    ];
    const rows = filteredEmployees.map((e) =>
      [
        e.empCode,
        e.name,
        e.role,
        e.deptLabel,
        e.joinDate,
        e.years.toFixed(2),
        e.basicSalary,
        e.housingAllowance + e.transportAllowance + e.otherAllowance,
        e.gross,
        Math.round(e.eosbAccrued),
        e.annualUsed,
        e.leaveRemaining,
        e.wpsStatus,
      ]
        .map(csvCell)
        .join(',')
    );
    try {
      const blob = new Blob([[headers.map(csvCell).join(','), ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hr_payroll_eosb_${department}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
      setExportNotice(`Exported ${filteredEmployees.length} employee records.`);
      window.setTimeout(() => setExportNotice(''), 2800);
    } catch {
      setExportNotice('CSV export unavailable in this browser.');
    }
  };

  /* --- SVG Donut Geometry --- */
  const donutRadius = 64;
  const donutCirc = 2 * Math.PI * donutRadius;

  /* --- Department Bar Max --- */
  const maxDeptMetric = Math.max(
    ...deptChartData.flatMap((d) => [d.payroll, d.eosb]),
    1
  );

  /* --- Monthly Absence Max --- */
  const maxAbsenceDays = Math.max(...MONTHLY_ABSENCE_SERIES.map((m) => m.days), 1);

  /* --- Final Settlement Allocation Bar --- */
  const allocTotal = Math.max(
    calcBreakdown.eosb.cappedGratuity + calcBreakdown.leaveEncashment + Math.max(0, calcNetAdjustment),
    1
  );
  const eosbSharePct = (calcBreakdown.eosb.cappedGratuity / allocTotal) * 100;
  const leaveSharePct = (calcBreakdown.leaveEncashment / allocTotal) * 100;

  return (
    <section id="hr-payroll" className="section-block">
      <div className="container">
        <div className="section-header-row">
          <div>
            <p className="section-kicker">03. HR, Payroll &amp; End-of-Service Dashboard</p>
            <h2 className="section-title">
              Workforce Payroll, Gratuity (EOSB) &amp; Leave Tracker
            </h2>
            <p className="section-lead">
              A clean, executive HR-finance workspace demonstrating WPS payroll analysis,
              UAE Labor Law end-of-service gratuity accruals, leave balance control, and
              employee settlement reporting.
            </p>
          </div>

          <div className="analytics-export-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={handleExportHrCsv}
            >
              Export Payroll CSV
            </button>
            {exportNotice ? (
              <span className="analytics-export-note" role="status">
                {exportNotice}
              </span>
            ) : null}
          </div>
        </div>

        {/* Clean Single-Row Slicer & Mode Bar */}
        <div className="analytics-toolbar hr-toolbar" aria-label="HR dashboard controls">
          <div className="analytics-slicer-group">
            <span className="analytics-slicer-label">Workspace View</span>
            <SlidingTabBar
              ariaLabel="HR dashboard view"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { id: 'overview', label: 'Overview & Payroll' },
                { id: 'eosb', label: 'EOSB & Final Settlement' },
                { id: 'leave', label: 'Leave Tracker' },
              ]}
            />
          </div>

          <div className="hr-filter-right">
            <div className="analytics-slicer-group">
              <label htmlFor="hr-dept-select" className="analytics-slicer-label">
                Department
              </label>
              <select
                id="hr-dept-select"
                className="form-input analytics-select hr-dept-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value as DepartmentId)}
              >
                {(Object.keys(DEPT_META) as DepartmentId[]).map((id) => (
                  <option key={id} value={id}>
                    {DEPT_META[id]}
                  </option>
                ))}
              </select>
            </div>

            <div className="analytics-slicer-group">
              <label htmlFor="hr-search-input" className="analytics-slicer-label">
                Search Staff
              </label>
              <input
                id="hr-search-input"
                type="search"
                className="form-input analytics-search"
                placeholder="Name, ID, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Live Executive KPI Strip */}
        <div className="analytics-kpi-grid" data-reveal="">
          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">Active Headcount</span>
            <span className="analytics-kpi-val num-display tabular">
              {summaryKpis.headcount} Staff
            </span>
            <span className="analytics-delta delta-muted tabular">
              {DEPT_META[department]} · 100% WPS tracked
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">Monthly Gross Payroll</span>
            <AnimatedAed
              value={summaryKpis.totalMonthlyGross}
              decimals={false}
              className="analytics-kpi-val"
            />
            <span className="analytics-delta delta-muted tabular">
              {summaryKpis.basicSharePct.toFixed(1)}% basic · {formatAedWhole(summaryKpis.annualizedPayroll)}/yr
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">Accrued EOSB Liability</span>
            <AnimatedAed
              value={summaryKpis.totalEosbLiability}
              decimals={false}
              className="analytics-kpi-val suite-kpi-val-gold"
            />
            <span className="analytics-delta delta-muted tabular">
              UAE Labor Law · 21d / 30d basis
            </span>
          </div>

          <div className="analytics-kpi-card tilt-surface" data-tilt="" data-tilt-max="2.5">
            <span className="suite-kpi-label">Leave Balance &amp; Queue</span>
            <span className="analytics-kpi-val num-display tabular">
              {summaryKpis.avgLeaveBalance.toFixed(1)} Days
            </span>
            <span
              className={`analytics-delta tabular ${
                summaryKpis.pendingLeaveCount > 0 ? 'delta-unfav' : 'delta-fav'
              }`}
            >
              Avg remaining · {summaryKpis.pendingLeaveCount}{' '}
              {summaryKpis.pendingLeaveCount === 1 ? 'request pending' : 'requests pending'}
            </span>
          </div>
        </div>

        {/* ================= TAB 1: OVERVIEW & PAYROLL ================= */}
        {activeTab === 'overview' ? (
          <div className="hr-tab-panel">
            <div className="analytics-charts-grid">
              {/* Chart A: Department Payroll vs Accrued EOSB */}
              <article className="analytics-chart-card">
                <div className="analytics-chart-head">
                  <div>
                    <h3 className="analytics-chart-title">
                      Department Payroll &amp; EOSB Provision
                    </h3>
                    <p className="analytics-chart-sub">
                      Click any department row to filter the entire HR dashboard
                    </p>
                  </div>
                  <div className="trend-legend" aria-hidden="true">
                    <span className="trend-legend-item">
                      <span className="legend-dot dot-actual" />
                      Monthly Payroll
                    </span>
                    <span className="trend-legend-item">
                      <span className="legend-dot dot-gold" />
                      Accrued EOSB
                    </span>
                  </div>
                </div>

                <div className="hr-dept-bars">
                  {deptChartData.map((d) => {
                    const isSelected = department === d.id;
                    const payWidth = (d.payroll / maxDeptMetric) * 100;
                    const eosbWidth = (d.eosb / maxDeptMetric) * 100;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={`hr-dept-row${isSelected ? ' is-selected' : ''}`}
                        onClick={() =>
                          setDepartment((prev) => (prev === d.id ? 'all' : d.id))
                        }
                      >
                        <div className="hr-dept-row-head">
                          <span className="hr-dept-name">
                            {d.label}{' '}
                            <span className="hr-dept-count tabular">· {d.headcount} staff</span>
                          </span>
                          <span className="hr-dept-vals tabular">
                            {formatAedWhole(d.payroll)} / {formatAedWhole(d.eosb)}
                          </span>
                        </div>
                        <div className="hr-bar-track" aria-hidden="true">
                          <div
                            className="hr-bar-fill fill-payroll"
                            style={{ width: `${Math.max(4, payWidth)}%` }}
                          />
                        </div>
                        <div className="hr-bar-track" aria-hidden="true">
                          <div
                            className="hr-bar-fill fill-eosb"
                            style={{ width: `${Math.max(4, eosbWidth)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="analytics-insight-bar">
                  <strong>Accounting Tie-Out:</strong> Monthly gratuity accrual journals debit
                  Staff Benefits Expense and credit EOSB Provision on the balance sheet.
                </div>
              </article>

              {/* Chart B: Salary Structure Ring Chart */}
              <article className="analytics-chart-card">
                <div className="analytics-chart-head">
                  <div>
                    <h3 className="analytics-chart-title">
                      Monthly Salary Cost Composition
                    </h3>
                    <p className="analytics-chart-sub">
                      Basic salary drives EOSB gratuity and leave encashment exposure
                    </p>
                  </div>
                  <span className="analytics-chart-tag tabular">AED</span>
                </div>

                <div className="hr-donut-layout">
                  <div className="hr-donut-wrap">
                    <svg
                      viewBox="0 0 180 180"
                      className="hr-donut-svg"
                      role="img"
                      aria-label="Salary cost composition ring chart"
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r={donutRadius}
                        fill="none"
                        stroke="var(--surface-subtle)"
                        strokeWidth="22"
                      />
                      {salarySlices.map((slice) => {
                        const dash = (slice.pct / 100) * donutCirc;
                        const offset = -(slice.offsetPct / 100) * donutCirc;
                        const isFocused = focusedSlice.id === slice.id;
                        return (
                          <circle
                            key={slice.id}
                            cx="90"
                            cy="90"
                            r={donutRadius}
                            fill="none"
                            stroke={slice.color}
                            strokeWidth={isFocused ? 25 : 21}
                            strokeDasharray={`${Math.max(0, dash - 2)} ${donutCirc}`}
                            strokeDashoffset={offset}
                            transform="rotate(-90 90 90)"
                            className="hr-donut-arc"
                            onMouseEnter={() => setActiveSlice(slice.id)}
                            onClick={() => setActiveSlice(slice.id)}
                          />
                        );
                      })}
                      <text x="90" y="84" textAnchor="middle" className="hr-donut-center-label">
                        {focusedSlice.pct.toFixed(1)}%
                      </text>
                      <text x="90" y="102" textAnchor="middle" className="hr-donut-center-sub">
                        {focusedSlice.label.split(' ')[0]}
                      </text>
                    </svg>
                  </div>

                  <div className="hr-donut-legend">
                    {salarySlices.map((slice) => {
                      const isFocused = focusedSlice.id === slice.id;
                      return (
                        <button
                          key={slice.id}
                          type="button"
                          className={`hr-legend-btn${isFocused ? ' is-active' : ''}`}
                          onMouseEnter={() => setActiveSlice(slice.id)}
                          onClick={() => setActiveSlice(slice.id)}
                        >
                          <span className="hr-legend-left">
                            <span
                              className="legend-dot"
                              style={{ background: slice.color }}
                              aria-hidden="true"
                            />
                            <span className="hr-legend-name">{slice.label}</span>
                          </span>
                          <span className="hr-legend-right tabular">
                            {formatAedWhole(slice.amount)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="analytics-insight-bar">
                  <strong>{focusedSlice.label}:</strong> {formatAedWhole(focusedSlice.amount)} per
                  month ({focusedSlice.pct.toFixed(1)}% of total gross payroll).
                </div>
              </article>
            </div>

            {/* Clean Employee Payroll & EOSB Ledger Table */}
            <article className="suite-card analytics-matrix-card">
              <div className="hr-table-head">
                <div>
                  <h3 className="suite-card-title">
                    Payroll, Gratuity &amp; Leave Roster
                  </h3>
                  <p className="suite-card-sub">
                    Select any employee to load their exact figures into the UAE End-of-Service
                    settlement calculator.
                  </p>
                </div>
              </div>

              {filteredEmployees.length === 0 ? (
                <div className="analytics-empty-state">
                  <p>No employees match the selected department and search term.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-compact"
                    onClick={() => {
                      setDepartment('all');
                      setSearchQuery('');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="suite-table-wrap">
                  <table className="suite-data-table analytics-var-table" aria-label="Employee payroll and EOSB table">
                    <thead>
                      <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Employee</th>
                        <th scope="col">Department</th>
                        <th scope="col" className="num-col">Service</th>
                        <th scope="col" className="num-col">Basic (AED)</th>
                        <th scope="col" className="num-col">Gross (AED)</th>
                        <th scope="col" className="num-col">Accrued EOSB</th>
                        <th scope="col" className="num-col">Leave Bal.</th>
                        <th scope="col" className="action-col">Settlement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.map((emp) => (
                        <tr key={emp.id} className="var-clickable-row">
                          <td className="cell-mono">{emp.empCode}</td>
                          <td>
                            <span className="cell-strong hr-emp-name">{emp.name}</span>
                            <span className="hr-emp-role">{emp.role}</span>
                          </td>
                          <td>{emp.deptLabel}</td>
                          <td className="num-col tabular">{emp.years.toFixed(1)} yrs</td>
                          <td className="num-col tabular">{formatAedWhole(emp.basicSalary).replace('AED ', '')}</td>
                          <td className="num-col tabular cell-strong">
                            {formatAedWhole(emp.gross).replace('AED ', '')}
                          </td>
                          <td className="num-col tabular cell-gold">
                            {emp.eligibleForEosb
                              ? formatAedWhole(emp.eosbAccrued).replace('AED ', '')
                              : '0 (<1 yr)'}
                          </td>
                          <td className="num-col tabular">
                            {emp.leaveRemaining} / {emp.annualEntitlement} d
                          </td>
                          <td className="action-col">
                            <button
                              type="button"
                              className="copy-inline-btn"
                              onClick={() => handleLoadEmployeeIntoEosb(emp.id, true)}
                            >
                              Calculate
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </div>
        ) : null}

        {/* ================= TAB 2: EOSB & FINAL SETTLEMENT ================= */}
        {activeTab === 'eosb' ? (
          <article className="suite-card hr-tab-panel">
            <div className="suite-card-head">
              <div>
                <h3 className="suite-card-title">
                  UAE End-of-Service Gratuity (EOSB) &amp; Final Settlement Calculator
                </h3>
                <p className="suite-card-sub">
                  Calculated under UAE Federal Decree-Law No. 33 of 2021: 21 days basic salary
                  per year for the first 5 years, 30 days per year thereafter, capped at 2 years
                  of total gross wage.
                </p>
              </div>
              <div className="analytics-slicer-group">
                <label htmlFor="eosb-emp-picker" className="analytics-slicer-label">
                  Quick-Load Employee
                </label>
                <select
                  id="eosb-emp-picker"
                  className="form-input analytics-select"
                  value={selectedEmpId}
                  onChange={(e) => handleLoadEmployeeIntoEosb(e.target.value, false)}
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.empCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="ct-layout">
              {/* Left Input Panel */}
              <div className="hr-eosb-inputs">
                <div className="suite-field-grid">
                  <div className="form-field">
                    <label htmlFor="eosb-basic" className="form-label">
                      Monthly Basic Salary (AED)
                    </label>
                    <input
                      id="eosb-basic"
                      type="number"
                      min={0}
                      step={250}
                      className="form-input tabular"
                      value={calcBasic}
                      onChange={(e) => setCalcBasic(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="eosb-allow" className="form-label">
                      Monthly Allowances (AED)
                    </label>
                    <input
                      id="eosb-allow"
                      type="number"
                      min={0}
                      step={250}
                      className="form-input tabular"
                      value={calcAllowances}
                      onChange={(e) => setCalcAllowances(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                </div>

                <div className="model-slider-group">
                  <div className="model-slider-head">
                    <label htmlFor="eosb-years" className="model-slider-label">
                      Completed Service Duration
                    </label>
                    <span className="model-slider-val tabular">
                      {eosbYears.toFixed(2)} years
                    </span>
                  </div>
                  <input
                    id="eosb-years"
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.25}
                    value={eosbYears}
                    onChange={(e) => setEosbYears(Number(e.target.value))}
                    className="model-range"
                  />
                </div>

                <div className="suite-field-grid">
                  <div className="form-field">
                    <label htmlFor="eosb-leave-days" className="form-label">
                      Unused Annual Leave (Days)
                    </label>
                    <input
                      id="eosb-leave-days"
                      type="number"
                      min={0}
                      max={120}
                      step={1}
                      className="form-input tabular"
                      value={calcUnusedLeave}
                      onChange={(e) => setCalcUnusedLeave(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="eosb-adj" className="form-label">
                      Additions / Deductions (AED)
                    </label>
                    <input
                      id="eosb-adj"
                      type="number"
                      step={250}
                      className="form-input tabular"
                      value={calcNetAdjustment}
                      onChange={(e) => setCalcNetAdjustment(Number(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <p className="field-hint">
                  Enter negative values for advances, pending loans, or notice deductions; positive
                  for bonus or air-ticket allowance.
                </p>
              </div>

              {/* Right Breakdown & Allocation Panel */}
              <div className="hr-eosb-output">
                <div className="suite-kpi-grid">
                  <div className="suite-kpi-card">
                    <span className="suite-kpi-label">Eligible Gratuity (EOSB)</span>
                    <AnimatedAed
                      value={calcBreakdown.eosb.cappedGratuity}
                      decimals={false}
                      className="suite-kpi-val"
                    />
                  </div>
                  <div className="suite-kpi-card">
                    <span className="suite-kpi-label">Leave Encashment</span>
                    <AnimatedAed
                      value={calcBreakdown.leaveEncashment}
                      decimals={false}
                      className="suite-kpi-val"
                    />
                  </div>
                  <div className="suite-kpi-card">
                    <span className="suite-kpi-label">Total Final Settlement</span>
                    <AnimatedAed
                      value={calcBreakdown.finalSettlement}
                      decimals={false}
                      className="suite-kpi-val suite-kpi-val-gold"
                    />
                  </div>
                  <div className="suite-kpi-card">
                    <span className="suite-kpi-label">Statutory 2-Yr Wage Cap</span>
                    <span className="suite-kpi-val num-display tabular">
                      {formatAedCompact(calcBreakdown.eosb.statutoryCap)} AED
                    </span>
                  </div>
                </div>

                {/* Settlement Composition Bar */}
                <div className="hr-alloc-wrap">
                  <div className="hr-alloc-head">
                    <span className="hr-alloc-title">Settlement Payout Breakdown</span>
                    <span className="hr-alloc-sub tabular">
                      Daily Basic Rate: {formatAedWhole(calcBasic / 30)}
                    </span>
                  </div>
                  <div className="hr-alloc-bar" aria-hidden="true">
                    <span
                      className="hr-alloc-seg seg-eosb"
                      style={{ width: `${Math.max(0, eosbSharePct)}%` }}
                    />
                    <span
                      className="hr-alloc-seg seg-leave"
                      style={{ width: `${Math.max(0, leaveSharePct)}%` }}
                    />
                    {calcNetAdjustment > 0 ? (
                      <span
                        className="hr-alloc-seg seg-adj"
                        style={{
                          width: `${Math.max(0, 100 - eosbSharePct - leaveSharePct)}%`,
                        }}
                      />
                    ) : null}
                  </div>
                  <div className="hr-alloc-legend">
                    <span>
                      <i className="legend-swatch seg-eosb" />
                      EOSB Gratuity ({eosbSharePct.toFixed(1)}%)
                    </span>
                    <span>
                      <i className="legend-swatch seg-leave" />
                      Leave Encashment ({leaveSharePct.toFixed(1)}%)
                    </span>
                    <span>
                      <i className="legend-swatch seg-adj" />
                      Adjustments ({formatAedWhole(calcNetAdjustment)})
                    </span>
                  </div>
                </div>

                <div className="suite-table-wrap">
                  <table className="suite-data-table" aria-label="Final settlement statement breakdown">
                    <tbody>
                      <tr>
                        <td>Gratuity — First 5 years (21 days/yr · {calcBreakdown.eosb.first5Years.toFixed(2)} yrs)</td>
                        <td className="num-col tabular">
                          {formatAedWhole(calcBreakdown.eosb.first5Gratuity)}
                        </td>
                      </tr>
                      <tr>
                        <td>Gratuity — Beyond 5 years (30 days/yr · {calcBreakdown.eosb.extraYears.toFixed(2)} yrs)</td>
                        <td className="num-col tabular">
                          {formatAedWhole(calcBreakdown.eosb.extraGratuity)}
                        </td>
                      </tr>
                      <tr>
                        <td>Leave Encashment ({calcUnusedLeave} unused days × basic/30)</td>
                        <td className="num-col tabular">
                          {formatAedWhole(calcBreakdown.leaveEncashment)}
                        </td>
                      </tr>
                      <tr>
                        <td>Final Month Additions / (Deductions)</td>
                        <td className="num-col tabular">
                          {formatAedWhole(calcNetAdjustment)}
                        </td>
                      </tr>
                      <tr className="row-subtotal">
                        <td className="cell-strong">
                          Net Final Settlement Payable
                          {!calcBreakdown.eosb.eligible ? ' (Under 1 year — no gratuity)' : ''}
                          {calcBreakdown.eosb.capApplied ? ' (Capped at 2 yrs wage)' : ''}
                        </td>
                        <td className="num-col tabular cell-gold">
                          {formatAedWhole(calcBreakdown.finalSettlement)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </article>
        ) : null}

        {/* ================= TAB 3: LEAVE TRACKER ================= */}
        {activeTab === 'leave' ? (
          <div className="hr-tab-panel">
            <div className="analytics-charts-grid">
              {/* Monthly Absence Strip Chart */}
              <article className="analytics-chart-card">
                <div className="analytics-chart-head">
                  <div>
                    <h3 className="analytics-chart-title">
                      Monthly Team Absence Trend
                    </h3>
                    <p className="analytics-chart-sub tabular">
                      {selectedMonthPoint.month}: {selectedMonthPoint.days} leave days across{' '}
                      {selectedMonthPoint.staffAway} employees
                    </p>
                  </div>
                  <span className="analytics-chart-tag">Days</span>
                </div>

                <div className="hr-month-bars" role="group" aria-label="Monthly leave days">
                  {MONTHLY_ABSENCE_SERIES.map((pt) => {
                    const heightPct = (pt.days / maxAbsenceDays) * 100;
                    const isSelected = pt.month === selectedMonth;
                    return (
                      <button
                        key={pt.month}
                        type="button"
                        className={`hr-month-col${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setSelectedMonth(pt.month)}
                        title={`${pt.month}: ${pt.days} days (${pt.staffAway} staff)`}
                      >
                        <span className="hr-month-val tabular">{pt.days}</span>
                        <span className="hr-month-track" aria-hidden="true">
                          <span
                            className="hr-month-fill"
                            style={{ height: `${Math.max(10, heightPct)}%` }}
                          />
                        </span>
                        <span className="hr-month-label">{pt.month}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="analytics-insight-bar">
                  <strong>Peak Staffing Notice:</strong> July–August peak overlaps school holidays;
                  stagger Operations approvals to protect AMC coverage and billing cutoffs.
                </div>
              </article>

              {/* Employee Leave Balance Bars */}
              <article className="analytics-chart-card">
                <div className="analytics-chart-head">
                  <div>
                    <h3 className="analytics-chart-title">
                      Annual Leave Entitlement Utilization
                    </h3>
                    <p className="analytics-chart-sub">
                      Statutory 30-day annual leave balance across visible staff
                    </p>
                  </div>
                  <span className="analytics-chart-tag">30d / yr</span>
                </div>

                <div className="hr-balance-list">
                  {filteredEmployees.slice(0, 6).map((emp) => {
                    const usedPct = Math.min(100, (emp.annualUsed / emp.annualEntitlement) * 100);
                    return (
                      <div key={emp.id} className="hr-balance-row">
                        <div className="hr-balance-head">
                          <span className="hr-balance-name">{emp.name}</span>
                          <span className="hr-balance-meta tabular">
                            {emp.annualUsed} used · <strong>{emp.leaveRemaining} left</strong>
                          </span>
                        </div>
                        <div className="hr-bar-track" aria-hidden="true">
                          <div
                            className={`hr-bar-fill ${usedPct >= 80 ? 'fill-warn' : 'fill-ok'}`}
                            style={{ width: `${usedPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            </div>

            {/* Leave Requests Queue + Live Approval Workflow */}
            <article className="suite-card analytics-matrix-card">
              <div className="analytics-matrix-head">
                <div className="hr-leave-head-row">
                  <div>
                    <h3 className="suite-card-title">Leave Request Log &amp; Approvals</h3>
                    <p className="suite-card-sub">
                      Approve or decline pending requests in real time, or log a new leave entry.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-compact"
                    onClick={() => setShowLeaveForm((prev) => !prev)}
                  >
                    {showLeaveForm ? 'Close Form' : 'Log Leave Request'}
                  </button>
                </div>

                <SlidingTabBar
                  ariaLabel="Filter leave requests by status"
                  value={leaveFilter}
                  onChange={setLeaveFilter}
                  options={[
                    { id: 'all', label: `All (${leaveRequests.length})` },
                    {
                      id: 'Pending',
                      label: `Pending (${leaveRequests.filter((l) => l.status === 'Pending').length})`,
                    },
                    {
                      id: 'Approved',
                      label: `Approved (${leaveRequests.filter((l) => l.status === 'Approved').length})`,
                    },
                    {
                      id: 'Rejected',
                      label: `Rejected (${leaveRequests.filter((l) => l.status === 'Rejected').length})`,
                    },
                  ]}
                />
              </div>

              {showLeaveForm ? (
                <form className="hr-leave-form" onSubmit={handleSubmitLeave}>
                  <div className="hr-leave-form-grid">
                    <div className="form-field">
                      <label htmlFor="lv-emp" className="form-label">Employee</label>
                      <select
                        id="lv-emp"
                        className="form-input"
                        value={newLeaveEmpId}
                        onChange={(e) => setNewLeaveEmpId(e.target.value)}
                      >
                        {EMPLOYEES.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name} ({emp.deptLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="lv-type" className="form-label">Leave Type</label>
                      <select
                        id="lv-type"
                        className="form-input"
                        value={newLeaveType}
                        onChange={(e) => setNewLeaveType(e.target.value as LeaveType)}
                      >
                        <option value="Annual">Annual</option>
                        <option value="Sick">Sick</option>
                        <option value="Emergency">Emergency</option>
                        <option value="Unpaid">Unpaid</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="lv-start" className="form-label">Start Date</label>
                      <input
                        id="lv-start"
                        type="date"
                        className="form-input tabular"
                        value={newLeaveStart}
                        onChange={(e) => setNewLeaveStart(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lv-days" className="form-label">Days</label>
                      <input
                        id="lv-days"
                        type="number"
                        min={1}
                        max={30}
                        className="form-input tabular"
                        value={newLeaveDays}
                        onChange={(e) => setNewLeaveDays(Number(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                  <div className="hr-leave-form-footer">
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Brief note or handover remark (optional)"
                      aria-label="Leave reason"
                      value={newLeaveReason}
                      onChange={(e) => setNewLeaveReason(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary btn-compact">
                      Submit Request
                    </button>
                  </div>
                </form>
              ) : null}

              {visibleLeaveRequests.length === 0 ? (
                <div className="analytics-empty-state">
                  <p>No leave requests match this status or department filter.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-compact"
                    onClick={() => {
                      setLeaveFilter('all');
                      setDepartment('all');
                    }}
                  >
                    Show All Requests
                  </button>
                </div>
              ) : (
                <div className="suite-table-wrap">
                  <table className="suite-data-table" aria-label="Leave request log">
                    <thead>
                      <tr>
                        <th scope="col">Employee</th>
                        <th scope="col">Department</th>
                        <th scope="col">Type</th>
                        <th scope="col">Start Date</th>
                        <th scope="col" className="num-col">Days</th>
                        <th scope="col">Remarks</th>
                        <th scope="col">Status</th>
                        <th scope="col" className="action-col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleLeaveRequests.map((req) => (
                        <tr key={req.id}>
                          <td className="cell-strong">{req.empName}</td>
                          <td>{req.deptLabel}</td>
                          <td>{req.type}</td>
                          <td className="cell-mono">{req.startDate}</td>
                          <td className="num-col tabular">{req.days}</td>
                          <td className="hr-reason-cell">{req.reason}</td>
                          <td>
                            <span
                              className={`var-status-text ${
                                req.status === 'Approved'
                                  ? 'var-text-fav'
                                  : req.status === 'Rejected'
                                    ? 'var-text-unfav'
                                    : 'delta-muted'
                              }`}
                            >
                              {req.status === 'Approved'
                                ? '✓ Approved'
                                : req.status === 'Rejected'
                                  ? '× Rejected'
                                  : 'Pending'}
                            </span>
                          </td>
                          <td className="action-col">
                            {req.status === 'Pending' ? (
                              <div className="hr-action-pair">
                                <button
                                  type="button"
                                  className="copy-inline-btn hr-approve-btn"
                                  onClick={() => handleLeaveStatusChange(req.id, 'Approved')}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="copy-inline-btn"
                                  onClick={() => handleLeaveStatusChange(req.id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="copy-inline-btn"
                                onClick={() => handleLeaveStatusChange(req.id, 'Pending')}
                              >
                                Reopen
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </div>
        ) : null}

        <p className="analytics-sample-note hr-disclaimer">
          Illustrative HR &amp; payroll dataset created solely to demonstrate workforce reporting,
          WPS payroll structure, leave tracking, and UAE Labor Law (Federal Decree-Law No. 33 of
          2021) end-of-service gratuity calculations. Always confirm final employee settlements
          against signed employment contracts and MOHRE records.
        </p>
      </div>
    </section>
  );
}
