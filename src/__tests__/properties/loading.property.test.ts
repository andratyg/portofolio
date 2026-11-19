import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';

// Property 3: Image Fallback Cascade state machine
type ImageSource = 'primary' | 'fallback' | 'none';

function nextFallbackState(current: ImageSource, hasFallback: boolean): ImageSource {
  if (current === 'primary' && hasFallback) return 'fallback';
  return 'none';
}

describe('Property 3: Image Fallback Cascade', () => {
  test('primary with fallback transitions to fallback on first error', () => {
    expect(nextFallbackState('primary', true)).toBe('fallback');
  });

  test('primary without fallback transitions directly to none on error', () => {
    expect(nextFallbackState('primary', false)).toBe('none');
  });

  test('fallback transitions to none on error regardless of hasFallback flag', () => {
    fc.assert(
      fc.property(fc.boolean(), (hasFallback) => {
        return nextFallbackState('fallback', hasFallback) === 'none';
      })
    );
  });

  test('cascade always terminates at none within at most 2 transitions', () => {
    fc.assert(
      fc.property(fc.boolean(), (hasFallback) => {
        let state: ImageSource = 'primary';
        let steps = 0;
        while (state !== 'none' && steps < 5) {
          state = nextFallbackState(state, hasFallback);
          steps++;
        }
        return state === 'none' && steps <= (hasFallback ? 2 : 1);
      })
    );
  });
});

// Property 14: Loading State Transitions
type ContentLoaderPhase = 'idle' | 'loading' | 'success' | 'empty' | 'error';

function derivePhase<T>(
  showSkeleton: boolean,
  error: Error | null | undefined,
  data: T[] | null | undefined
): ContentLoaderPhase {
  if (showSkeleton) return 'loading';
  if (error) return 'error';
  if (Array.isArray(data) && data.length === 0) return 'empty';
  if (Array.isArray(data) && data.length > 0) return 'success';
  return 'idle';
}

describe('Property 14: Loading State Transitions', () => {
  test('skeleton true always forces loading phase regardless of data or error', () => {
    fc.assert(
      fc.property(
        fc.option(fc.string(), { nil: null }),
        fc.option(fc.array(fc.integer()), { nil: null }),
        (errStr, data) => {
          const err = errStr ? new Error(errStr) : null;
          return derivePhase(true, err, data) === 'loading';
        }
      )
    );
  });

  test('when skeleton false and error exists, phase is always error', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.option(fc.array(fc.integer()), { nil: null }),
        (errMsg, data) => {
          return derivePhase(false, new Error(errMsg), data) === 'error';
        }
      )
    );
  });

  test('when skeleton false and no error, non-empty array produces success', () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { minLength: 1 }), (data) => {
        return derivePhase(false, null, data) === 'success';
      })
    );
  });

  test('when skeleton false and no error, empty array produces empty', () => {
    expect(derivePhase(false, null, [])).toBe('empty');
  });

  test('phase derivation is deterministic', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.boolean(),
        fc.array(fc.integer()),
        (showSkel, hasErr, data) => {
          const err = hasErr ? new Error('err') : null;
          const p1 = derivePhase(showSkel, err, data);
          const p2 = derivePhase(showSkel, err, data);
          return p1 === p2;
        }
      )
    );
  });
});
