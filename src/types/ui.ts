/**
 * Shared UI TypeScript interfaces for the UX/UI improvements feature.
 * Covers form validation, async state, scroll state, content metadata,
 * navigation, filtering, and reusable state component props.
 */

import type React from 'react';

// ---------------------------------------------------------------------------
// Form Validation
// ---------------------------------------------------------------------------

/** A single validation rule applied to a form field. */
export interface ValidationRule {
  type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  /** Rule-specific value (e.g., `5` for minLength, a RegExp string for pattern). */
  value?: unknown;
  /** Bilingual error message shown when this rule fails. */
  message: { id: string; en: string };
  /** Custom validator function used when `type === 'custom'`. */
  validator?: (value: string) => boolean;
}

/** Props exposed to children via the FormValidator render prop. */
export interface FormFieldProps {
  isValid: boolean;
  errors: string[];
  /** Checkmark or error icon rendered next to the field. */
  validationIcon: React.ReactNode;
  /** ID string for `aria-describedby` linking the field to its error message. */
  ariaDescribedBy: string;
}

/** Complete state for a generic managed form. */
export interface FormState<T> {
  values: T;
  errors: Record<keyof T, string[]>;
  touched: Record<keyof T, boolean>;
  isValid: boolean;
  isSubmitting: boolean;
  submitCount: number;
}

/** Result returned by `validateField`. */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  /** Timestamp used for cache invalidation. */
  validatedAt: number;
}

// ---------------------------------------------------------------------------
// Async / Loading State
// ---------------------------------------------------------------------------

/** The four states of an async data-fetch lifecycle. */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/** Generic wrapper for any async resource. */
export interface AsyncState<T> {
  data: T | null;
  state: LoadingState;
  error: Error | null;
  /** Unix timestamp of the last state update. */
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Scroll State
// ---------------------------------------------------------------------------

/** Scroll position and derived values returned by `use-scroll-progress`. */
export interface ScrollState {
  scrollY: number;
  /** Scroll percentage (0–100). */
  scrollProgress: number;
  direction: 'up' | 'down' | 'none';
  isAtTop: boolean;
  isAtBottom: boolean;
  /** ID of the section currently visible in the viewport. */
  activeSection: string | null;
}

// ---------------------------------------------------------------------------
// Content Metadata
// ---------------------------------------------------------------------------

/** A single heading extracted from article HTML. */
export interface TOCItem {
  /** Generated anchor ID (kebab-cased heading text). */
  id: string;
  /** Heading level 1–6. */
  level: number;
  text: string;
}

/** Metadata derived from article content analysis. */
export interface ContentMetadata {
  wordCount: number;
  /** Estimated reading time in minutes. */
  readingTime: number;
  headings: TOCItem[];
  images: { src: string; alt: string }[];
  links: { href: string; text: string }[];
  publishedAt?: Date;
  lastModified?: Date;
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

/** A single crumb in a breadcrumb trail. */
export interface BreadcrumbItem {
  /** Bilingual display label. */
  label: { id: string; en: string };
  href: string;
  /** Optional leading icon (decorative, should be `aria-hidden`). */
  icon?: React.ReactNode;
}

// ---------------------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------------------

/** A single active filter applied to a content list. */
export interface Filter {
  id: string;
  /** Bilingual display label for the badge. */
  label: { id: string; en: string };
  value: unknown;
  /** Optional grouping category (e.g. "Technology", "Type"). */
  category?: string;
}

// ---------------------------------------------------------------------------
// State Components
// ---------------------------------------------------------------------------

/** Props for the EmptyState component. */
export interface EmptyStateProps {
  variant: 'no-data' | 'no-results' | 'no-access' | 'coming-soon';
  title: { id: string; en: string };
  description: { id: string; en: string };
  /** Optional illustration or icon rendered above the title. */
  illustration?: React.ReactNode;
  action?: {
    label: { id: string; en: string };
    onClick: () => void;
    icon?: React.ReactNode;
  };
  /** Optional suggestion strings shown in a bullet list (for `no-results`). */
  suggestions?: string[];
}

/** Props for the ErrorState component. */
export interface ErrorStateProps {
  error: Error | string;
  variant: 'network' | 'server' | 'not-found' | 'permission' | 'generic';
  /** Callback for the retry button; omit to hide the button. */
  onRetry?: () => void;
  /** Show technical error details in development mode. */
  showDetails?: boolean;
  className?: string;
}
