"use client";

import React from 'react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/**
 * The desk lamp in the night room. The room owns the on/off state, because the
 * light it throws (drawn in the room scene) and how dark the room gets both
 * follow it.
 */
export function Lamp({ on, onToggle, className }: { on: boolean; onToggle: () => void; className?: string }) {
  const t = useT();
  const { play } = useAudioFX();

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t('Matikan lampu meja', 'Switch the desk lamp off') : t('Nyalakan lampu meja', 'Switch the desk lamp on')}
      onClick={() => {
        play('toggle');
        onToggle();
      }}
      className={cn('block rounded-lg transition-transform active:scale-95', className)}
    >
      <svg viewBox="0 0 120 150" className="h-full w-full" aria-hidden="true">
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
  );
}
