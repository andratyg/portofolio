import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, READY_THEME_IDS, THEMES, homePathFor, resolveTheme, routeForTheme } from '@/themes/registry';

const READY = ['meja', 'malam'];

describe('resolveTheme', () => {
  it('keeps a ready theme and falls back to the default for anything else', () => {
    expect(resolveTheme('malam', READY)).toBe('malam');
    expect(resolveTheme('arkade', READY)).toBe(DEFAULT_THEME);
    expect(resolveTheme('bukan-tema', READY)).toBe(DEFAULT_THEME);
    expect(resolveTheme('', READY)).toBe(DEFAULT_THEME);
    expect(resolveTheme(undefined, READY)).toBe(DEFAULT_THEME);
  });
});

describe('routeForTheme', () => {
  it('serves / from the chosen theme page', () => {
    expect(routeForTheme('/', 'malam', READY)).toEqual({ kind: 'rewrite', path: '/tema/malam' });
  });

  it('leaves / alone for the default theme, no cookie, or a theme that is not ready', () => {
    expect(routeForTheme('/', 'meja', READY)).toBeNull();
    expect(routeForTheme('/', undefined, READY)).toBeNull();
    expect(routeForTheme('/', 'arkade', READY)).toBeNull();
  });

  it('sends a direct /tema/<id> visit to / and remembers the theme only if it is ready', () => {
    expect(routeForTheme('/tema/malam', undefined, READY)).toEqual({ kind: 'redirect', path: '/', theme: 'malam' });
    expect(routeForTheme('/tema/malam/', 'meja', READY)).toEqual({ kind: 'redirect', path: '/', theme: 'malam' });
    expect(routeForTheme('/tema/arkade', undefined, READY)).toEqual({ kind: 'redirect', path: '/', theme: null });
  });

  it('does not touch other pages', () => {
    expect(routeForTheme('/blog', 'malam', READY)).toBeNull();
    expect(routeForTheme('/projects/fingo', 'malam', READY)).toBeNull();
    expect(routeForTheme('/temanku', 'malam', READY)).toBeNull();
  });
});

describe('registry', () => {
  it('always has the default theme ready, with unique ids', () => {
    expect(READY_THEME_IDS).toContain(DEFAULT_THEME);
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
    expect(homePathFor(DEFAULT_THEME)).toBe('/');
  });
});
