"use client";

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const timing = (delay: number, extra: Record<string, string> = {}) =>
  ({ '--d': `${delay}s`, ...extra }) as React.CSSProperties;

/** Design-tool ruler along the top of the canvas. Decorative. */
export function Ruler({ className }: { className?: string }) {
  const marks = Array.from({ length: 25 }, (_, i) => i * 100);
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
      style={timing(delay, { '--from-x': `${fromX}px`, '--from-y': `${fromY}px` })}
      className={cn('cursor-fly pointer-events-none absolute z-20 flex items-start', className)}
    >
      <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[2px_2px_0_rgb(var(--ink))]">
        <path d="M2 2 L19 12 L11 13.5 L7.5 21.5 Z" fill="rgb(var(--pop))" stroke="rgb(var(--ink))" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span className="mt-4 rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold text-ink">
        {name}
      </span>
    </span>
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
