"use client"

import React, { useEffect } from 'react';
import {
  WifiOff,
  ServerCrash,
  FileQuestion,
  ShieldOff,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme } from '@/components/providers/ThemeContext';
import { cn } from '@/lib/utils';
import type { ErrorStateProps } from '@/types/ui';

// ---------------------------------------------------------------------------
// Per-variant configuration
// ---------------------------------------------------------------------------

type VariantConfig = {
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  colorClass: string; // icon + accent colour
  bgClass: string;    // subtle background tint
  title: { id: string; en: string };
  description: { id: string; en: string };
};

const VARIANT_CONFIGS: Record<ErrorStateProps['variant'], VariantConfig> = {
  network: {
    Icon: WifiOff,
    colorClass: 'text-amber-500',
    bgClass: 'bg-amber-500/10',
    title: {
      id: 'Koneksi Gagal',
      en: 'Connection Failed',
    },
    description: {
      id: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
      en: 'Unable to reach the server. Check your internet connection and try again.',
    },
  },
  server: {
    Icon: ServerCrash,
    colorClass: 'text-red-500',
    bgClass: 'bg-red-500/10',
    title: {
      id: 'Kesalahan Server',
      en: 'Server Error',
    },
    description: {
      id: 'Terjadi kesalahan di sisi server. Tim kami sedang menangani masalah ini.',
      en: 'Something went wrong on our end. Our team is working on it.',
    },
  },
  'not-found': {
    Icon: FileQuestion,
    colorClass: 'text-sky-500',
    bgClass: 'bg-sky-500/10',
    title: {
      id: 'Halaman Tidak Ditemukan',
      en: 'Page Not Found',
    },
    description: {
      id: 'Konten yang Anda cari tidak tersedia atau telah dipindahkan.',
      en: 'The content you are looking for is unavailable or has been moved.',
    },
  },
  permission: {
    Icon: ShieldOff,
    colorClass: 'text-orange-500',
    bgClass: 'bg-orange-500/10',
    title: {
      id: 'Akses Ditolak',
      en: 'Access Denied',
    },
    description: {
      id: 'Anda tidak memiliki izin untuk melihat konten ini.',
      en: 'You do not have permission to view this content.',
    },
  },
  generic: {
    Icon: AlertCircle,
    colorClass: 'text-red-500',
    bgClass: 'bg-red-500/10',
    title: {
      id: 'Terjadi Kesalahan',
      en: 'Something Went Wrong',
    },
    description: {
      id: 'Terjadi kesalahan yang tidak terduga. Silakan coba lagi.',
      en: 'An unexpected error occurred. Please try again.',
    },
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * ErrorState — displays a user-friendly error UI for five error variants.
 *
 * Requirements: 5.3, 5.5
 *
 * - role="alert" for screen reader announcements
 * - Bilingual messages (Indonesian + English) via useLanguage()
 * - Theme-aware styling via useTheme() + cn()
 * - console.error on mount for developer debugging
 * - Optional retry button; hidden when onRetry is not provided
 * - Optional <details> element in dev mode when showDetails=true
 */
export function ErrorState({
  error,
  variant,
  onRetry,
  showDetails = false,
  className,
}: ErrorStateProps) {
  const { language } = useLanguage();
  const { theme } = useTheme();

  // Log the raw error to console for debugging (Requirement 5.5)
  useEffect(() => {
    console.error('[ErrorState]', error);
  }, [error]);

  const config = VARIANT_CONFIGS[variant];
  const { Icon } = config;

  const title = config.title[language];
  const description = config.description[language];
  const retryLabel = language === 'id' ? 'Coba Lagi' : 'Try Again';

  // Derive the error message string safely (never exposes raw stack traces)
  const errorMessage: string =
    error instanceof Error ? error.message : String(error);

  // Show the <details> element only in development mode
  const isDev = process.env.NODE_ENV === 'development';
  const canShowDetails = showDetails && isDev;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn(
        // Base layout
        'flex flex-col items-center justify-center gap-5 rounded-2xl p-8 text-center',
        // Theme-adaptive border & background
        'border border-border/40 bg-card/60 backdrop-blur-sm',
        // Theme-specific overrides
        theme === 'dark' && 'border-white/10 bg-white/5',
        theme === 'liquid' && 'border-primary/20 bg-primary/5',
        className,
      )}
    >
      {/* Icon badge */}
      <div
        className={cn(
          'flex h-16 w-16 items-center justify-center rounded-full',
          config.bgClass,
        )}
      >
        <Icon
          className={cn('h-8 w-8', config.colorClass)}
          aria-hidden="true"
        />
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h3>

      {/* Description */}
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {/* Optional technical details in dev mode */}
      {canShowDetails && (
        <details className="w-full max-w-sm rounded-lg border border-border/40 text-left text-xs">
          <summary className="cursor-pointer select-none px-3 py-2 text-muted-foreground hover:text-foreground">
            {language === 'id' ? 'Detail Teknis' : 'Technical Details'}
          </summary>
          <pre className="overflow-auto whitespace-pre-wrap break-all px-3 pb-3 pt-1 font-mono text-xs text-muted-foreground">
            {errorMessage}
          </pre>
        </details>
      )}

      {/* Retry button — hidden when onRetry is not provided (Requirement 5.3) */}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          aria-label={retryLabel}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-5 py-2.5',
            'text-sm font-medium transition-all duration-200',
            'bg-primary text-primary-foreground',
            'hover:opacity-90 active:scale-95',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          )}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
