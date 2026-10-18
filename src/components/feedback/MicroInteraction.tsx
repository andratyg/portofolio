"use client";

import React from 'react';
import { m } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface MicroInteractionProps {
  children: React.ReactNode;
  variant: 'ripple' | 'scale' | 'glow' | 'shake' | 'bounce';
  /** Animation duration in ms (default: 200) */
  duration?: number;
  disabled?: boolean;
  onInteract?: () => void;
  className?: string;
}

/**
 * MicroInteraction wraps children with a framer-motion animated container.
 * The parent app must have LazyMotion + domAnimation in scope (provided by
 * src/components/providers/MotionProvider.tsx which wraps the whole app).
 *
 * Each variant targets a distinct interaction cue:
 *  - scale   : press-down feedback
 *  - bounce  : spring jump on tap
 *  - shake   : horizontal oscillation (error / denial)
 *  - glow    : hover highlight (no tap)
 *  - ripple  : scale + fade on tap
 */
export function MicroInteraction({
  children,
  variant,
  duration = 200,
  disabled = false,
  onInteract,
  className,
}: MicroInteractionProps) {
  // Convert ms → seconds for framer-motion transition.duration
  const durationSec = duration / 1000;

  // Prevent animation stacking: initial={false} on each m.div ensures framer-motion
  // does not queue or re-trigger animations before the current one completes.

  const handleClick = () => {
    if (disabled || !onInteract) return;
    onInteract();
  };

  // ------------------------------------------------------------------
  // Variant-specific motion props
  // ------------------------------------------------------------------

  // scale variant ─────────────────────────────────────────────────────
  if (variant === 'scale') {
    return (
      <m.div
        className={cn(className)}
        initial={false}
        whileTap={disabled ? undefined : { scale: 0.95 }}
        transition={{ duration: durationSec, ease: 'easeInOut' }}
        onClick={handleClick}
      >
        {children}
      </m.div>
    );
  }

  // bounce variant ────────────────────────────────────────────────────
  if (variant === 'bounce') {
    return (
      <m.div
        className={cn(className)}
        initial={false}
        whileTap={
          disabled
            ? undefined
            : { y: -5, transition: { type: 'spring', stiffness: 400, damping: 10, duration: durationSec } }
        }
        animate={{ y: 0 }}
        transition={{ duration: durationSec }}
        onClick={handleClick}
      >
        {children}
      </m.div>
    );
  }

  // shake variant ─────────────────────────────────────────────────────
  if (variant === 'shake') {
    return (
      <m.div
        className={cn(className)}
        initial={false}
        whileTap={
          disabled
            ? undefined
            : {
                x: [0, -4, 4, -4, 4, 0],
                transition: { duration: durationSec, ease: 'easeInOut' },
              }
        }
        onClick={handleClick}
      >
        {children}
      </m.div>
    );
  }

  // glow variant ──────────────────────────────────────────────────────
  if (variant === 'glow') {
    return (
      <m.div
        className={cn(className)}
        initial={false}
        whileHover={
          disabled
            ? undefined
            : {
                filter: 'drop-shadow(0 0 8px var(--primary, hsl(210 40% 60%)))',
                transition: { duration: durationSec, ease: 'easeOut' },
              }
        }
        onClick={handleClick}
      >
        {children}
      </m.div>
    );
  }

  // ripple variant (default) ──────────────────────────────────────────
  // variant === 'ripple'
  return (
    <m.div
      className={cn('relative overflow-hidden', className)}
      initial={false}
      whileTap={
        disabled
          ? undefined
          : {
              scale: [1, 1.08, 1],
              opacity: [1, 0.7, 1],
              transition: { duration: durationSec, ease: 'easeInOut' },
            }
      }
      onClick={handleClick}
    >
      {children}
    </m.div>
  );
}

export default MicroInteraction;
