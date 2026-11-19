import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';

function calculateScrollProgress(
  scrollY: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0) return 0;
  return Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
}

describe('Property 5: Scroll Progress Accuracy', () => {
  test('when scrollY equals maxScroll, progress equals exactly 100', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 500, max: 5000 }),
        fc.integer({ min: 300, max: 800 }),
        (scrollHeight, clientHeight) => {
          fc.pre(scrollHeight > clientHeight);
          const maxScroll = scrollHeight - clientHeight;
          const progress = calculateScrollProgress(maxScroll, scrollHeight, clientHeight);
          return Math.abs(progress - 100) < 1e-9;
        }
      )
    );
  });

  test('when scrollY is 0 or negative, progress is 0', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 0 }),
        fc.integer({ min: 500, max: 5000 }),
        fc.integer({ min: 300, max: 800 }),
        (scrollY, scrollHeight, clientHeight) => {
          fc.pre(scrollHeight > clientHeight);
          return calculateScrollProgress(scrollY, scrollHeight, clientHeight) === 0;
        }
      )
    );
  });

  test('progress is always clamped between 0 and 100', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -500, max: 10000 }),
        fc.integer({ min: 500, max: 5000 }),
        fc.integer({ min: 300, max: 800 }),
        (scrollY, scrollHeight, clientHeight) => {
          const progress = calculateScrollProgress(scrollY, scrollHeight, clientHeight);
          return progress >= 0 && progress <= 100;
        }
      )
    );
  });

  test('progress is monotonically non-decreasing with increasing scrollY', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4000 }),
        fc.integer({ min: 1, max: 500 }),
        fc.integer({ min: 500, max: 5000 }),
        fc.integer({ min: 300, max: 800 }),
        (scrollY, delta, scrollHeight, clientHeight) => {
          fc.pre(scrollHeight > clientHeight);
          const p1 = calculateScrollProgress(scrollY, scrollHeight, clientHeight);
          const p2 = calculateScrollProgress(scrollY + delta, scrollHeight, clientHeight);
          return p2 >= p1;
        }
      )
    );
  });
});
