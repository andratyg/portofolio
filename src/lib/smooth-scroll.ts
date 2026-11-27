import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null): void {
  activeLenis = instance;
}

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

/**
 * Scrolls smoothly to a numeric Y offset, selector, or DOM element.
 * Delegates to the active Lenis instance when running so wheel inertia
 * and programmatic scroll-to stay synchronized without frame fighting.
 */
export function smoothScrollTo(
  target: number | string | HTMLElement,
  options?: { offset?: number; duration?: number; immediate?: boolean }
): void {
  if (typeof window === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const offset = options?.offset ?? 0;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      duration: prefersReducedMotion ? 0 : (options?.duration ?? 1.05),
      immediate: prefersReducedMotion || options?.immediate,
    });
    return;
  }

  let top = 0;
  if (typeof target === 'number') {
    top = target + offset;
  } else {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    top = el.getBoundingClientRect().top + window.scrollY + offset;
  }

  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReducedMotion || options?.immediate ? 'auto' : 'smooth',
  });
}
