"use client"

import React, { useState, useEffect, useRef } from 'react';
import { ErrorState } from '@/components/states/ErrorState';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ContentLoaderProps<T> {
  /** Raw data array from the data source. `null` or `undefined` means not yet fetched. */
  data: T[] | null | undefined;
  /** Whether a fetch is currently in flight. */
  isLoading: boolean;
  /** Error object if the last fetch failed. */
  error?: Error | null;
  /** Skeleton component rendered while loading. */
  skeleton: React.ReactNode;
  /** Empty-state component rendered when data is an empty array. */
  emptyState: React.ReactNode;
  /** Optional custom error state. Falls back to <ErrorState variant="generic" />. */
  errorState?: React.ReactNode;
  /** Render prop called with the non-empty data array when ready. */
  children: (data: T[]) => React.ReactNode;
  /**
   * Minimum time (ms) that the skeleton is shown after loading starts.
   * Prevents a jarring flash when data arrives almost immediately.
   * Default: 300
   */
  minLoadingTime?: number;
}

// ---------------------------------------------------------------------------
// Internal state-machine type
// ---------------------------------------------------------------------------

type Phase = 'idle' | 'loading' | 'success' | 'empty' | 'error';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * ContentLoader — a generic state-machine wrapper for async data.
 *
 * State machine:
 *   idle → loading → success  (data is a non-empty array)
 *                  → empty    (data is an empty array)
 *                  → error    (error prop is truthy)
 *
 * Requirements: 2.1, 2.4, 2.5
 *
 * Key behaviours:
 * - Shows `skeleton` immediately when isLoading becomes true.
 * - Enforces `minLoadingTime` before transitioning away from skeleton
 *   to prevent content flash on fast connections.
 * - Shows `errorState` (or a default <ErrorState />) when `error` is set.
 * - Shows `emptyState` when `data` is an empty array [].
 * - Calls `children(data)` render prop when data has items.
 */
export function ContentLoader<T>({
  data,
  isLoading,
  error,
  skeleton,
  emptyState,
  errorState,
  children,
  minLoadingTime = 300,
}: ContentLoaderProps<T>) {
  /**
   * `showSkeleton` controls whether we display the skeleton.
   * It starts as true when loading begins and stays true until
   * BOTH: the real loading is done AND the minimum time has elapsed.
   */
  const [showSkeleton, setShowSkeleton] = useState<boolean>(isLoading);

  /**
   * Track the timestamp when loading started so we can compute how
   * much of the minimum time remains once data arrives.
   */
  const loadingStartRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isLoading) {
      // Loading just started (or restarted)
      loadingStartRef.current = Date.now();
      setShowSkeleton(true);

      // Clear any pending timer from a previous cycle
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    } else {
      // Loading finished — calculate remaining minimum time
      const elapsed =
        loadingStartRef.current !== null
          ? Date.now() - loadingStartRef.current
          : minLoadingTime;

      const remaining = Math.max(0, minLoadingTime - elapsed);

      if (remaining > 0) {
        timerRef.current = setTimeout(() => {
          setShowSkeleton(false);
          timerRef.current = null;
        }, remaining);
      } else {
        setShowSkeleton(false);
      }
    }

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  // ------------------------------------------------------------------
  // Derive the current phase
  // ------------------------------------------------------------------
  const phase: Phase = (() => {
    if (showSkeleton) return 'loading';
    if (error) return 'error';
    if (Array.isArray(data) && data.length === 0) return 'empty';
    if (Array.isArray(data) && data.length > 0) return 'success';
    return 'idle';
  })();

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  if (phase === 'loading' || phase === 'idle') {
    // Show skeleton for both idle (initial) and active loading states
    return <>{skeleton}</>;
  }

  if (phase === 'error') {
    if (errorState) {
      return <>{errorState}</>;
    }
    return (
      <ErrorState
        error={error instanceof Error ? error : new Error(String(error ?? 'Unknown error'))}
        variant="generic"
      />
    );
  }

  if (phase === 'empty') {
    return <>{emptyState}</>;
  }

  // phase === 'success'
  return <>{children(data as T[])}</>;
}
