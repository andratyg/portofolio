'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';

// ---------------------------------------------------------------------------
// ID Generator
// ---------------------------------------------------------------------------

let _idCounter = 0;

/**
 * Generate a stable unique ID suitable for use with `aria-describedby` /
 * `aria-labelledby`. Safe to call outside React components.
 *
 * Format: `${prefix}-${counter}` where counter is a monotonically increasing
 * integer scoped to the current page session.
 *
 * @example
 * const id = generateId('error'); // "error-0", "error-1", …
 */
export function generateId(prefix: string): string {
  return `${prefix}-${_idCounter++}`;
}

// ---------------------------------------------------------------------------
// Focus Trap
// ---------------------------------------------------------------------------

const FOCUSABLE_SELECTOR =
  'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable]';

/**
 * Trap keyboard focus within `ref.current`.
 *
 * - Tab: wraps from last focusable element back to first
 * - Shift+Tab: wraps from first focusable element back to last
 * - Escape: dispatches a synthetic `'escape'` CustomEvent on the container
 *   element so parent components can close the modal/dialog
 *
 * Automatically moves focus to the first focusable element on mount and
 * removes event listeners on unmount.
 *
 * Must be used inside a Client Component because it relies on browser APIs.
 */
export function useFocusTrap(
  ref: RefObject<HTMLElement>,
  onEscape?: () => void,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Collect all focusable elements at the time the trap activates.
    const getFocusable = (): HTMLElement[] =>
      Array.from(element.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        if (onEscape) {
          onEscape();
        } else {
          element.dispatchEvent(new CustomEvent('escape', { bubbles: true }));
        }
        return;
      }

      if (e.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        // Shift+Tab — wrap backwards
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab — wrap forwards
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    element.addEventListener('keydown', handleKeyDown);

    // Move focus into the trap on mount
    const focusable = getFocusable();
    if (focusable.length > 0) {
      focusable[0].focus();
    }

    return () => {
      element.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, onEscape]);
}

// ---------------------------------------------------------------------------
// Contrast Ratio
// ---------------------------------------------------------------------------

/**
 * Convert a hex color string to its individual RGB components in [0, 255].
 * Supports both shorthand (`#abc`) and full form (`#aabbcc`).
 */
function hexToRgb(hex: string): [number, number, number] {
  // Strip leading '#'
  const raw = hex.replace(/^#/, '');

  let r: number;
  let g: number;
  let b: number;

  if (raw.length === 3) {
    // Expand shorthand: #abc → #aabbcc
    r = parseInt(raw[0] + raw[0], 16);
    g = parseInt(raw[1] + raw[1], 16);
    b = parseInt(raw[2] + raw[2], 16);
  } else if (raw.length === 6) {
    r = parseInt(raw.slice(0, 2), 16);
    g = parseInt(raw.slice(2, 4), 16);
    b = parseInt(raw.slice(4, 6), 16);
  } else {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  return [r, g, b];
}

/**
 * Compute the relative luminance of an sRGB colour as defined by WCAG 2.x.
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);

  const linearise = (channel: number): number => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  const rs = linearise(r);
  const gs = linearise(g);
  const bs = linearise(b);

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate the WCAG 2.x contrast ratio between two hex colours.
 *
 * Returns a value in the range [1, 21]:
 * - 1   = no contrast (identical colours)
 * - 21  = maximum contrast (black on white)
 *
 * @param fg - Foreground hex colour, e.g. `"#ffffff"` or `"#fff"`
 * @param bg - Background hex colour, e.g. `"#1a1a2e"` or `"#000"`
 *
 * @example
 * getContrastRatio('#ffffff', '#000000'); // 21
 * getContrastRatio('#767676', '#ffffff'); // ~4.54
 */
export function getContrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check whether a foreground/background colour pair meets WCAG 2.x AA
 * minimum contrast requirements.
 *
 * - Normal text  : contrast ratio ≥ 4.5 (default)
 * - Large text   : contrast ratio ≥ 3.0 (pass `isLargeText = true`)
 *
 * "Large text" is defined as ≥ 18pt (24px) regular or ≥ 14pt (18.67px) bold.
 *
 * @param fg          - Foreground hex colour
 * @param bg          - Background hex colour
 * @param isLargeText - Whether the text qualifies as "large text" (default: false)
 */
export function meetsWCAGAA(
  fg: string,
  bg: string,
  isLargeText = false,
): boolean {
  const ratio = getContrastRatio(fg, bg);
  return isLargeText ? ratio >= 3.0 : ratio >= 4.5;
}
