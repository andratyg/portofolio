"use client";

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { ImageFallback } from '@/components/loading/ImageFallback';

/**
 * ProgressiveImage — next/image wrapper with blur-up LQIP, error fallback cascade,
 * and CLS prevention.
 *
 * Requirements: 2.3, 2.4, 5.4
 *
 * Error cascade:
 *   1. src          (primary)
 *   2. fallbackSrc  (if provided)
 *   3. ImageFallback (generic SVG placeholder — always last resort)
 */

export interface ProgressiveImageProps {
  /** Primary image URL. */
  src: string;
  /** Accessible alt text. Pass "" for decorative images. */
  alt: string;
  /** Explicit pixel width — required to achieve CLS = 0. */
  width: number;
  /** Explicit pixel height — required to achieve CLS = 0. */
  height: number;
  /** Base64-encoded LQIP data URI. Activates blur-up placeholder. */
  blurDataURL?: string;
  /** Fallback image URL tried before the generic SVG placeholder. */
  fallbackSrc?: string;
  /** Set true for above-the-fold images to disable lazy loading. */
  priority?: boolean;
  className?: string;
  /** Called after the image has fully loaded and decoded. */
  onLoadComplete?: () => void;
  /** Called when the image fails even after all fallbacks are exhausted. */
  onError?: (error: Error) => void;
}

/**
 * Internal state tracking which source is currently being displayed.
 * - "primary"  → trying `src`
 * - "fallback" → trying `fallbackSrc`
 * - "none"     → all sources failed; render <ImageFallback>
 */
type ImageSource = 'primary' | 'fallback' | 'none';

export function ProgressiveImage({
  src,
  alt,
  width,
  height,
  blurDataURL,
  fallbackSrc,
  priority = false,
  className,
  onLoadComplete,
  onError,
}: ProgressiveImageProps) {
  const [sourceState, setSourceState] = useState<ImageSource>('primary');

  /** Called when next/image fires onError. Advances through the fallback cascade. */
  const handleError = useCallback(() => {
    setSourceState((prev) => {
      if (prev === 'primary' && fallbackSrc) {
        // Move to fallback image
        return 'fallback';
      }
      // All sources exhausted — switch to SVG placeholder
      onError?.(new Error(`Image failed to load: ${src}`));
      return 'none';
    });
  }, [fallbackSrc, onError, src]);

  /** Called when next/image fires onLoad (image fully loaded). */
  const handleLoad = useCallback(() => {
    onLoadComplete?.();
  }, [onLoadComplete]);

  // ── Render generic placeholder when all sources are exhausted ──────────────
  if (sourceState === 'none') {
    return (
      <ImageFallback
        width={width}
        height={height}
        alt={alt}
        className={className}
      />
    );
  }

  // ── Determine the active src based on current state ────────────────────────
  const activeSrc =
    sourceState === 'fallback' && fallbackSrc ? fallbackSrc : src;

  // ── Build blur-up props (only on primary source, only when data URL provided) ─
  const blurProps =
    sourceState === 'primary' && blurDataURL
      ? ({
          placeholder: 'blur' as const,
          blurDataURL,
        } satisfies { placeholder: 'blur'; blurDataURL: string })
      : { placeholder: 'empty' as const };

  return (
    <Image
      src={activeSrc}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={cn('object-cover', className)}
      onLoad={handleLoad}
      onError={handleError}
      {...blurProps}
    />
  );
}
