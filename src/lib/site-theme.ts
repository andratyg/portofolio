/**
 * The site's themes. Each one has its own home page layout and motion; the
 * data (projects, certificates, profile) and the words stay the same.
 * See DESIGN.md.
 */
export type SiteTheme = 'meja' | 'gelap';

export const SITE_THEMES: { id: SiteTheme; labelId: string; labelEn: string }[] = [
  { id: 'meja', labelId: 'Meja Nara', labelEn: 'Nara’s desk' },
  { id: 'gelap', labelId: 'Ruang gelap', labelEn: 'Darkroom' },
];

/** localStorage key holding the visitor's choice. */
export const SITE_THEME_KEY = 'nara-tema';

export const isSiteTheme = (value: unknown): value is SiteTheme => value === 'meja' || value === 'gelap';
