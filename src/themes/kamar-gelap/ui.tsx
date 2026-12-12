"use client";

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Section heading for the Ruang gelap theme: a plain large title, with a thin
 * safelight rule that grows under it the first time it is on screen.
 * No frame label or cursor: those belong to Meja Nara.
 */
export function RoomHeading({
  title,
  sub,
  aside,
  className,
}: {
  title: string;
  sub?: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-8 gap-y-4', className)}>
      <div className="max-w-3xl">
        <h2 className="room-rule text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white">
          {title}
        </h2>
        {sub && <p className="mt-5 max-w-xl text-lg text-brand-soft">{sub}</p>}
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
