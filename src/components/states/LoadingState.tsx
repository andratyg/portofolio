"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme } from '@/components/providers/ThemeContext';

// ---------------------------------------------------------------------------
// Props Interface
// ---------------------------------------------------------------------------

export interface LoadingStateProps {
  /** Visual variant: animated spinner or horizontal progress bar. */
  variant?: 'spinner' | 'progress-bar';
  /** Bilingual accessible label; falls back to "Loading…" / "Memuat…". */
  label?: { id: string; en: string };
  /**
   * Completion percentage for the `progress-bar` variant (0–100).
   * Values outside this range are clamped automatically.
   */
  progress?: number;
  /** Size preset controlling dimensions of the indicator. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// ---------------------------------------------------------------------------
// Default labels
// ---------------------------------------------------------------------------

const DEFAULT_LABEL = { en: 'Loading…', id: 'Memuat…' };

// ---------------------------------------------------------------------------
// Size maps
// ---------------------------------------------------------------------------

const SPINNER_SIZE_MAP: Record<NonNullable<LoadingStateProps['size']>, string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-12 w-12 border-4',
};

const PROGRESS_BAR_HEIGHT_MAP: Record<NonNullable<LoadingStateProps['size']>, string> = {
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2',
};

// ---------------------------------------------------------------------------
// Spinner sub-component
// ---------------------------------------------------------------------------

interface SpinnerProps {
  size: NonNullable<LoadingStateProps['size']>;
  theme: string;
}

function Spinner({ size, theme }: SpinnerProps) {
  // Prefer CSS custom property `var(--primary)` so the spinner tracks the
  // active theme automatically without explicit colour logic.
  const isDark =
    theme === 'dark' || theme === 'ramadan' || theme === 'imlek' || theme === 'natal';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'block rounded-full animate-spin',
        'border-solid border-primary/25 border-t-primary',
        SPINNER_SIZE_MAP[size],
        // Slightly richer track colour on light themes for contrast
        isDark ? 'border-primary/20 border-t-primary' : 'border-primary/20 border-t-primary',
      )}
      style={{
        // Use the CSS custom property as the base so all 8 themes are covered
        // transparently via their `--primary` token.
        borderTopColor: 'var(--primary)',
        borderRightColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: 'transparent',
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// Progress-bar sub-component
// ---------------------------------------------------------------------------

interface ProgressBarProps {
  progress: number;
  size: NonNullable<LoadingStateProps['size']>;
  label: string;
}

function ProgressBar({ progress, size, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full max-w-xs flex flex-col gap-2">
      {/* Track */}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn(
          'w-full rounded-full overflow-hidden bg-primary/15',
          PROGRESS_BAR_HEIGHT_MAP[size],
        )}
      >
        {/* Fill — animated with CSS transform for GPU acceleration */}
        <div
          className={cn(
            'h-full rounded-full bg-primary',
            'transition-[width] duration-300 ease-out',
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {/* Percentage label */}
      <span
        className="text-xs font-medium text-muted-foreground tabular-nums"
        aria-hidden="true"
      >
        {clamped}%
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * LoadingState — accessible loading indicator with spinner and progress-bar variants.
 *
 * - `role="status"` + `aria-live="polite"` announces loading state to screen readers.
 * - Bilingual `aria-label` resolved from `useLanguage()`.
 * - Fully theme-aware via CSS custom properties (`var(--primary)`) + `useTheme()`.
 */
export function LoadingState({
  variant = 'spinner',
  label = DEFAULT_LABEL,
  progress = 0,
  size = 'md',
  className,
}: LoadingStateProps) {
  const { language } = useLanguage();
  const { theme } = useTheme();

  const resolvedLabel = label[language] ?? DEFAULT_LABEL[language];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={resolvedLabel}
      data-testid="loading-state"
      data-variant={variant}
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        className,
      )}
    >
      {variant === 'spinner' ? (
        <Spinner size={size} theme={theme} />
      ) : (
        <ProgressBar progress={progress} size={size} label={resolvedLabel} />
      )}

      {/* Visible label rendered below the indicator */}
      <span
        className="text-sm text-muted-foreground font-medium"
        aria-hidden="true"
      >
        {resolvedLabel}
      </span>
    </div>
  );
}

export default LoadingState;
