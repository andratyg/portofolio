// One source for the facts search engines read about the site owner.
// Every page's JSON-LD points at the same Person through PERSON_ID, so Google
// can merge them into one entity and pair the name with OWNER_PHOTO.

export const SITE_URL = 'https://www.naraandratyaga.my.id';
export const OWNER_NAME = 'Nara Andra Tyaga';

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PHOTO_ID = `${SITE_URL}/#photo`;

// The file name carries the name on purpose: image search reads it alongside the alt text.
export const OWNER_PHOTO = {
  path: '/nara-andra-tyaga.jpg',
  url: `${SITE_URL}/nara-andra-tyaga.jpg`,
  width: 640,
  height: 853,
} as const;

const LEGACY_PHOTO_PATH = '/profile-fallback.jpg';

export const OWNER_SAME_AS = [
  'https://github.com/andratyg',
  'https://www.linkedin.com/in/nara-andra-tyaga-657488382',
  'https://www.instagram.com/andra_tyg',
  'https://www.tiktok.com/@andra.tyg',
];

/** Reference to the owner entity for author, publisher and mainEntity fields. */
export const personRef = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: OWNER_NAME,
  url: SITE_URL,
} as const;

export const ownerPhotoSchema = {
  '@type': 'ImageObject',
  '@id': PHOTO_ID,
  url: OWNER_PHOTO.url,
  contentUrl: OWNER_PHOTO.url,
  width: OWNER_PHOTO.width,
  height: OWNER_PHOTO.height,
  caption: OWNER_NAME,
} as const;

/** Open Graph / Twitter image entry for pages about the owner. */
export const ownerOgImage = {
  url: OWNER_PHOTO.url,
  width: OWNER_PHOTO.width,
  height: OWNER_PHOTO.height,
  alt: OWNER_NAME,
  type: 'image/jpeg',
};

/**
 * Firestore still stores the old fallback path, so it maps to the named file.
 * An uploaded photo (any other URL) is kept as is.
 */
export function resolveProfilePhoto(url: unknown): string {
  if (typeof url !== 'string') return OWNER_PHOTO.path;
  const trimmed = url.trim();
  if (!trimmed || trimmed === LEGACY_PHOTO_PATH) return OWNER_PHOTO.path;
  return trimmed;
}

/**
 * Shortens text for a meta description. Google cuts snippets at roughly 155–160
 * characters, so longer text is cut at the last word that fits and ends with "…".
 */
export function metaDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s.,;:!?·|–-]+$/, '')}…`;
}
