"use client";

import React, { useEffect, useRef, useState } from 'react';

const HANDLES = ['-left-[6px] -top-[6px]', '-right-[6px] -top-[6px]', '-bottom-[6px] -left-[6px]', '-bottom-[6px] -right-[6px]'];

/**
 * Each home section is a separate frame on the darker canvas, with a strip of
 * canvas and an ink edge between frames. A frame that starts below the screen
 * waits a little zoomed out; the first time it scrolls in, it zooms to full
 * size once and Figma's selection handles flash on its corners, like clicking
 * into the next frame.
 *
 * This runs once per frame with a CSS transition on transform only, so nothing
 * is recalculated while scrolling. Server HTML and frames already on screen
 * stay at full size, so there is no flash before JavaScript runs.
 */
export function CanvasFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'rest' | 'wait' | 'in'>('rest');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState('wait');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState('in');
        io.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-state={state} className="canvas-frame relative mx-2 mt-8 sm:mx-4 sm:mt-12 lg:mx-8">
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 border-2 border-ink" />
      {state === 'in' &&
        HANDLES.map((pos, i) => (
          <span
            key={pos}
            aria-hidden="true"
            style={{ '--d': `${0.25 + i * 0.05}s` } as React.CSSProperties}
            className={`frame-handle pointer-events-none absolute z-10 h-3 w-3 border-2 border-ink bg-white ${pos}`}
          />
        ))}
    </div>
  );
}
