import { FormEvent, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initLightweight3DMotion } from './utils/motion3d';
import { createCvPreviewUrl, downloadCvPdf } from './utils/cvDownload';
import { SlidingTabBar } from './components/MotionPrimitives';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import HrPayrollDashboard from './components/HrPayrollDashboard';
import TaxAndVbaSuite from './components/TaxAndVbaSuite';
import {
  CERTIFICATIONS,
  CompanyLogoKey,
  COMPETENCY_GROUPS,
  CompetencyCategory,
  EDUCATION_ITEMS,
  EXPERIENCE_ROLES,
  FINANCIAL_MODEL_SCENARIOS,
  HERO_PILLARS,
  KEY_HIGHLIGHTS,
  LANGUAGES,
  PROFILE,
  SAMPLE_INVOICES,
  SampleInvoice,
  SYSTEMS_MODEL_LAYERS,
  WORKFLOW_STAGES,
} from './data/portfolioData';

type RegionFilter = 'all' | 'UAE' | 'India';
type CompetencyFilter = 'all' | CompetencyCategory;
type WorkflowMode = 'automated' | 'manual';

interface ValidationOutcome {
  passed: boolean;
  expectedVatAed: number;
  findings: string[];
}

function validateUaeInvoice(inv: SampleInvoice): ValidationOutcome {
  const findings: string[] = [];
  const expectedVatAed = Math.round(inv.netAmountAed * (inv.vatRatePct / 100) * 100) / 100;

  if (!/^\d{15}$/.test(inv.trn)) {
    findings.push(
      `TRN validation failed: "${inv.trn}" has ${inv.trn.length} digits (UAE FTA requires 15 digits).`
    );
  }

  const vatDiff = Math.abs(inv.declaredVatAed - expectedVatAed);
  if (vatDiff > 0.01) {
    findings.push(
      `VAT calculation variance: Declared AED ${inv.declaredVatAed.toFixed(2)} vs expected 5% VAT of AED ${expectedVatAed.toFixed(2)} (variance AED ${vatDiff.toFixed(2)}).`
    );
  }

  if (inv.docType === 'Credit Note' && !inv.linkedInvoiceNo) {
    findings.push(
      'Credit note missing original tax invoice reference required for UAE e-invoicing & VAT adjustment tie-out.'
    );
  }

  const hasErrors = findings.length > 0;
  if (!hasErrors) {
    findings.push(
      `15-digit TRN verified, 5% VAT matches AED ${expectedVatAed.toFixed(2)}, and document fields are ready for ledger posting and VAT return reconciliation.`
    );
  }

  return {
    passed: !hasErrors,
    expectedVatAed,
    findings,
  };
}

function formatAed(amount: number): string {
  return `AED ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function PillarIcon({ id }: { id: string }) {
  if (id === 'accuracy') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 19h16M7 16v-4M12 16V9M17 16V6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6 9.5l4-2.5 3 2 5-4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'growth') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 18h16M7 15v-3M11.5 15v-5M16 15V8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M5.5 10.5L11 7l3 1.5L19 4.5M19 4.5h-3.2M19 4.5v3.2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.87c.6.44 1 1.13 1 1.88V16h5v-.25c0-.75.4-1.44 1-1.88A6 6 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatAedWhole(amount: number): string {
  return `AED ${Math.round(amount).toLocaleString('en-US')}`;
}

function CompanyLogo({
  logo,
  organization,
  size = 'sm',
}: {
  logo: CompanyLogoKey;
  organization: string;
  size?: 'sm' | 'lg';
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logo === 'finite' || imgFailed) {
    const initials = organization
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase();

    return (
      <span
        className={`company-logo-tile${size === 'lg' ? ' company-logo-tile-lg' : ''}`}
        aria-hidden="true"
      >
        <span className="logo-monogram-finite">
          {initials.slice(0, 1)}
          <span className="logo-monogram-accent">{initials.slice(1, 2)}</span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`company-logo-tile${size === 'lg' ? ' company-logo-tile-lg' : ''}`}
      aria-hidden="true"
    >
      <img
        src={PROFILE.companyLogosSheetPath}
        alt={`${organization} logo`}
        className={`company-logo-sprite logo-sprite-${logo}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
      />
    </span>
  );
}

function LinkedInIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 11.5A8.5 8.5 0 0 1 7.6 19.1L4 20l.95-3.45A8.5 8.5 0 1 1 20 11.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 9.2c.2-.4.5-.4.8-.3l.8.5c.2.2.3.5.2.8l-.3.6c.4.8 1.2 1.5 2 1.9l.6-.3c.3-.1.6 0 .8.2l.5.8c.1.3.1.6-.3.8-.6.4-1.4.5-2.1.2-1.7-.6-3.1-2-3.7-3.7-.3-.7-.2-1.5.2-2.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [portraitError, setPortraitError] = useState<boolean>(false);
  const [bannerError, setBannerError] = useState<boolean>(false);

  // Experience state
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [selectedRoleId, setSelectedRoleId] = useState<string>(EXPERIENCE_ROLES[0].id);

  // Competencies state
  const [compFilter, setCompFilter] = useState<CompetencyFilter>('all');

  // Finance Systems Modeling state
  const [activeScenarioId, setActiveScenarioId] = useState<string>(FINANCIAL_MODEL_SCENARIOS[0].id);
  const [monthlyRevenueAed, setMonthlyRevenueAed] = useState<number>(
    FINANCIAL_MODEL_SCENARIOS[0].monthlyRevenueAed
  );
  const [grossMarginPct, setGrossMarginPct] = useState<number>(
    FINANCIAL_MODEL_SCENARIOS[0].grossMarginPct
  );
  const [opexRatioPct, setOpexRatioPct] = useState<number>(
    FINANCIAL_MODEL_SCENARIOS[0].opexRatioPct
  );
  const [receivableDays, setReceivableDays] = useState<number>(
    FINANCIAL_MODEL_SCENARIOS[0].receivableDays
  );

  // Automation Lab state
  const [workflowMode, setWorkflowMode] = useState<WorkflowMode>('automated');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(SAMPLE_INVOICES[0].id);
  const [validatedInvoiceId, setValidatedInvoiceId] = useState<string | null>(
    SAMPLE_INVOICES[0].id
  );

  // Contact & copy feedback state
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | 'draft' | null>(null);
  const [senderName, setSenderName] = useState<string>('');
  const [senderOrg, setSenderOrg] = useState<string>('');
  const [senderMessage, setSenderMessage] = useState<string>('');
  const [formNotice, setFormNotice] = useState<string>('');

  // CV preview modal state
  const [cvModalOpen, setCvModalOpen] = useState<boolean>(false);
  const [cvDownloadState, setCvDownloadState] = useState<
    'idle' | 'downloading' | 'done' | 'error'
  >('idle');
  const [cvPreviewUrl, setCvPreviewUrl] = useState<string | null>(null);
  const [cvModalView, setCvModalView] = useState<'pdf' | 'summary'>('pdf');

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const cvTimerRef = useRef<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>('experience');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupMotion3d = initLightweight3DMotion();

    const sectionIds = ['experience', 'analytics', 'hr-payroll', 'tax-tools', 'credentials'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    let observer: IntersectionObserver | null = null;
    if (sections.length > 0 && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible[0]?.target.id) {
            setActiveSection(visible[0].target.id);
          }
        },
        { rootMargin: '-28% 0px -56% 0px', threshold: [0.05, 0.2, 0.5] }
      );
      sections.forEach((sec) => observer?.observe(sec));
    }

    return () => {
      observer?.disconnect();
      cleanupHeroGl();
      cleanupMotion3d();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (cvTimerRef.current !== null) {
        window.clearTimeout(cvTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!cvModalOpen) {
      setCvPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;

    createCvPreviewUrl(PROFILE.cvPath).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      createdUrl = url;
      setCvPreviewUrl(url);
      if (!url) {
        setCvModalView('summary');
      }
    });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [cvModalOpen]);

  const handleDownloadCv = async () => {
    if (cvDownloadState === 'downloading') return;
    setCvDownloadState('downloading');
    const ok = await downloadCvPdf(PROFILE.cvPath, PROFILE.cvFileName);
    setCvDownloadState(ok ? 'done' : 'error');
    if (cvTimerRef.current !== null) {
      window.clearTimeout(cvTimerRef.current);
    }
    cvTimerRef.current = window.setTimeout(() => {
      setCvDownloadState('idle');
    }, 2600);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cvModalOpen) {
        setCvModalOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [cvModalOpen]);

  const filteredRoles = useMemo(() => {
    if (regionFilter === 'all') return EXPERIENCE_ROLES;
    return EXPERIENCE_ROLES.filter((r) => r.region === regionFilter);
  }, [regionFilter]);

  const activeRole = useMemo(() => {
    return (
      filteredRoles.find((r) => r.id === selectedRoleId) ??
      filteredRoles[0] ??
      EXPERIENCE_ROLES[0]
    );
  }, [filteredRoles, selectedRoleId]);

  const filteredCompetencies = useMemo(() => {
    if (compFilter === 'all') return COMPETENCY_GROUPS;
    return COMPETENCY_GROUPS.filter((g) => g.category === compFilter);
  }, [compFilter]);

  const activeInvoice = useMemo(() => {
    return (
      SAMPLE_INVOICES.find((inv) => inv.id === selectedInvoiceId) ?? SAMPLE_INVOICES[0]
    );
  }, [selectedInvoiceId]);

  const validationOutcome = useMemo(() => {
    if (validatedInvoiceId !== activeInvoice.id) return null;
    return validateUaeInvoice(activeInvoice);
  }, [activeInvoice, validatedInvoiceId]);

  const activeScenario = useMemo(() => {
    return (
      FINANCIAL_MODEL_SCENARIOS.find((s) => s.id === activeScenarioId) ??
      FINANCIAL_MODEL_SCENARIOS[0]
    );
  }, [activeScenarioId]);

  const modelMetrics = useMemo(() => {
    const annualRevenue = monthlyRevenueAed * 12;
    const grossProfit = annualRevenue * (grossMarginPct / 100);
    const opex = annualRevenue * (opexRatioPct / 100);
    const operatingProfit = grossProfit - opex;
    const taxableAboveThreshold = Math.max(0, operatingProfit - 375000);
    const uaeCorporateTax = taxableAboveThreshold * 0.09;
    const netProfit = operatingProfit - uaeCorporateTax;
    const netMarginPct = annualRevenue > 0 ? (netProfit / annualRevenue) * 100 : 0;
    const workingCapitalAr = (annualRevenue / 365) * receivableDays;
    const quarterlyVatOutput = (annualRevenue / 4) * 0.05;

    return {
      annualRevenue,
      grossProfit,
      opex,
      operatingProfit,
      uaeCorporateTax,
      netProfit,
      netMarginPct,
      workingCapitalAr,
      quarterlyVatOutput,
    };
  }, [monthlyRevenueAed, grossMarginPct, opexRatioPct, receivableDays]);

  const handleSelectScenario = (scenarioId: string) => {
    const next = FINANCIAL_MODEL_SCENARIOS.find((s) => s.id === scenarioId);
    if (!next) return;
    setActiveScenarioId(next.id);
    setMonthlyRevenueAed(next.monthlyRevenueAed);
    setGrossMarginPct(next.grossMarginPct);
    setOpexRatioPct(next.opexRatioPct);
    setReceivableDays(next.receivableDays);
  };

  const handleRegionChange = (nextRegion: RegionFilter) => {
    setRegionFilter(nextRegion);
    const matches =
      nextRegion === 'all'
        ? EXPERIENCE_ROLES
        : EXPERIENCE_ROLES.filter((r) => r.region === nextRegion);
    if (matches.length > 0 && !matches.some((r) => r.id === selectedRoleId)) {
      setSelectedRoleId(matches[0].id);
    }
  };

  const handleCopy = async (text: string, key: 'email' | 'phone' | 'draft') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
      }, 2000);
    } catch {
      setFormNotice('Clipboard access unavailable in this browser; please copy directly.');
    }
  };

  const handleDraftSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Finance & Compliance Inquiry${senderOrg ? ` — ${senderOrg}` : ''}`
    );
    const bodyText = [
      senderName ? `Name: ${senderName}` : null,
      senderOrg ? `Organization: ${senderOrg}` : null,
      '',
      senderMessage || 'Hello Nisamudheen, I would like to discuss an accounting and finance opportunity.',
    ]
      .filter((line) => line !== null)
      .join('\n');

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    window.location.href = mailtoUrl;
    setFormNotice('Opened your default email client with this inquiry draft.');
  };

  return (
    <>
      {/* TOP BAR CONTRACT: 1 row, 3 zones separated by gap-8 */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#overview" className="brand-wordmark">
            Nisamudheen <span className="brand-wordmark-accent">A.</span>
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            <a
              href="#experience"
              className={`nav-link${activeSection === 'experience' ? ' is-active' : ''}`}
            >
              Experience
            </a>
            <a
              href="#analytics"
              className={`nav-link${activeSection === 'analytics' ? ' is-active' : ''}`}
            >
              Analytics
            </a>
            <a
              href="#hr-payroll"
              className={`nav-link${activeSection === 'hr-payroll' ? ' is-active' : ''}`}
            >
              HR &amp; Payroll
            </a>
            <a
              href="#tax-tools"
              className={`nav-link${activeSection === 'tax-tools' ? ' is-active' : ''}`}
            >
              Tax &amp; VBA
            </a>
            <a
              href="#credentials"
              className={`nav-link${activeSection === 'credentials' ? ' is-active' : ''}`}
            >
              Credentials
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => setCvModalOpen(true)}
            >
              View CV
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Banner-Inspired Executive First View + Proof Strip */}
        <section id="overview" className="hero">
          <canvas
            ref={heroCanvasRef}
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-container">
            <div className="hero-stage-grid">
              <div className="hero-banner-copy">
                <div className="hero-eyebrow-row">
                  <span className="hero-eyebrow-rule" aria-hidden="true" />
                  <p className="hero-eyebrow">
                    Executive Profile{' '}
                    <span className="hero-eyebrow-sep" aria-hidden="true">
                      ·
                    </span>{' '}
                    <span className="hero-eyebrow-gold">Dubai, UAE</span>
                  </p>
                </div>

                <h1 className="hero-display-name">
                  NISAMUDHEEN-<span className="hero-display-gold">A</span>
                </h1>

                <p className="hero-role-headline">
                  Financial Analyst &amp;{' '}
                  <span className="hero-role-gold">Accounting Professional</span>
                </p>

                <div className="hero-signature-divider" aria-hidden="true">
                  <span className="divider-bar-navy" />
                  <span className="divider-bar-gold" />
                </div>

                <div className="hero-pillars" aria-label="Core finance focus areas">
                  {HERO_PILLARS.map((pillar, index) => (
                    <Fragment key={pillar.id}>
                      {index > 0 ? <span className="pillar-sep" aria-hidden="true" /> : null}
                      <a
                        href={pillar.href}
                        className="pillar-item"
                        title={pillar.summary}
                      >
                        <span
                          className={`pillar-icon-circle ${
                            pillar.tone === 'gold'
                              ? 'pillar-icon-gold'
                              : 'pillar-icon-navy'
                          }`}
                        >
                          <PillarIcon id={pillar.id} />
                        </span>
                        <span className="pillar-label">{pillar.label}</span>
                      </a>
                    </Fragment>
                  ))}
                </div>
              </div>

              <div className="hero-details-block">
                <p className="hero-summary-brief">
                  Dubai-based Financial Analyst &amp; Accountant with 6+ years building executive BI
                  dashboards, budget-vs-actual variance analysis, HR payroll &amp; UAE end-of-service
                  (EOSB) leave trackers, full-cycle accounting, UAE VAT &amp; Corporate Tax
                  compliance, and Excel/VBA automation.
                </p>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleDownloadCv}
                    disabled={cvDownloadState === 'downloading'}
                  >
                    {cvDownloadState === 'downloading'
                      ? 'Downloading CV...'
                      : cvDownloadState === 'done'
                        ? 'CV Downloaded'
                        : 'Download CV'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setCvModalOpen(true)}
                  >
                    Preview CV
                  </button>
                  <a href="#contact" className="btn btn-secondary">
                    Get in Touch
                  </a>
                </div>

                <div className="hero-direct-row">
                  <span>Dubai, UAE</span>
                  <span aria-hidden="true">·</span>
                  <a href={PROFILE.emailHref} className="hero-direct-link">
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    className="copy-inline-btn"
                    onClick={() => handleCopy(PROFILE.email, 'email')}
                  >
                    {copiedKey === 'email' ? 'Copied' : 'Copy'}
                  </button>
                  <span aria-hidden="true">·</span>
                  <a
                    href={PROFILE.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-link tabular"
                    title="Message Nisamudheen on WhatsApp"
                  >
                    <WhatsAppIcon />
                    <span>{PROFILE.phone}</span>
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={PROFILE.linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-link"
                  >
                    <LinkedInIcon />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>

              <div className="hero-visual-col">
                {theme === 'light' && !bannerError ? (
                  <div
                    className="hero-banner-crop tilt-stage"
                    data-tilt=""
                    data-tilt-max="4"
                  >
                    <img
                      src={PROFILE.bannerPath}
                      alt="Nisamudheen Aliparampil in light blue dress shirt and navy patterned tie beside his handwritten signature"
                      className="hero-banner-img"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setBannerError(true)}
                    />
                  </div>
                ) : (
                  <div
                    className="hero-dark-portrait-wrap tilt-stage"
                    data-tilt=""
                    data-tilt-max="4.5"
                  >
                    <svg
                      className="hero-dark-rings"
                      viewBox="0 0 420 420"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="210"
                        cy="210"
                        r="195"
                        stroke="var(--gold)"
                        strokeOpacity="0.14"
                        strokeWidth="12"
                      />
                      <circle
                        cx="210"
                        cy="210"
                        r="158"
                        stroke="var(--gold)"
                        strokeOpacity="0.09"
                        strokeWidth="8"
                      />
                    </svg>
                    <div className="hero-portrait-frame">
                      {!portraitError ? (
                        <img
                          src={PROFILE.photoPath}
                          alt="Executive portrait of Nisamudheen Aliparampil in dark navy suit"
                          className="hero-portrait-img"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitError(true)}
                        />
                      ) : (
                        <div className="portrait-fallback">
                          <span className="proof-value">NA</span>
                          <span className="proof-label">{PROFILE.name}</span>
                          <span className="proof-context">{PROFILE.location}</span>
                        </div>
                      )}
                    </div>
                    <div className="hero-dark-caption">
                      <span className="hero-dark-sign">nisamudheen a</span>
                      <span>Dubai, UAE</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="proof-strip-wrap">
            <div className="container">
              <div className="proof-strip" aria-label="Career highlights">
                {KEY_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.label}
                    className="proof-cell tilt-surface"
                    data-tilt=""
                    data-tilt-max="3"
                  >
                    <span className="proof-value tabular">{item.value}</span>
                    <span className="proof-label">{item.label}</span>
                    <span className="proof-context">{item.context}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Experience & Career Trajectory */}
        <section id="experience" className="section-block">
          <div className="container">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">01. Career Track Record</p>
                <h2 className="section-title">Experience across UAE & India</h2>
                <p className="section-lead">
                  Six-plus years spanning full-cycle corporate accounting, high-volume petroleum
                  distribution ledgers, statutory audit coordination, UAE VAT filing, Corporate Tax,
                  and automated controls.
                </p>
              </div>

              <SlidingTabBar
                ariaLabel="Filter experience by region"
                value={regionFilter}
                onChange={handleRegionChange}
                options={[
                  { id: 'all', label: 'All Roles' },
                  { id: 'UAE', label: 'UAE' },
                  { id: 'India', label: 'India' },
                ]}
              />
            </div>

            <div className="experience-layout">
              <div className="role-list" role="tablist" aria-label="Career roles">
                {filteredRoles.map((role) => {
                  const isActive = activeRole.id === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`role-item-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => setSelectedRoleId(role.id)}
                    >
                      <CompanyLogo logo={role.logo} organization={role.organization} size="sm" />
                      <span className="role-item-text">
                        <span className="role-item-org">{role.organization}</span>
                        <span className="role-item-title">{role.role}</span>
                        <span className="role-item-meta tabular">
                          {role.location} · {role.period}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <article
                className="role-detail-panel tilt-surface"
                data-tilt=""
                data-tilt-max="2.2"
                data-reveal=""
                aria-live="polite"
              >
                <div className="role-detail-head">
                  <div className="role-detail-brand">
                    <CompanyLogo
                      logo={activeRole.logo}
                      organization={activeRole.organization}
                      size="lg"
                    />
                    <div>
                      <h3 className="role-detail-title">
                        {activeRole.role} — {activeRole.organization}
                      </h3>
                      <p className="role-detail-org">{activeRole.location}</p>
                    </div>
                  </div>
                  <span className="role-detail-period tabular">{activeRole.period}</span>
                </div>

                <p className="role-scope-note">{activeRole.scopeNote}</p>

                <ul className="role-bullets">
                  {activeRole.highlights.map((bullet) => (
                    <li key={bullet} className="role-bullet">
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="role-tools-line">
                  <span className="role-tools-label">Core Focus:</span>
                  <span>{activeRole.toolsAndStandards.join(' · ')}</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive Financial Analysis, BI Dashboards & Variance Studio */}
        <AnalyticsDashboard />

        {/* SECTION 3: HR, Payroll, End-of-Service (EOSB) & Leave Tracker Dashboard */}
        <HrPayrollDashboard />

        {/* SECTION 4: Core Competencies, IFRS & Systems Matrix */}
        <section id="competencies" className="section-block">
          <div className="container">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">04. Technical Capabilities</p>
                <h2 className="section-title">Competencies, IFRS & Systems</h2>
                <p className="section-lead">
                  Structured command over general ledger close, MIS reporting, financial modeling,
                  UAE VAT filing, Corporate Tax compliance, IFRS standards, automation, and
                  executive soft skills.
                </p>
              </div>

              <SlidingTabBar
                ariaLabel="Filter competency domains"
                value={compFilter}
                onChange={setCompFilter}
                options={[
                  { id: 'all', label: 'All Domains' },
                  { id: 'accounting', label: 'Accounting' },
                  { id: 'modeling', label: 'MIS & Modeling' },
                  { id: 'tax', label: 'Tax & AML' },
                  { id: 'automation', label: 'Automation' },
                  { id: 'ifrs', label: 'IFRS' },
                  { id: 'systems', label: 'Systems' },
                  { id: 'soft-skills', label: 'Soft Skills' },
                ]}
              />
            </div>

            <div className="competency-grid">
              {filteredCompetencies.map((group) => (
                <article
                  key={group.id}
                  className="competency-card tilt-surface"
                  data-tilt=""
                  data-tilt-max="3.2"
                >
                  <span className="competency-index tabular">{group.index}</span>
                  <h3 className="competency-title">{group.title}</h3>
                  <p className="competency-summary">{group.summary}</p>
                  <ul className="competency-list">
                    {group.items.map((item) => (
                      <li key={item.label} className="competency-item">
                        <span>{item.label}</span>
                        {item.detail ? (
                          <span className="competency-detail">{item.detail}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: Finance Systems Modeling, Automation & UAE Tax Readiness Lab */}
        <section id="automation" className="section-block">
          <div className="container">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">05. Applied Finance Engineering</p>
                <h2 className="section-title">
                  Finance Systems Modeling, Automation &amp; UAE Tax Readiness
                </h2>
                <p className="section-lead">
                  Connecting ERP ledgers to structured MIS dashboards, driver-based financial
                  models, and automated pre-submission UAE VAT and Corporate Tax controls.
                </p>
              </div>
            </div>

            {/* Finance Systems Modeling & MIS Architecture Showcase */}
            <div className="systems-model-card" data-reveal="">
              <div className="lab-card-header">
                <div>
                  <h3 className="lab-card-title">
                    Finance Systems Modeling &amp; Executive MIS Architecture
                  </h3>
                  <p className="competency-detail">
                    End-to-end ERP-to-MIS pipeline with interactive 3-statement &amp; UAE Corporate
                    Tax (9% above AED 375k) sensitivity model
                  </p>
                </div>

                <SlidingTabBar
                  ariaLabel="Financial model scenarios"
                  value={activeScenarioId}
                  onChange={handleSelectScenario}
                  options={FINANCIAL_MODEL_SCENARIOS.map((sc) => ({
                    id: sc.id,
                    label: sc.label,
                  }))}
                />
              </div>

              <div className="pipeline-grid" aria-label="Finance systems architecture layers">
                {SYSTEMS_MODEL_LAYERS.map((layer) => (
                  <div key={layer.step} className="pipeline-step">
                    <span className="pipeline-step-num tabular">{layer.step}</span>
                    <span className="pipeline-step-title">{layer.title}</span>
                    <span className="pipeline-step-tools">{layer.tools}</span>
                    <span className="pipeline-step-output">{layer.output}</span>
                  </div>
                ))}
              </div>

              <div className="model-interactive-grid">
                <div className="model-controls">
                  <p className="model-scenario-note">{activeScenario.note}</p>

                  <div className="model-slider-group">
                    <div className="model-slider-head">
                      <label htmlFor="model-rev" className="model-slider-label">
                        Monthly Revenue Run-Rate
                      </label>
                      <span className="model-slider-val tabular">
                        {formatAedWhole(monthlyRevenueAed)} / mo
                      </span>
                    </div>
                    <input
                      id="model-rev"
                      type="range"
                      min={120000}
                      max={650000}
                      step={10000}
                      value={monthlyRevenueAed}
                      onChange={(e) => setMonthlyRevenueAed(Number(e.target.value))}
                      className="model-range"
                    />
                  </div>

                  <div className="model-slider-group">
                    <div className="model-slider-head">
                      <label htmlFor="model-gm" className="model-slider-label">
                        Gross Margin %
                      </label>
                      <span className="model-slider-val tabular">{grossMarginPct}%</span>
                    </div>
                    <input
                      id="model-gm"
                      type="range"
                      min={25}
                      max={65}
                      step={1}
                      value={grossMarginPct}
                      onChange={(e) => setGrossMarginPct(Number(e.target.value))}
                      className="model-range"
                    />
                  </div>

                  <div className="model-slider-group">
                    <div className="model-slider-head">
                      <label htmlFor="model-opex" className="model-slider-label">
                        Operating Expense Ratio (% of Revenue)
                      </label>
                      <span className="model-slider-val tabular">{opexRatioPct}%</span>
                    </div>
                    <input
                      id="model-opex"
                      type="range"
                      min={14}
                      max={40}
                      step={1}
                      value={opexRatioPct}
                      onChange={(e) => setOpexRatioPct(Number(e.target.value))}
                      className="model-range"
                    />
                  </div>

                  <div className="model-slider-group">
                    <div className="model-slider-head">
                      <label htmlFor="model-dso" className="model-slider-label">
                        Receivable Days (DSO)
                      </label>
                      <span className="model-slider-val tabular">{receivableDays} days</span>
                    </div>
                    <input
                      id="model-dso"
                      type="range"
                      min={15}
                      max={75}
                      step={1}
                      value={receivableDays}
                      onChange={(e) => setReceivableDays(Number(e.target.value))}
                      className="model-range"
                    />
                  </div>
                </div>

                <div className="model-output-panel">
                  <div className="model-output-heading">
                    <h4 className="model-output-title">Annualized MIS &amp; Tax Summary</h4>
                    <span className="model-output-sub">
                      Live driver output · UAE CT 0% ≤ AED 375k / 9% above
                    </span>
                  </div>

                  <table className="ledger-table" aria-label="Projected MIS financial summary">
                    <tbody>
                      <tr>
                        <th scope="row">Annualized Revenue</th>
                        <td>{formatAedWhole(modelMetrics.annualRevenue)}</td>
                      </tr>
                      <tr>
                        <th scope="row">Gross Profit ({grossMarginPct}%)</th>
                        <td>{formatAedWhole(modelMetrics.grossProfit)}</td>
                      </tr>
                      <tr>
                        <th scope="row">Operating Expenses ({opexRatioPct}%)</th>
                        <td>({formatAedWhole(modelMetrics.opex)})</td>
                      </tr>
                      <tr>
                        <th scope="row">Operating Profit (EBIT / Taxable Base)</th>
                        <td>{formatAedWhole(modelMetrics.operatingProfit)}</td>
                      </tr>
                      <tr>
                        <th scope="row">Est. UAE Corporate Tax (9% &gt; 375k)</th>
                        <td>({formatAedWhole(modelMetrics.uaeCorporateTax)})</td>
                      </tr>
                      <tr>
                        <th scope="row">Projected Net Profit After Tax</th>
                        <td>{formatAedWhole(modelMetrics.netProfit)}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="model-kpi-row">
                    <div className="model-kpi-cell">
                      <span className="model-kpi-label">Net Margin</span>
                      <span className="model-kpi-val model-kpi-val-gold tabular">
                        {modelMetrics.netMarginPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="model-kpi-cell">
                      <span className="model-kpi-label">AR Working Capital</span>
                      <span className="model-kpi-val tabular">
                        {formatAedWhole(modelMetrics.workingCapitalAr)}
                      </span>
                    </div>
                    <div className="model-kpi-cell">
                      <span className="model-kpi-label">Est. Quarterly Output VAT</span>
                      <span className="model-kpi-val tabular">
                        {formatAedWhole(modelMetrics.quarterlyVatOutput)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lab-grid">
              {/* Left Card: Workflow Comparison */}
              <div className="lab-card">
                <div className="lab-card-header">
                  <h3 className="lab-card-title">Close & Reconciliation Architecture</h3>
                  <SlidingTabBar
                    ariaLabel="Workflow comparison mode"
                    value={workflowMode}
                    onChange={setWorkflowMode}
                    options={[
                      { id: 'automated', label: 'Automated Workflow' },
                      { id: 'manual', label: 'Manual Baseline' },
                    ]}
                  />
                </div>

                <div className="workflow-list">
                  {WORKFLOW_STAGES.map((stage) => (
                    <div key={stage.step} className="workflow-step">
                      <div className="workflow-step-head">
                        <span className="workflow-num tabular">{stage.step}</span>
                        <h4 className="workflow-title">{stage.title}</h4>
                      </div>
                      <p className="workflow-desc">
                        {workflowMode === 'automated' ? stage.automated : stage.manual}
                      </p>
                      {workflowMode === 'automated' ? (
                        <p className="workflow-outcome">Control output: {stage.controlOutput}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Card: Interactive UAE E-Invoicing & VAT Validation Simulator */}
              <div className="lab-card">
                <div className="lab-card-header">
                  <h3 className="lab-card-title">Pre-Submission UAE Invoice Validator</h3>
                  <span className="competency-detail">5% VAT & 15-Digit TRN Rules</span>
                </div>

                <div className="invoice-selector" role="radiogroup" aria-label="Sample invoices">
                  {SAMPLE_INVOICES.map((inv) => {
                    const isSelected = activeInvoice.id === inv.id;
                    return (
                      <button
                        key={inv.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`invoice-option-btn${isSelected ? ' is-active' : ''}`}
                        onClick={() => {
                          setSelectedInvoiceId(inv.id);
                          setValidatedInvoiceId(inv.id);
                        }}
                      >
                        <span className="invoice-option-id tabular">{inv.invoiceNo}</span>
                        <span className="invoice-option-label">{inv.scenarioLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <table className="ledger-table" aria-label="Selected invoice details">
                  <tbody>
                    <tr>
                      <th scope="row">Document Type</th>
                      <td>{activeInvoice.docType}</td>
                    </tr>
                    <tr>
                      <th scope="row">Supplier</th>
                      <td>{activeInvoice.vendorName}</td>
                    </tr>
                    <tr>
                      <th scope="row">Supplier TRN</th>
                      <td>{activeInvoice.trn}</td>
                    </tr>
                    <tr>
                      <th scope="row">Supply Date</th>
                      <td>{activeInvoice.supplyDate}</td>
                    </tr>
                    <tr>
                      <th scope="row">Net Taxable Amount</th>
                      <td>{formatAed(activeInvoice.netAmountAed)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Declared VAT ({activeInvoice.vatRatePct}%)</th>
                      <td>{formatAed(activeInvoice.declaredVatAed)}</td>
                    </tr>
                    {activeInvoice.docType === 'Credit Note' ? (
                      <tr>
                        <th scope="row">Linked Tax Invoice</th>
                        <td>{activeInvoice.linkedInvoiceNo || 'Missing Reference'}</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>

                <div className="validation-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-compact"
                    onClick={() => setValidatedInvoiceId(activeInvoice.id)}
                  >
                    Run Validation Check
                  </button>
                  <span className="competency-detail tabular">
                    Expected 5% VAT:{' '}
                    {formatAed(Math.round(activeInvoice.netAmountAed * 0.05 * 100) / 100)}
                  </span>
                </div>

                {validationOutcome ? (
                  <div
                    className={`validation-result ${
                      validationOutcome.passed ? 'is-pass' : 'is-flag'
                    }`}
                    role="status"
                  >
                    <p className="validation-result-title">
                      {validationOutcome.passed
                        ? 'Pass — Ready for Ledger & VAT Return'
                        : 'Exception Flagged — Hold Before Submission'}
                    </p>
                    <ul className="validation-findings">
                      {validationOutcome.findings.map((finding) => (
                        <li key={finding}>{finding}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive UAE VAT, Corporate Tax & Excel/VBA Suite */}
        <TaxAndVbaSuite />

        {/* SECTION 6: Education, Certifications & Languages */}
        <section id="credentials" className="section-block">
          <div className="container">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">07. Academic & Professional Standing</p>
                <h2 className="section-title">Education, Certifications & Languages</h2>
              </div>
            </div>

            <div className="credentials-grid" data-reveal="">
              <article
                className="credential-card tilt-surface"
                data-tilt=""
                data-tilt-max="3"
              >
                <h3 className="credential-heading">Education</h3>
                {EDUCATION_ITEMS.map((edu) => (
                  <div key={edu.degree} className="credential-entry">
                    <span className="credential-title">{edu.degree}</span>
                    <span className="credential-sub">{edu.institution}</span>
                    <span className="credential-sub tabular">{edu.period}</span>
                  </div>
                ))}
              </article>

              <article
                className="credential-card tilt-surface"
                data-tilt=""
                data-tilt-max="3"
              >
                <h3 className="credential-heading">Certifications &amp; Training</h3>
                {CERTIFICATIONS.map((cert) => (
                  <div key={cert.title} className="credential-entry">
                    <span className="credential-title">
                      {cert.status ? `${cert.title} · ${cert.status}` : cert.title}
                    </span>
                    <span className="credential-sub">{cert.note}</span>
                  </div>
                ))}
              </article>

              <article
                className="credential-card tilt-surface"
                data-tilt=""
                data-tilt-max="3"
              >
                <h3 className="credential-heading">Languages</h3>
                <div>
                  {LANGUAGES.map((lang) => (
                    <div key={lang.name} className="language-row">
                      <span className="credential-title">{lang.name}</span>
                      <span className="language-level">{lang.level}</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 7: Direct Contact & CV Actions */}
        <section id="contact" className="section-block">
          <div className="container">
            <div className="contact-grid">
              <div>
                <p className="section-kicker">08. Direct Contact</p>
                <h2 className="section-title">Available in Dubai & across the UAE</h2>
                <p className="section-lead">
                  Open to Financial Analyst, FP&amp;A &amp; Dashboard Reporting, Payroll &amp; EOSB
                  Accounting, Senior Accountant, UAE VAT &amp; Corporate Tax, and Finance Automation
                  roles across the UAE.
                </p>

                <div className="contact-channels">
                  <div className="contact-row">
                    <div>
                      <div className="contact-row-label">Email</div>
                      <a href={PROFILE.emailHref} className="contact-row-val">
                        {PROFILE.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      className="copy-inline-btn"
                      onClick={() => handleCopy(PROFILE.email, 'email')}
                    >
                      {copiedKey === 'email' ? 'Copied' : 'Copy Email'}
                    </button>
                  </div>

                  <div className="contact-row">
                    <div>
                      <div className="contact-row-label">WhatsApp &amp; Phone (UAE)</div>
                      <a
                        href={PROFILE.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row-val tabular"
                      >
                        {PROFILE.phone}
                      </a>
                    </div>
                    <div className="contact-action-group">
                      <a
                        href={PROFILE.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="copy-inline-btn"
                      >
                        <WhatsAppIcon />
                        <span>WhatsApp</span>
                      </a>
                      <a href={PROFILE.phoneHref} className="copy-inline-btn">
                        Call
                      </a>
                      <button
                        type="button"
                        className="copy-inline-btn"
                        onClick={() => handleCopy(PROFILE.phone, 'phone')}
                      >
                        {copiedKey === 'phone' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div className="contact-row">
                    <div>
                      <div className="contact-row-label">LinkedIn Profile</div>
                      <a
                        href={PROFILE.linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row-val"
                      >
                        {PROFILE.linkedinLabel}
                      </a>
                    </div>
                    <a
                      href={PROFILE.linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="copy-inline-btn"
                    >
                      <LinkedInIcon />
                      <span>Open LinkedIn</span>
                    </a>
                  </div>

                  <div className="contact-row">
                    <div>
                      <div className="contact-row-label">Location</div>
                      <span className="contact-row-val">{PROFILE.location}</span>
                    </div>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-compact"
                        onClick={handleDownloadCv}
                        disabled={cvDownloadState === 'downloading'}
                      >
                        {cvDownloadState === 'downloading'
                          ? 'Downloading...'
                          : cvDownloadState === 'done'
                            ? 'CV Downloaded'
                            : 'Download CV (PDF)'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <form className="contact-form-card" onSubmit={handleDraftSubmit}>
                <h3 className="lab-card-title contact-form-title">
                  Compose Direct Inquiry
                </h3>

                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="form-input"
                    placeholder="Hiring Manager or Finance Lead"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-org" className="form-label">
                    Company / Organization
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    className="form-input"
                    placeholder="Organization name"
                    value={senderOrg}
                    onChange={(e) => setSenderOrg(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-msg" className="form-label">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    className="form-textarea"
                    placeholder="Share role details, interview availability, or scope..."
                    value={senderMessage}
                    onChange={(e) => setSenderMessage(e.target.value)}
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Open Email Draft
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      handleCopy(
                        `To: ${PROFILE.email}\nName: ${senderName || '—'}\nOrganization: ${senderOrg || '—'}\nMessage: ${senderMessage || '—'}`,
                        'draft'
                      )
                    }
                  >
                    {copiedKey === 'draft' ? 'Copied Inquiry' : 'Copy Message'}
                  </button>
                </div>

                {formNotice ? (
                  <p className="form-feedback" role="status">
                    {formNotice}
                  </p>
                ) : null}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">{PROFILE.name}</span>
          <span>
            Dubai, UAE · Financial Analyst · BI Dashboards · Variance &amp; HR Payroll · Accounting
          </span>
          <div className="footer-right">
            <a
              href={PROFILE.linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
            >
              <LinkedInIcon />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-social-link"
            >
              <WhatsAppIcon />
              <span>WhatsApp</span>
            </a>
            <span className="tabular">© 2026</span>
            <button
              type="button"
              className="theme-switch-btn"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            </button>
          </div>
        </div>
      </footer>

      {/* CV PREVIEW MODAL */}
      {cvModalOpen ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setCvModalOpen(false)}
        >
          <div
            className="cv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cv-modal-header">
              <h2 id="cv-modal-title" className="cv-modal-title">
                Curriculum Vitae — {PROFILE.name}
              </h2>
              <div className="cv-modal-actions">
                <button
                  type="button"
                  className="copy-inline-btn"
                  onClick={() =>
                    setCvModalView((prev) => (prev === 'pdf' ? 'summary' : 'pdf'))
                  }
                >
                  {cvModalView === 'pdf' ? 'Readable View' : 'PDF Document'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-compact"
                  onClick={handleDownloadCv}
                  disabled={cvDownloadState === 'downloading'}
                >
                  {cvDownloadState === 'downloading'
                    ? 'Downloading...'
                    : cvDownloadState === 'done'
                      ? 'Downloaded'
                      : 'Download PDF'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={() => setCvModalOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="cv-modal-body">
              {cvModalView === 'pdf' && cvPreviewUrl ? (
                <object
                  data={cvPreviewUrl}
                  type="application/pdf"
                  aria-label="Nisamudheen Aliparampil CV PDF"
                  className="cv-iframe"
                >
                  <div className="cv-fallback-box">
                    <p>
                      Inline PDF preview is not supported in this browser view. Use the button
                      below to download the PDF directly or switch to Readable View.
                    </p>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-compact"
                        onClick={handleDownloadCv}
                      >
                        Download CV (PDF)
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => setCvModalView('summary')}
                      >
                        Open Readable View
                      </button>
                    </div>
                  </div>
                </object>
              ) : (
                <div className="cv-summary-sheet">
                  <div className="cv-sheet-head">
                    <h3>{PROFILE.name}</h3>
                    <p>{PROFILE.roleLine}</p>
                    <p className="tabular">
                      {PROFILE.location} · {PROFILE.phone} · {PROFILE.email}
                    </p>
                  </div>
                  <div className="cv-sheet-section">
                    <h4>Professional Summary</h4>
                    <p>{PROFILE.summary}</p>
                  </div>
                  <div className="cv-sheet-section">
                    <h4>Professional Experience</h4>
                    {EXPERIENCE_ROLES.map((role) => (
                      <div key={role.id} className="cv-sheet-role">
                        <div className="cv-sheet-role-head">
                          <strong>
                            {role.role} — {role.organization}
                          </strong>
                          <span className="tabular">
                            {role.location} · {role.period}
                          </span>
                        </div>
                        <ul>
                          {role.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="cv-sheet-section">
                    <h4>Education &amp; Credentials</h4>
                    <p>
                      {EDUCATION_ITEMS.map((e) => `${e.degree} (${e.institution}, ${e.period})`).join(
                        ' · '
                      )}
                    </p>
                    <p>
                      {CERTIFICATIONS.map((c) =>
                        c.status ? `${c.title} (${c.status})` : c.title
                      ).join(' · ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
