"use client";

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * The three darkroom lights. Each section, project and tag takes one, so the
 * room is not only black and red: safelight red, amber tray light and the
 * green-blue of the developer.
 */
export type Tone = 'pop' | 'tray' | 'fixer';
export const TONES: Tone[] = ['pop', 'tray', 'fixer'];

/** Inline style that sets `--accent` to one of the tone tokens. */
export const toneStyle = (tone: Tone) => ({ '--accent': `var(--${tone})` }) as React.CSSProperties;

/**
 * True once the element has been on screen. Starts true when the browser has
 * no IntersectionObserver or the visitor prefers less motion, so nothing stays hidden.
 */
export function useShown<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, shown] as const;
}

/**
 * Section heading for the Ruang gelap theme. When it first comes on screen a
 * block of its colour sweeps across and uncovers the title, then a rule of the
 * same colour stays under it. No frame label or cursor: those belong to Meja Nara.
 */
export function RoomHeading({
  title,
  sub,
  aside,
  tone = 'pop',
  className,
}: {
  title: string;
  sub?: string;
  aside?: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const [ref, shown] = useShown<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={toneStyle(tone)}
      data-shown={shown}
      className={cn('room-heading flex flex-wrap items-end justify-between gap-x-8 gap-y-4', className)}
    >
      <div className="max-w-3xl">
        <h2 className="room-rule text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white">
          <span className="room-sweep">{title}</span>
        </h2>
        {sub && <p className="room-sub mt-5 max-w-xl text-lg text-brand-soft">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}

/** First four-digit year in free text such as "2023 - 2026". */
export const startYear = (value?: string) => {
  const match = (value ?? '').match(/\d{4}/);
  return match ? Number(match[0]) : 0;
};
