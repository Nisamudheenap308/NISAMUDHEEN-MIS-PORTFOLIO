import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* ============================================================================
   SLIDING TAB BAR — Modern tab strip with GPU-accelerated moving active glider
   Zero idle loops, works seamlessly across desktop, dark mode, and wrapping rows
   ============================================================================ */

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface SlidingTabBarProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  roleMode?: 'tablist' | 'radiogroup';
  variant?: 'default' | 'segmented';
}

export function SlidingTabBar<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  roleMode = 'tablist',
  variant = 'default',
}: SlidingTabBarProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = containerRef.current;
      const indicator = indicatorRef.current;
      const activeBtn = buttonRefs.current[value];
      if (!container || !indicator || !activeBtn) return;

      const x = activeBtn.offsetLeft;
      const y = activeBtn.offsetTop;
      const w = activeBtn.offsetWidth;
      const h = activeBtn.offsetHeight;

      container.style.setProperty('--tab-x', `${x}px`);
      container.style.setProperty('--tab-y', `${y}px`);
      container.style.setProperty('--tab-w', `${w}px`);
      container.style.setProperty('--tab-h', `${h}px`);
      indicator.dataset.ready = 'true';
    };

    updateIndicator();

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateIndicator, { passive: true });
      return () => window.removeEventListener('resize', updateIndicator);
    }

    const ro = new ResizeObserver(updateIndicator);
    ro.observe(container);
    return () => ro.disconnect();
  }, [value, options]);

  const itemRole = roleMode === 'radiogroup' ? 'radio' : 'tab';

  return (
    <div
      ref={containerRef}
      className={`sliding-tabs ${variant === 'segmented' ? 'is-segmented' : ''}`}
      role={roleMode}
      aria-label={ariaLabel}
    >
      <span ref={indicatorRef} className="sliding-tab-glider" aria-hidden="true" />
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[opt.id] = el;
            }}
            type="button"
            role={itemRole}
            aria-selected={itemRole === 'tab' ? isActive : undefined}
            aria-checked={itemRole === 'radio' ? isActive : undefined}
            className={`sliding-tab-btn${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
   ANIMATED AED NUMBER — Smooth, lightweight rolling counter for live KPI cards
   Runs only during ~320ms transitions; zero idle CPU/memory
   ============================================================================ */

interface AnimatedAedProps {
  value: number;
  decimals?: boolean;
  className?: string;
}

function formatAedNum(amount: number, decimals: boolean): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(abs);
  return amount < 0 ? `-AED ${formatted}` : `AED ${formatted}`;
}

export function AnimatedAed({ value, decimals = true, className = '' }: AnimatedAedProps) {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    prevRef.current = to;

    if (Math.abs(to - from) < 0.005) {
      setDisplay(to);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(to);
      return;
    }

    let rafId = 0;
    const duration = 320;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(to);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value]);

  return (
    <span className={`num-display tabular ${className}`.trim()}>
      {formatAedNum(display, decimals)}
    </span>
  );
}
