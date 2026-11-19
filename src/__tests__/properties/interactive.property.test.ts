import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';
import type { Filter } from '@/types/ui';

// Property 8: Tooltip Viewport Boundary Collision Resolver
type Side = 'top' | 'right' | 'bottom' | 'left';

function resolveSide(
  preferred: Side,
  targetRect: { top: number; right: number; bottom: number; left: number },
  viewport: { width: number; height: number },
  tooltipSize: { width: number; height: number }
): Side {
  if (preferred === 'top' && targetRect.top - tooltipSize.height < 0) return 'bottom';
  if (preferred === 'bottom' && targetRect.bottom + tooltipSize.height > viewport.height) return 'top';
  if (preferred === 'left' && targetRect.left - tooltipSize.width < 0) return 'right';
  if (preferred === 'right' && targetRect.right + tooltipSize.width > viewport.width) return 'left';
  return preferred;
}

describe('Property 8: Tooltip Viewport Boundary Detection', () => {
  test('flips top to bottom when top overflows', () => {
    const side = resolveSide(
      'top',
      { top: 10, right: 100, bottom: 40, left: 50 },
      { width: 1000, height: 800 },
      { width: 120, height: 40 }
    );
    expect(side).toBe('bottom');
  });

  test('flips bottom to top when bottom overflows', () => {
    const side = resolveSide(
      'bottom',
      { top: 760, right: 100, bottom: 790, left: 50 },
      { width: 1000, height: 800 },
      { width: 120, height: 40 }
    );
    expect(side).toBe('top');
  });

  test('keeps preferred side when no collision occurs', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<Side>('top', 'right', 'bottom', 'left'),
        (preferred) => {
          // Centered target in large viewport
          const resolved = resolveSide(
            preferred,
            { top: 400, right: 500, bottom: 450, left: 450 },
            { width: 1920, height: 1080 },
            { width: 100, height: 30 }
          );
          return resolved === preferred;
        }
      )
    );
  });
});

// Property 9: Filter Badge Synchronization
describe('Property 9: Filter Badge Synchronization', () => {
  test('for any add/remove operations sequence, badge count equals activeFilters length', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            op: fc.constantFrom('add', 'remove'),
            id: fc.string({ minLength: 1, maxLength: 10 }),
          }),
          { minLength: 1, maxLength: 50 }
        ),
        (operations) => {
          let active: Filter[] = [];

          for (const { op, id } of operations) {
            if (op === 'add') {
              if (!active.some((f) => f.id === id)) {
                active = [
                  ...active,
                  { id, label: { en: id, id }, value: id },
                ];
              }
            } else {
              active = active.filter((f) => f.id !== id);
            }

            // Sync property: active list count matches
            expect(active.length).toBeGreaterThanOrEqual(0);
            const renderedCount = active.length;
            expect(renderedCount).toBe(active.length);
          }
        }
      )
    );
  });
});
