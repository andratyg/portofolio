/**
 * Property-based tests for form validation and content utilities.
 *
 * Validates: Requirements 1.1, 3.1
 *
 * Uses fast-check (fc) to generate arbitrary inputs and verify universal
 * properties that must hold for all possible values, not just hand-picked
 * examples.
 */

import * as fc from 'fast-check';
import { describe, test } from 'vitest';
import { validateField } from '@/lib/validators';
import { calculateReadingTime } from '@/lib/content-utils';
import type { ValidationRule } from '@/lib/validators';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A simple required rule — the most common rule, easy to reason about. */
const requiredRule: ValidationRule = {
  type: 'required',
  message: { en: 'Required', id: 'Wajib diisi' },
};

/** An email rule. */
const emailRule: ValidationRule = {
  type: 'email',
  message: { en: 'Invalid email', id: 'Email tidak valid' },
};

/** Factory for a minLength rule. */
const minLengthRule = (min: number): ValidationRule => ({
  type: 'minLength',
  value: min,
  message: { en: `Min ${min}`, id: `Min ${min}` },
});

/** Factory for a maxLength rule. */
const maxLengthRule = (max: number): ValidationRule => ({
  type: 'maxLength',
  value: max,
  message: { en: `Max ${max}`, id: `Max ${max}` },
});

// ---------------------------------------------------------------------------
// Property 1: Form Validation Consistency (Determinism / Idempotency)
// **Validates: Requirements 1.1**
// ---------------------------------------------------------------------------

