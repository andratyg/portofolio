import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';
import { getContrastRatio, meetsWCAGAA, generateId } from '@/lib/accessibility';

describe('Property 4: ARIA ID Generation Stability', () => {
  test('generateId produces distinct IDs monotonically', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const id = generateId('field');
      expect(ids.has(id)).toBe(false);
      ids.add(id);
      expect(id.startsWith('field-')).toBe(true);
    }
  });
});

describe('Property 13: Theme Contrast Compliance', () => {
  test('contrast ratio is symmetric (fg, bg) === (bg, fg)', () => {
    fc.assert(
      fc.property(
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        (c1, c2) => {
          const r1 = getContrastRatio(`#${c1}`, `#${c2}`);
          const r2 = getContrastRatio(`#${c2}`, `#${c1}`);
          return Math.abs(r1 - r2) < 1e-6;
        }
      )
    );
  });

  test('contrast ratio is bounded between 1 and 21', () => {
    fc.assert(
      fc.property(
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        (c1, c2) => {
          const ratio = getContrastRatio(`#${c1}`, `#${c2}`);
          return ratio >= 1 && ratio <= 21;
        }
      )
    );
  });

  test('identical colors have contrast ratio of exactly 1', () => {
    fc.assert(
      fc.property(fc.hexaString({ minLength: 6, maxLength: 6 }), (c) => {
        const ratio = getContrastRatio(`#${c}`, `#${c}`);
        return Math.abs(ratio - 1) < 1e-6;
      })
    );
  });

  test('black on white meets WCAG AA', () => {
    expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(meetsWCAGAA('#000000', '#ffffff')).toBe(true);
    expect(meetsWCAGAA('#000000', '#ffffff', true)).toBe(true);
  });

  test('low contrast pair fails WCAG AA', () => {
    expect(meetsWCAGAA('#777777', '#888888')).toBe(false);
  });
});
