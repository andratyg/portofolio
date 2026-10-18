'use client';

import { useMemo } from 'react';
import { calculateReadingTime } from '@/lib/content-utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ReadingTimeResult {
  /** Estimated reading time, rounded up to the nearest minute (≥ 1). */
  minutes: number;
  /** Number of words in the stripped content. */
  wordCount: number;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Estimates reading time for a raw article content string.
 *
 * HTML tags are stripped before counting words so that markup does not
 * inflate the word count.
 *
 * @param content       - Raw text or HTML string to analyse.
 * @param wordsPerMinute - Reading speed; defaults to 200 wpm.
 * @returns `{ minutes, wordCount }` — memoised until `content` or
 *          `wordsPerMinute` changes.
 *
 * Requirements: 3.1
 */
export function useReadingTime(
  content: string,
  wordsPerMinute?: number
): ReadingTimeResult {
  return useMemo(() => {
    // Strip HTML tags so markup doesn't inflate the word count.
    const text = content.replace(/<[^>]+>/g, '');
    // Count non-empty whitespace-separated tokens.
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    // Delegate minute calculation to the shared utility (keeps rounding logic
    // in one place).  We pass wordCount as synthetic content so the utility's
    // internal strip-and-count produces the same number we already have.
    // Using calculateReadingTime directly requires re-stripping, so we call
    // it with the already-stripped text for consistency.
    const minutes = calculateReadingTime(text, wordsPerMinute ?? 200);

    return { minutes, wordCount };
  }, [content, wordsPerMinute]);
}
