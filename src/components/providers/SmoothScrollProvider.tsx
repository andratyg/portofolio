"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { frame, cancelFrame } from 'framer-motion';
import { useTheme } from './ThemeContext';
import { getLenisInstance, setLenisInstance } from '@/lib/smooth-scroll';

/**
 * SmoothScrollProvider
 * Mounts Lenis momentum-damped wheel scrolling synchronized with Framer Motion's
 * RAF scheduler (`frame.update`) so scroll-linked parallax (`useScroll` + `useSpring`)
 * renders in exact lockstep at display refresh rate with zero wheel stepping.
 */
export function SmoothScrollProvider() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    if (isAdminRoute || typeof window === 'undefined') {
      setLenisInstance(null);
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.088,
      smoothWheel: true,
      wheelMultiplier: 0.94,
      touchMultiplier: 1.0,
      syncTouch: false,
      autoRaf: false,
      autoResize: true,
      allowNestedScroll: true,
      respectReducedMotion: true,
      anchors: {
        offset: -76,
        duration: 1.05,
      },
      prevent: (node) =>
        Boolean(
          node.closest(
            '[role="dialog"], [data-radix-popper-content-wrapper], [data-radix-select-content], [data-lenis-prevent]'
          )
        ),
    });

    setLenisInstance(lenis);

    const update = ({ timestamp }: { timestamp: number }) => {
      lenis.raf(timestamp);
    };

    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;
    const rafId = requestAnimationFrame(() => {
      getLenisInstance()?.resize();
    });
    return () => cancelAnimationFrame(rafId);
  }, [theme, pathname, isAdminRoute]);

  return null;
}