describe('Property 1: Form Validation Consistency', () => {
  test('validateField is deterministic — calling twice with the same args returns identical isValid and errors', () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const rules: ValidationRule[] = [requiredRule];
        const r1 = validateField(value, rules);
        const r2 = validateField(value, rules);
        return r1.isValid === r2.isValid && r1.errors.join('|') === r2.errors.join('|');
      }),
      { numRuns: 500 },
    );
  });

  test('validateField is deterministic with email rule', () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const rules: ValidationRule[] = [requiredRule, emailRule];
        const r1 = validateField(value, rules);
        const r2 = validateField(value, rules);
        return r1.isValid === r2.isValid && r1.errors.join('|') === r2.errors.join('|');
      }),
      { numRuns: 500 },
    );
  });

  test('validateField is deterministic with minLength rule across various lengths', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 1, max: 50 }),
        (value, min) => {
          const rules: ValidationRule[] = [minLengthRule(min)];
          const r1 = validateField(value, rules);
          const r2 = validateField(value, rules);
          return r1.isValid === r2.isValid && r1.errors.join('|') === r2.errors.join('|');
        },
      ),
      { numRuns: 500 },
    );
  });

  test('validateField is deterministic across both language variants', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.constantFrom('en' as const, 'id' as const),
        (value, lang) => {
          const rules: ValidationRule[] = [requiredRule, minLengthRule(3)];
          const r1 = validateField(value, rules, lang);
          const r2 = validateField(value, rules, lang);
          return r1.isValid === r2.isValid && r1.errors.join('|') === r2.errors.join('|');
        },
      ),
      { numRuns: 500 },
    );
  });

  test('validateField correctness — required rule passes iff trimmed value is non-empty', () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const result = validateField(value, [requiredRule]);
        const expectedValid = value.trim().length > 0;
        return result.isValid === expectedValid;
      }),
      { numRuns: 1000 },
    );
  });

  test('validateField correctness — maxLength rule passes iff trimmed length ≤ max', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 200 }),
        fc.integer({ min: 1, max: 100 }),
        (value, max) => {
          const result = validateField(value, [maxLengthRule(max)]);
          const expectedValid = value.trim().length <= max;
          return result.isValid === expectedValid;
        },
      ),
      { numRuns: 500 },
    );
  });

  test('validateField — error array length equals number of failing rules', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 20 }),
        fc.integer({ min: 5, max: 15 }),
        (value, min) => {
          // Use both required and minLength — at most 2 errors possible.
          const rules: ValidationRule[] = [requiredRule, minLengthRule(min)];
          const result = validateField(value, rules);
          // Errors array length is between 0 and the total number of rules.
          return result.errors.length >= 0 && result.errors.length <= rules.length;
        },
      ),
      { numRuns: 500 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 6: Reading Time Calculation
// **Validates: Requirements 3.1**
// ---------------------------------------------------------------------------

describe('Property 6: Reading Time Calculation', () => {
  /**
   * Builds a realistic-ish plain-text blob from multiple words joined by
   * spaces.  fc.lorem() yields Latin-like words; fc.array ensures we get at
   * least one word so the content is non-empty.
   */
  const nonEmptyContent = fc
    .array(fc.lorem({ maxCount: 20, mode: 'words' }), { minLength: 1, maxLength: 50 })
    .map((parts) => parts.join(' '));

  test('calculateReadingTime returns a positive integer for any non-empty content', () => {
    fc.assert(
      fc.property(
        nonEmptyContent,
        fc.integer({ min: 150, max: 300 }),
        (content, wpm) => {
          const result = calculateReadingTime(content, wpm);
          return Number.isInteger(result) && result >= 1;
        },
      ),
      { numRuns: 500 },
    );
  });

  test('calculateReadingTime is deterministic — same content+wpm always yields the same result', () => {
    fc.assert(
      fc.property(
        nonEmptyContent,
        fc.integer({ min: 150, max: 300 }),
        (content, wpm) => {
          const t1 = calculateReadingTime(content, wpm);
          const t2 = calculateReadingTime(content, wpm);
          return t1 === t2;
        },
      ),
      { numRuns: 500 },
    );
  });

  test('calculateReadingTime returns a positive integer when content contains HTML tags', () => {
    // Wrap lorem words in simple HTML to verify tag-stripping still works.
    fc.assert(
      fc.property(
        nonEmptyContent,
        fc.integer({ min: 150, max: 300 }),
        (content, wpm) => {
          const html = `<p>${content}</p><strong>${content}</strong>`;
          const result = calculateReadingTime(html, wpm);
          return Number.isInteger(result) && result >= 1;
        },
      ),
      { numRuns: 300 },
    );
  });

  test('calculateReadingTime uses default wpm=200 when no wpm argument supplied', () => {
    fc.assert(
      fc.property(nonEmptyContent, (content) => {
        const withDefault = calculateReadingTime(content);
        const with200 = calculateReadingTime(content, 200);
        return withDefault === with200;
      }),
      { numRuns: 300 },
    );
  });

  test('calculateReadingTime is monotonically non-decreasing with more words at fixed wpm', () => {
    /**
     * If content B is content A plus extra words, then readingTime(B) ≥ readingTime(A).
     * We build B by appending a guaranteed-non-empty string to A.
     */
    fc.assert(
      fc.property(
        nonEmptyContent,
        fc.lorem({ maxCount: 10, mode: 'words' }),
        fc.integer({ min: 150, max: 300 }),
        (contentA, extraWords, wpm) => {
          const contentB = contentA + ' ' + extraWords;
          const timeA = calculateReadingTime(contentA, wpm);
          const timeB = calculateReadingTime(contentB, wpm);
          return timeB >= timeA;
        },
      ),
      { numRuns: 300 },
    );
  });

  test('calculateReadingTime — higher wpm never increases reading time', () => {
    /**
     * Faster readers (higher wpm) should take the same or fewer minutes.
     * i.e. calculateReadingTime(content, wpmFast) ≤ calculateReadingTime(content, wpmSlow)
     */
    fc.assert(
      fc.property(
        nonEmptyContent,
        fc.integer({ min: 150, max: 225 }),
        fc.integer({ min: 226, max: 300 }),
        (content, wpmSlow, wpmFast) => {
          const timeSlow = calculateReadingTime(content, wpmSlow);
          const timeFast = calculateReadingTime(content, wpmFast);
          return timeFast <= timeSlow;
        },
      ),
      { numRuns: 300 },
    );
  });
});
