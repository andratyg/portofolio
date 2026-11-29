"use client";

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * A running band, like an angkot route board passing by. It breaks the rhythm
 * between sections and repeats real content (schools, projects, tools), so it is
 * hidden from screen readers: the same words are already in the page.
 */
export function RouteBand({
  items,
  variant = 'yellow',
  tilt = false,
  reverse = false,
  className,
}: {
  items: string[];
  variant?: 'yellow' | 'ink';
  tilt?: boolean;
  reverse?: boolean;
  className?: string;
}) {
  if (items.length === 0) return null;

  // Two identical halves so translating by -50% loops without a seam.
  const half = (copy: number) =>
    items.map((item, i) => (
      <span key={`${copy}-${i}`} className="flex shrink-0 items-center">
        <span className="px-6 font-display text-xl font-extrabold uppercase tracking-[0.06em] sm:text-2xl">{item}</span>
        <span className="h-3.5 w-3.5 rounded-full border-2 border-current bg-rem" />
      </span>
    ));

  return (
    <div aria-hidden="true" className={cn('relative z-10 -mb-[2px]', tilt && 'py-6', className)}>
      <div
        className={cn(
          'marquee overflow-hidden border-y-2 border-ink py-3',
          variant === 'yellow' ? 'bg-trayek text-ink' : 'bg-ink text-paper',
          tilt && '-mx-4 -rotate-[1.6deg] shadow-ink',
        )}
      >
        <div
          className="marquee-track"
          style={{
            animationDirection: reverse ? 'reverse' : 'normal',
            ['--marquee-duration' as string]: `${Math.max(30, items.length * 5)}s`,
          }}
        >
          {half(0)}
          {half(1)}
        </div>
      </div>
    </div>
  );
}
