"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { animate, m as motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { CursorGlyph } from '@/components/site/canvas';

type FrameCursorValue = {
  /** Number of the section heading the "Nara" cursor is pointing at, or null while on the hero. */
  active: string | null;
  /** Headings call this with their element; it returns the matching unregister. */
  register: (heading: HTMLElement) => () => void;
};

const FrameCursorContext = createContext<FrameCursorValue>({ active: null, register: () => () => {} });
export const useActiveFrame = () => useContext(FrameCursorContext).active;
export const useRegisterFrame = () => useContext(FrameCursorContext).register;

// Width of the arrow plus the name pill.
const CURSOR_WIDTH = 96;

/** Where the cursor should rest, in the wrapper's coordinates. */
function locate(wrap: HTMLElement, frame: string | null): [number, number] | null {
  const box = wrap.getBoundingClientRect();
  if (frame) {
    const heading = wrap.querySelector<HTMLElement>(`[data-frame="${frame}"]`);
    if (!heading) return null;
    const r = heading.getBoundingClientRect();
    // Stay inside the heading's own column so the name pill never covers the
    // content beside it (playlist, chat window, filters).
    const column = heading.closest('[data-frame-root]')?.parentElement?.getBoundingClientRect();
    const maxRight = Math.min(column?.right ?? box.right, box.right) - CURSOR_WIDTH;
    // Arrow tip (2px into the glyph) on the selection box's bottom-right handle.
    return [Math.min(r.right + 10, maxRight) - box.left, r.bottom + 10 - box.top];
  }
  const heroCursor = wrap.querySelector<HTMLElement>('#hero [data-cursor]');
  if (!heroCursor) return null;
  const r = heroCursor.getBoundingClientRect();
  return [r.left - box.left, r.top - box.top];
}

/**
 * Like a collaborator in Figma, the "Nara" cursor leaves the name in the hero
 * and follows the reader down the page, pointing at each section heading it
 * reaches. Headings mark themselves with `data-frame`.
 */
export function FrameCursorProvider({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const headings = useRef(new Set<HTMLElement>());

  // The last heading that has reached the upper 55% of the screen. Measured on
  // scroll (once per frame) rather than with IntersectionObserver, which stays
  // silent when the page jumps straight past a heading (Home key, back to top).
  const update = useCallback(() => {
    const line = window.innerHeight * 0.55;
    let current: HTMLElement | null = null;
    headings.current.forEach((el) => {
      if (!el.isConnected || el.getBoundingClientRect().top > line) return;
      if (!current || current.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) current = el;
    });
    setActive(current ? (current as HTMLElement).dataset.frame ?? null : null);
  }, []);

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [update]);

  // Headings register themselves, so a heading that re-renders is never lost.
  const register = useCallback(
    (heading: HTMLElement) => {
      headings.current.add(heading);
      update();
      return () => {
        headings.current.delete(heading);
        update();
      };
    },
    [update],
  );

  const value = useMemo(() => ({ active, register }), [active, register]);

  return (
    <FrameCursorContext.Provider value={value}>
      <div ref={wrapRef} className="relative">
        {children}
        <FollowCursor wrapRef={wrapRef} active={active} />
      </div>
    </FrameCursorContext.Provider>
  );
}

function FollowCursor({ wrapRef, active }: { wrapRef: React.RefObject<HTMLDivElement | null>; active: string | null }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const away = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const spot = locate(wrap, active);
    if (!spot) return;
    const flight = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 70, damping: 17, mass: 0.9 };

    if (active) {
      if (!away.current) {
        // Take off from the hero cursor, which hides while this one is out.
        const home = locate(wrap, null);
        if (home) {
          x.jump(home[0]);
          y.jump(home[1]);
        }
        away.current = true;
      }
      opacity.jump(1);
      const runs = [animate(x, spot[0], flight), animate(y, spot[1], flight)];
      return () => runs.forEach((run) => run.stop());
    }

    if (away.current) {
      // Back at the top: fly home, then hand over to the hero cursor.
      away.current = false;
      const runs = [
        animate(x, spot[0], flight),
        animate(y, spot[1], flight),
        animate(opacity, 0, { duration: 0.2, delay: reduce ? 0 : 0.6 }),
      ];
      return () => runs.forEach((run) => run.stop());
    }
  }, [active, reduce, wrapRef, x, y, opacity]);

  // Content above can grow (images, "show all"), so keep the cursor on its heading.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !active) return;
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      const spot = locate(wrap, active);
      if (spot) {
        x.jump(spot[0]);
        y.jump(spot[1]);
      }
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [active, wrapRef, x, y]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, opacity }}
      className="pointer-events-none absolute left-0 top-0 z-30 hidden items-start md:flex"
    >
      <CursorGlyph name="Nara" />
    </motion.div>
  );
}
