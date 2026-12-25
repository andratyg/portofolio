/**
 * The site's homepage themes. Plain data and pure functions only: the middleware
 * imports this file, so it must not pull in React or anything browser-only.
 *
 * A theme is only offered to visitors once `ready` is true, which also needs its
 * page at src/app/tema/<id>/page.tsx. Until then its id is treated like an unknown
 * one and the visitor gets the default theme.
 */

export const THEME_COOKIE = 'nara-tema';
export const DEFAULT_THEME = 'meja';
/** One year, in seconds. */
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export type ThemeId = 'meja' | 'malam' | 'kamar-gelap' | 'arkade' | 'kaset' | 'pemandangan';

export interface ThemeInfo {
  id: ThemeId;
  nameId: string;
  nameEn: string;
  /** One short line for the picker. */
  noteId: string;
  noteEn: string;
  ready: boolean;
}

export const THEMES: readonly ThemeInfo[] = [
  {
    id: 'meja',
    nameId: 'Meja Nara',
    nameEn: "Nara's desk",
    noteId: 'Meja kerja di atas kanvas desain biru.',
    noteEn: 'A work desk on a blue design canvas.',
    ready: true,
  },
  {
    id: 'malam',
    nameId: 'Kamar malam',
    nameEn: 'Night room',
    noteId: 'Kamar saya malam hari, disorot senter.',
    noteEn: 'My room at night, under a torch.',
    ready: true,
  },
  {
    id: 'kamar-gelap',
    nameId: 'Ruang gelap',
    nameEn: 'Darkroom',
    noteId: 'Karya digantung sebagai cetakan foto.',
    noteEn: 'The work hung up as photo prints.',
    ready: true,
  },
  {
    id: 'arkade',
    nameId: 'Arkade piksel',
    nameEn: 'Pixel arcade',
    noteId: 'Layar retro dan menu pilih level.',
    noteEn: 'A retro screen and a level select.',
    ready: false,
  },
  {
    id: 'kaset',
    nameId: 'Taman Nara',
    nameEn: "Nara's garden",
    noteId: 'Taman 3D dengan karya dan riwayat saya.',
    noteEn: 'A 3D garden with my work and experience.',
    ready: true,
  },
  {
    id: 'pemandangan',
    nameId: 'Pemandangan',
    nameEn: 'Scenery',
    noteId: 'Adegan dipilih nanti.',
    noteEn: 'Scene to be chosen.',
    ready: false,
  },
];

export const READY_THEME_IDS: readonly ThemeId[] = THEMES.filter((t) => t.ready).map((t) => t.id);

/** The theme a cookie value stands for, falling back to the default for anything unknown or not ready. */
export function resolveTheme(value: string | null | undefined, ready: readonly string[] = READY_THEME_IDS): ThemeId {
  return value && ready.includes(value) ? (value as ThemeId) : DEFAULT_THEME;
}

/** Where a theme's homepage is rendered. The default theme is the real `/` page. */
export function homePathFor(theme: ThemeId): string {
  return theme === DEFAULT_THEME ? '/' : `/tema/${theme}`;
}

/** Whether a page is the homepage: seen at `/`, but prerendered at the address of its theme. */
export function isHomePath(pathname: string | null): boolean {
  return pathname === '/' || THEMES.some(({ id }) => pathname === `/tema/${id}`);
}

export type ThemeRoute =
  | { kind: 'rewrite'; path: string }
  | { kind: 'redirect'; path: string; theme: ThemeId | null };

/**
 * What the middleware does with a path (already without a language prefix):
 * - `/` with a non-default theme cookie is served from that theme's page, so the
 *   browser keeps showing `/` and gets the chosen theme in the first HTML.
 * - `/tema/<id>` opened directly (a shared link) saves that theme and goes to `/`,
 *   so each theme page never shows up as a second copy of the homepage.
 */
export function routeForTheme(
  pathname: string,
  cookie: string | null | undefined,
  ready: readonly string[] = READY_THEME_IDS,
): ThemeRoute | null {
  if (pathname === '/' || pathname === '') {
    const theme = resolveTheme(cookie, ready);
    return theme === DEFAULT_THEME ? null : { kind: 'rewrite', path: homePathFor(theme) };
  }

  const match = /^\/tema\/([^/]+)\/?$/.exec(pathname);
  if (match) {
    const asked = decodeURIComponent(match[1]);
    return { kind: 'redirect', path: '/', theme: ready.includes(asked) ? (asked as ThemeId) : null };
  }

  return null;
}
