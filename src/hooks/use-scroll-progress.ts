'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { ScrollState } from '@/types/ui';

/**
 * Tracks scroll position, progress, direction, boundary flags, and the
 * currently-visible section.
 *
 * @param sectionIds - Optional ordered list of section element IDs to track.
 *                     The hook reports the last one whose top edge is within
 *                     `ACTIVE_THRESHOLD` px from the top of the viewport.
 */
export function useScrollProgress(sectionIds?: string[]): ScrollState {
  const [state, setState] = useState<ScrollState>({
    scrollY: 0,
    scrollProgress: 0,
    direction: 'none',
    isAtTop: true,
    isAtBottom: false,
    activeSection: null,
  });

  // Keep the previous scrollY between renders without triggering re-renders.
  const prevScrollYRef = useRef<number>(0);
  // RAF handle so we can cancel it on unmount.
  const rafRef = useRef<number | null>(null);

  /** Pixels from the top of the viewport that still "activates" a section. */
  const ACTIVE_THRESHOLD = 200;

  const computeActiveSection = useCallback(
    (ids: string[]): string | null => {
      // Iterate from the bottom of the list upward so the last section whose
      // top is at or above the threshold wins.
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= ACTIVE_THRESHOLD) {
          return ids[i];
        }
      }
      return null;
    },
    // ACTIVE_THRESHOLD is a constant – no dependencies needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const handleScroll = () => {
      // Cancel any pending frame so we only schedule one at a time.
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        const maxScroll = scrollHeight - clientHeight;

        const scrollProgress =
          maxScroll > 0
            ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100))
            : 0;

        const prev = prevScrollYRef.current;
        const direction: ScrollState['direction'] =
          scrollY > prev ? 'down' : scrollY < prev ? 'up' : 'none';

        const isAtTop = scrollY <= 0;
        const isAtBottom = scrollY + clientHeight >= scrollHeight - 1;

        const activeSection =
          sectionIds && sectionIds.length > 0
            ? computeActiveSection(sectionIds)
            : null;

        prevScrollYRef.current = scrollY;

        setState({
          scrollY,
          scrollProgress,
          direction,
          isAtTop,
          isAtBottom,
          activeSection,
        });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Run once on mount so the initial state reflects the current position
    // (useful when the page is loaded mid-scroll, e.g. via a hash link).
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [sectionIds, computeActiveSection]);

  return state;
}
