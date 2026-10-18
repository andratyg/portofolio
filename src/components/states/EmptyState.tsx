"use client";

import React from 'react';
import { Database, Search, Lock, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme } from '@/components/providers/ThemeContext';
import type { EmptyStateProps } from '@/types/ui';

// ---------------------------------------------------------------------------
// Default variant illustrations
// ---------------------------------------------------------------------------

const DEFAULT_ICONS: Record<EmptyStateProps['variant'], React.ReactNode> = {
  'no-data': (
    <Database
      className="h-12 w-12 text-muted-foreground"
      aria-hidden="true"
    />
  ),
  'no-results': (
    <Search
      className="h-12 w-12 text-muted-foreground"
      aria-hidden="true"
    />
  ),
  'no-access': (
    <Lock
      className="h-12 w-12 text-muted-foreground"
      aria-hidden="true"
    />
  ),
  'coming-soon': (
    <Clock
      className="h-12 w-12 text-muted-foreground"
      aria-hidden="true"
    />
  ),
};

// ---------------------------------------------------------------------------
// Theme-aware accent colour helper
// ---------------------------------------------------------------------------

/** Maps each variant to a subtle background ring colour using theme tokens. */
function getVariantAccentClass(
  variant: EmptyStateProps['variant'],
  theme: string,
): string {
  const isDark =
    theme === 'dark' || theme === 'ramadan' || theme === 'imlek' || theme === 'natal';

  switch (variant) {
    case 'no-data':
      return isDark ? 'bg-primary/10 ring-primary/20' : 'bg-primary/8 ring-primary/15';
    case 'no-results':
      return isDark ? 'bg-muted/20 ring-muted/30' : 'bg-muted/30 ring-muted/20';
    case 'no-access':
      return isDark
        ? 'bg-destructive/10 ring-destructive/20'
        : 'bg-destructive/8 ring-destructive/15';
    case 'coming-soon':
      return isDark ? 'bg-accent/15 ring-accent/25' : 'bg-accent/10 ring-accent/20';
    default:
      return 'bg-muted/20 ring-muted/20';
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * EmptyState — displays a friendly message when a section has no content.
 *
 * Variants: `no-data`, `no-results`, `no-access`, `coming-soon`
 * Bilingual: title + description + action label resolved via `useLanguage()`
 * Theme-aware: icon ring + button colours via `useTheme()` + `cn()`
 */
export function EmptyState({
  variant,
  title,
  description,
  illustration,
  action,
  suggestions,
}: EmptyStateProps) {
  const { language } = useLanguage();
  const { theme } = useTheme();

  const resolvedTitle = title[language];
  const resolvedDescription = description[language];
  const resolvedActionLabel = action?.label[language];
  const accentClass = getVariantAccentClass(variant, theme);

  return (
    <div
      data-testid={`empty-state-${variant}`}
      role="status"
      aria-label={resolvedTitle}
      className={cn(
        // Layout
        'flex flex-col items-center justify-center text-center px-6 py-16 gap-6',
        // Card shell
        'rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm',
        // Subtle shadow
        'shadow-sm',
      )}
    >
      {/* Illustration / icon */}
      <div
        className={cn(
          'flex items-center justify-center w-20 h-20 rounded-2xl ring-1',
          accentClass,
        )}
      >
        {illustration ?? DEFAULT_ICONS[variant]}
      </div>

      {/* Title */}
      <div className="space-y-2 max-w-sm">
        <h3
          className={cn(
            'text-lg font-bold text-foreground tracking-tight leading-snug',
          )}
        >
          {resolvedTitle}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {resolvedDescription}
        </p>
      </div>

      {/* Suggestions list (for no-results) */}
      {suggestions && suggestions.length > 0 && (
        <ul className="text-left text-xs text-muted-foreground space-y-1.5 w-full max-w-xs list-none">
          {suggestions.map((suggestion, index) => (
            <li
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              className="flex items-start gap-2"
            >
              <span
                className="mt-0.5 h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0"
                aria-hidden="true"
              />
              <span>{suggestion}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Action button */}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={cn(
            // Base
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold',
            // Colours — use primary token for theme-awareness
            'bg-primary text-primary-foreground',
            // Hover / focus
            'hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            // Motion
            'transition-all duration-150 active:scale-95',
          )}
        >
          {action.icon && (
            <span aria-hidden="true" className="shrink-0">
              {action.icon}
            </span>
          )}
          {resolvedActionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
