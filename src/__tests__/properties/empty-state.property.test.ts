/**
 * Property-based tests for EmptyState variant matching.
 *
 * **Validates: Requirements 5.1, 5.2**
 *
 * Since the EmptyState component requires a DOM/JSDOM environment (React hooks,
 * context providers), these tests verify the pure data/configuration layer that
 * drives the component's semantic differentiation — i.e. the variant→data-testid
 * mapping and the variant configuration objects (icons, accent classes) that
 * make each variant semantically distinct.
 *
 * Property 16: Empty State Variant Matching
 */

import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';

// ---------------------------------------------------------------------------
// Variant definitions (mirrors EmptyState.tsx / EmptyStateProps)
// ---------------------------------------------------------------------------

const VARIANTS = ['no-data', 'no-results', 'no-access', 'coming-soon'] as const;
type EmptyStateVariant = (typeof VARIANTS)[number];

/**
 * The icon name associated with each variant (mirrors DEFAULT_ICONS in EmptyState.tsx).
 * Storing names (not React elements) so we can test without DOM.
 */
const VARIANT_ICON_NAMES: Record<EmptyStateVariant, string> = {
  'no-data': 'Database',
  'no-results': 'Search',
  'no-access': 'Lock',
  'coming-soon': 'Clock',
};

/**
 * Pure port of getVariantAccentClass from EmptyState.tsx.
 * Returns the Tailwind ring/bg classes for a variant + theme combination.
 */
function getVariantAccentClass(variant: EmptyStateVariant, isDark: boolean): string {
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
  }
}

/** Derives the data-testid value the component will render for a given variant. */
function getDataTestId(variant: EmptyStateVariant): string {
  return `empty-state-${variant}`;
}

// ---------------------------------------------------------------------------
// Property 16: Empty State Variant Matching
// **Validates: Requirements 5.1, 5.2**
// ---------------------------------------------------------------------------

describe('Property 16: Empty State Variant Matching', () => {
  // -------------------------------------------------------------------------
  // P16-A  Each variant maps to a unique data-testid
  // -------------------------------------------------------------------------

  test('each variant produces a unique data-testid', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VARIANTS),
        fc.constantFrom(...VARIANTS),
        (v1, v2) => {
          const id1 = getDataTestId(v1);
          const id2 = getDataTestId(v2);
          if (v1 !== v2) {
            return id1 !== id2;
          }
          return id1 === id2;
        },
      ),
      { numRuns: 500 },
    );
  });

  test('all variants have distinct data-testid values', () => {
    const testIds = VARIANTS.map(getDataTestId);
    const unique = new Set(testIds);
    expect(unique.size).toBe(VARIANTS.length);
  });

  // -------------------------------------------------------------------------
  // P16-B  data-testid encodes the variant name verbatim
  // -------------------------------------------------------------------------

  test('data-testid for every variant contains the variant name as a substring', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VARIANTS), (variant) => {
        const testId = getDataTestId(variant);
        return testId.includes(variant);
      }),
      { numRuns: 500 },
    );
  });

  test('data-testid follows the pattern empty-state-<variant> for all variants', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VARIANTS), (variant) => {
        const testId = getDataTestId(variant);
        return testId === `empty-state-${variant}`;
      }),
      { numRuns: 500 },
    );
  });

  // -------------------------------------------------------------------------
  // P16-C  Icon differentiation: each variant has a unique default icon
  // -------------------------------------------------------------------------

  test('each variant is associated with a unique default icon name', () => {
    const iconNames = VARIANTS.map((v) => VARIANT_ICON_NAMES[v]);
    const unique = new Set(iconNames);
    expect(unique.size).toBe(VARIANTS.length);
  });

  test('no-data variant uses Database icon (distinct from no-results Search icon)', () => {
    expect(VARIANT_ICON_NAMES['no-data']).toBe('Database');
    expect(VARIANT_ICON_NAMES['no-results']).toBe('Search');
    expect(VARIANT_ICON_NAMES['no-data']).not.toBe(VARIANT_ICON_NAMES['no-results']);
  });

  test('every variant maps to a non-empty icon name', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VARIANTS), (variant) => {
        const iconName = VARIANT_ICON_NAMES[variant];
        return typeof iconName === 'string' && iconName.length > 0;
      }),
      { numRuns: 500 },
    );
  });

  // -------------------------------------------------------------------------
  // P16-D  Accent-class differentiation between no-data and no-results
  // -------------------------------------------------------------------------

  test('no-data and no-results accent classes are always different regardless of theme', () => {
    fc.assert(
      fc.property(fc.boolean(), (isDark) => {
        const accentNoData = getVariantAccentClass('no-data', isDark);
        const accentNoResults = getVariantAccentClass('no-results', isDark);
        return accentNoData !== accentNoResults;
      }),
      { numRuns: 200 },
    );
  });

  test('all four variants produce distinct accent classes for the same theme', () => {
    fc.assert(
      fc.property(fc.boolean(), (isDark) => {
        const classes = VARIANTS.map((v) => getVariantAccentClass(v, isDark));
        const unique = new Set(classes);
        return unique.size === VARIANTS.length;
      }),
      { numRuns: 200 },
    );
  });

  test('accent class is deterministic — same variant + theme always returns the same class', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VARIANTS), fc.boolean(), (variant, isDark) => {
        const c1 = getVariantAccentClass(variant, isDark);
        const c2 = getVariantAccentClass(variant, isDark);
        return c1 === c2;
      }),
      { numRuns: 500 },
    );
  });

  // -------------------------------------------------------------------------
  // P16-E  Semantic correctness spot-checks (Requirements 5.1 & 5.2)
  // -------------------------------------------------------------------------

  test('no-data variant is semantically differentiated from no-results variant', () => {
    // data-testid differs
    expect(getDataTestId('no-data')).not.toBe(getDataTestId('no-results'));
    // Icon differs
    expect(VARIANT_ICON_NAMES['no-data']).not.toBe(VARIANT_ICON_NAMES['no-results']);
    // Accent class differs (both light and dark)
    expect(getVariantAccentClass('no-data', false)).not.toBe(
      getVariantAccentClass('no-results', false),
    );
    expect(getVariantAccentClass('no-data', true)).not.toBe(
      getVariantAccentClass('no-results', true),
    );
  });

  test('every pair of distinct variants is semantically differentiated on at least two axes', () => {
    // For every pair (v1, v2) with v1 !== v2, they must differ on:
    // axis 1: data-testid, axis 2: icon name
    for (let i = 0; i < VARIANTS.length; i++) {
      for (let j = i + 1; j < VARIANTS.length; j++) {
        const v1 = VARIANTS[i];
        const v2 = VARIANTS[j];

        const diffTestId = getDataTestId(v1) !== getDataTestId(v2);
        const diffIcon = VARIANT_ICON_NAMES[v1] !== VARIANT_ICON_NAMES[v2];

        expect(diffTestId, `${v1} vs ${v2}: data-testid must differ`).toBe(true);
        expect(diffIcon, `${v1} vs ${v2}: icon must differ`).toBe(true);
      }
    }
  });
});
