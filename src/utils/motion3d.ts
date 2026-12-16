// Ultra-lightweight, zero-dependency 3D perspective tilt & scroll-depth engine
// Zero idle RAF loops, single delegated pointer listener, automatic reduced-motion & touch safety

export function initLightweight3DMotion(): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const cleanups: (() => void)[] = [];

  /* 1. Single-pass 3D scroll-depth reveal (unobserves immediately after entry) */
  const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    for (const el of revealNodes) {
      el.classList.add('is-revealed');
    }
  } else if (revealNodes.length > 0) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    for (const el of revealNodes) {
      io.observe(el);
    }

    cleanups.push(() => io.disconnect());
  }

  /* 2. Delegated GPU-composited 3D perspective tilt (desktop/trackpad only) */
  if (!prefersReduced && finePointer) {
    let activeCard: HTMLElement | null = null;
    let rafId = 0;
    let pendingClientX = 0;
    let pendingClientY = 0;

    const resetCard = (el: HTMLElement) => {
      el.style.removeProperty('--tilt-rx');
      el.style.removeProperty('--tilt-ry');
      el.style.removeProperty('--sheen-x');
      el.style.removeProperty('--sheen-y');
      el.classList.remove('is-tilting');
    };

    const applyTilt = () => {
      rafId = 0;
      if (!activeCard) return;

      const rect = activeCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.max(-1, Math.min(1, ((pendingClientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((pendingClientY - rect.top) / rect.height) * 2 - 1));

      const maxDeg = Number(activeCard.dataset.tiltMax || '3.5');
      const rx = (-ny * maxDeg).toFixed(2);
      const ry = (nx * maxDeg).toFixed(2);
      const sx = (((nx + 1) * 50)).toFixed(1);
      const sy = (((ny + 1) * 50)).toFixed(1);

      activeCard.style.setProperty('--tilt-rx', `${rx}deg`);
      activeCard.style.setProperty('--tilt-ry', `${ry}deg`);
      activeCard.style.setProperty('--sheen-x', `${sx}%`);
      activeCard.style.setProperty('--sheen-y', `${sy}%`);
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt]') : null;

      if (target !== activeCard) {
        if (activeCard) resetCard(activeCard);
        activeCard = target;
        if (activeCard) activeCard.classList.add('is-tilting');
      }

      if (!activeCard) return;

      pendingClientX = e.clientX;
      pendingClientY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(applyTilt);
      }
    };

    const onPointerLeaveWindow = () => {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow, { passive: true });
    window.addEventListener('blur', onPointerLeaveWindow, { passive: true });

    cleanups.push(() => {
      if (rafId) cancelAnimationFrame(rafId);
      if (activeCard) resetCard(activeCard);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
      window.removeEventListener('blur', onPointerLeaveWindow);
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
