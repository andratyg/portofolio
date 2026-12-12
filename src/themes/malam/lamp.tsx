"use client";

import React, { useState } from 'react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { justDragged } from '@/components/site/desk';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/**
 * Desk lamp for the night theme. Its light is a flat, hard-edged wedge of
 * lamp yellow (no blur or gradient, per DESIGN.md) falling across the desk
 * toward the name. Clicking switches it off and on.
 */
export function Lamp({ cone = true, flip = false }: { cone?: boolean; flip?: boolean }) {
  const t = useT();
  const { play } = useAudioFX();
  const [on, setOn] = useState(true);

  return (
    <div className={cn('relative', flip && '-scale-x-100')}>
      {cone && (
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-[58px] top-[52px] h-[440px] w-[520px] bg-pop/[0.2] transition-opacity duration-300 [clip-path:polygon(0%_0%,9%_0%,100%_100%,38%_100%)]',
            on ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? t('Matikan lampu meja', 'Switch the desk lamp off') : t('Nyalakan lampu meja', 'Switch the desk lamp on')}
        onClick={() => {
          if (justDragged()) return;
          play('toggle');
          setOn((v) => !v);
        }}
        className="relative z-[1] block rounded-xl transition-transform active:scale-95"
      >
        <svg viewBox="0 0 120 150" className="w-[120px]" aria-hidden="true">
          <g stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            {/* Arm: base to elbow to shade. */}
            <path d="M30 136 L22 78 L70 30" fill="none" strokeWidth="7" />
            <path d="M30 136 L22 78 L70 30" fill="none" stroke="rgb(var(--sheet))" strokeWidth="3" />
            <circle cx="22" cy="78" r="6" fill="rgb(var(--pop))" />
            {/* Shade, opening down and to the right. */}
            <path d="M58 22 L92 8 L112 50 L70 58 Z" fill="rgb(var(--sheet))" />
            <path d="M70 58 L112 50" stroke={on ? 'rgb(var(--pop))' : 'rgb(var(--line))'} strokeWidth="5" />
            {/* Base. */}
            <rect x="6" y="134" width="52" height="12" rx="4" fill="rgb(var(--sheet))" />
          </g>
        </svg>
      </button>
    </div>
  );
}
