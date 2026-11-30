"use client";

import React, { useEffect, useRef, useState } from 'react';
import { m, useMotionValue, useMotionValueEvent, type MotionValue } from 'framer-motion';
import { cn } from '@/lib/utils';

const timing = (delay: number, extra: Record<string, string> = {}) =>
  ({ '--d': `${delay}s`, ...extra }) as React.CSSProperties;

/**
 * Design-tool ruler along the top of the canvas. Decorative. When `marker` is
 * given (the pointer's x on the canvas), a guide shows where the mouse is, as
 * Figma's rulers do.
 */
export function Ruler({ className, marker }: { className?: string; marker?: { x: MotionValue<number>; visible: MotionValue<number> } }) {
  const marks = Array.from({ length: 25 }, (_, i) => i * 100);
  const readout = useRef<HTMLSpanElement>(null);
  const fallback = useMotionValue(0);
  useMotionValueEvent(marker?.x ?? fallback, 'change', (v) => {
    if (readout.current) readout.current.textContent = String(Math.round(v));
  });

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none relative h-6 overflow-hidden border-b border-white/25 bg-brand-deep/40',
        'bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.35)_0_1px,transparent_1px_10px)] bg-[length:10px_6px] bg-bottom bg-repeat-x',
        className,
      )}
    >
      {marks.map((x) => (
        <span key={x} className="absolute top-0 h-full border-l border-white/50 pl-1 font-code text-[10px] leading-4 text-brand-soft" style={{ left: x }}>
          {x}
        </span>
      ))}
      {marker && (
        <m.span style={{ x: marker.x, opacity: marker.visible }} className="absolute left-0 top-0 h-full">
          <span className="absolute left-0 top-0 h-full w-0.5 -translate-x-1/2 bg-pop" />
          <span ref={readout} className="absolute left-1.5 top-0.5 rounded-sm bg-pop px-1 font-code text-[10px] font-bold leading-4 text-ink">
            0
          </span>
        </m.span>
      )}
    </div>
  );
}

/**
 * Selection box drawn around its children, with corner handles and a live size
 * readout measured from the real element, like a selected layer in Figma.
 */
export function SelectionBox({
  children,
  delay = 0,
  className,
  cursor,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  cursor?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      setSize({ w: Math.round(box.width), h: Math.round(box.height) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handles = ['-left-[7px] -top-[7px]', '-right-[7px] -top-[7px]', '-bottom-[7px] -left-[7px]', '-bottom-[7px] -right-[7px]'];

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      {children}
      <span aria-hidden="true" style={timing(delay)} className="select-draw pointer-events-none absolute -inset-3 border-2 border-white">
        {handles.map((pos, i) => (
          <span
            key={pos}
            style={timing(delay + 0.45 + i * 0.05)}
            className={cn('handle-pop absolute h-3.5 w-3.5 border-2 border-ink bg-white', pos)}
          />
        ))}
      </span>
      {size && (
        <span
          aria-hidden="true"
          style={timing(delay + 0.6)}
          className="enter enter-fade pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-pop px-2 py-0.5 font-code text-xs font-bold text-ink"
        >
          {size.w} × {size.h}
        </span>
      )}
      {cursor}
    </div>
  );
}

/** Arrow and name pill of a multiplayer cursor. The arrow tip sits at (2, 2). */
export function CursorGlyph({ name }: { name: string }) {
  return (
    <>
      <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[2px_2px_0_rgb(var(--ink))]">
        <path d="M2 2 L19 12 L11 13.5 L7.5 21.5 Z" fill="rgb(var(--pop))" stroke="rgb(var(--ink))" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span className="mt-4 rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold text-ink">
        {name}
      </span>
    </>
  );
}

/** Multiplayer cursor with a name tag. Flies in from (fromX, fromY). Decorative. */
export function CursorTag({
  name,
  delay = 0,
  fromX = 240,
  fromY = 160,
  className,
}: {
  name: string;
  delay?: number;
  fromX?: number;
  fromY?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-cursor={name}
      style={timing(delay, { '--from-x': `${fromX}px`, '--from-y': `${fromY}px` })}
      className={cn('cursor-fly pointer-events-none absolute z-20 flex items-start', className)}
    >
      <CursorGlyph name={name} />
    </span>
  );
}

const INTRO_KEY = 'nara-intro-seen';

/**
 * First visit in a session: an empty file with one frame, which fills blue and
 * opens into the canvas. Pure CSS so it plays from the first paint; an inline
 * script in the root layout adds `intro-seen` to <html> on later loads.
 */
export function CanvasIntro() {
  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Private mode without storage: the intro simply plays again next time.
    }
    // Skip it on client-side returns to the home page, once every hero entrance has finished.
    // Not cleared on unmount on purpose: leaving the page early should still mark it as seen.
    window.setTimeout(() => document.documentElement.classList.add('intro-seen'), 4000);
  }, []);

  return (
    <div aria-hidden="true" className="canvas-intro pointer-events-none fixed inset-0 z-[70] bg-sheet">
      <div className="flex h-10 items-center gap-2 bg-ink px-4 font-code text-xs text-white">
        <span className="h-2.5 w-2.5 rounded-full bg-pop" />
        nara.fig
      </div>
      <div className="intro-frame absolute left-1/2 top-1/2 h-[150px] w-[240px] -translate-x-1/2 -translate-y-1/2 border-2 border-brand">
        <span className="absolute -top-6 left-0 font-code text-xs text-brand">Frame 1</span>
      </div>
      <div className="intro-fill canvas-dots absolute inset-0 bg-brand" />
    </div>
  );
}

/** Handwritten sticky note. */
export function StickyNote({
  children,
  rot = -4,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  rot?: number;
  delay?: number;
  className?: string;
}) {
  return (
    <span
      style={timing(delay, { '--rot': `${rot}deg`, '--rot-from': `${rot - 14}deg` })}
      className={cn(
        'enter enter-drop wiggle inline-block border-2 border-ink bg-pop px-4 py-2 font-hand text-2xl leading-tight text-ink shadow-ink',
        className,
      )}
    >
      {children}
    </span>
  );
}
