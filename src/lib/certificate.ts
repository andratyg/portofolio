import type { Certificate } from '@/lib/types';

/** Four-digit year out of a free-text date such as "Jan 9, 2026" or "MEI-2026". */
export const certificateYear = (value?: string) => (value ?? '').match(/\d{4}/)?.[0] ?? (value ?? '').trim();

/** Each month as [Indonesian, English, ...other spellings people type]. */
const MONTHS = [
  ['Januari', 'January'],
  ['Februari', 'February', 'Pebruari'],
  ['Maret', 'March'],
  ['April', 'April'],
  ['Mei', 'May'],
  ['Juni', 'June'],
  ['Juli', 'July'],
  ['Agustus', 'August', 'Agt', 'Ags'],
  ['September', 'September'],
  ['Oktober', 'October'],
  ['November', 'November', 'Nopember'],
  ['Desember', 'December'],
];

/** 1 to 12, or 0 for a word that is not a month. Short forms are the start of a name: "sep", "sept". */
const monthNumber = (word: string) =>
  MONTHS.findIndex((names) => names.some((name) => name.toLowerCase().startsWith(word))) + 1;

/** Year, month and day out of a date typed by hand. A part that is missing is 0. */
function dateParts(value?: string) {
  // Words under three letters ("th", "of") are dropped. Commas are kept, so the 12 in
  // "Batch 12, Mei 2026" is not next to the month and is not taken for its day.
  const tokens = (value ?? '').toLowerCase().match(/\d+|[a-z]{3,}|,/g) ?? [];
  const year = Number(tokens.find((token) => /^\d{4}$/.test(token)) ?? 0);
  const at = tokens.findIndex((token) => monthNumber(token) > 0);
  if (at < 0) return { year, month: 0, day: 0 };
  const day = [tokens[at + 1], tokens[at - 1]].map(Number).find((n) => n >= 1 && n <= 31) ?? 0;
  return { year, month: monthNumber(tokens[at]), day };
}

/** A number to sort certificates by (20260109). A missing month or day counts as 0, and so does a date without a year. */
export function certificateTime(value?: string): number {
  const { year, month, day } = dateParts(value);
  return year ? year * 10000 + month * 100 + day : 0;
}

/** Newest first. Certificates with the same date stay in the order they came in. */
export function sortCertificates<T extends { year?: string }>(certificates: readonly T[]): T[] {
  return [...certificates].sort((a, b) => certificateTime(b.year) - certificateTime(a.year));
}

/** One format for every date: "9 Jan 2026" or "Jan 9, 2026". Without a month and a year the text stays as typed. */
export function certificateDate(value: string | undefined, language: string): string {
  const { year, month, day } = dateParts(value);
  if (!year || !month) return (value ?? '').trim();
  const name = MONTHS[month - 1][language === 'id' ? 0 : 1].slice(0, 3);
  if (!day) return `${name} ${year}`;
  return language === 'id' ? `${day} ${name} ${year}` : `${name} ${day}, ${year}`;
}

/** The issuer without stray spaces or a closing full stop, so one issuer is not counted as two. */
export const certificateIssuer = (cert: Pick<Certificate, 'issuer'>) =>
  (cert.issuer ?? '').replace(/\s+/g, ' ').replace(/[ .]+$/, '').trim();

/** Up to four others for a certificate's own page: the same issuer first, then the newest. */
export function relatedCertificates(cert: Certificate, all: readonly Certificate[]): Certificate[] {
  const same = (other: Certificate) => Number(certificateIssuer(other) === certificateIssuer(cert));
  return sortCertificates(all.filter((other) => other.id !== cert.id))
    .sort((a, b) => same(b) - same(a))
    .slice(0, 4);
}

export const isHttpUrl = (value?: string): value is string =>
  typeof value === 'string' && /^https?:\/\//.test(value.trim());

// Titles typed in /admin sometimes arrive wrapped in quotes or with trailing spaces.
const clean = (value?: string) =>
  (value ?? '').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();

export function certificateTitle(cert: Certificate, language: string): string {
  const id = clean(cert.titleId);
  const en = clean(cert.titleEn);
  return language === 'id' ? id || en : en || id;
}

export function certificateDescription(cert: Certificate, language: string): string {
  const own =
    language === 'id'
      ? cert.fullDescriptionId || cert.shortDescriptionId
      : cert.fullDescriptionEn || cert.shortDescriptionEn;
  return (
    own ||
    cert.fullDescriptionId ||
    cert.fullDescriptionEn ||
    cert.shortDescriptionId ||
    cert.shortDescriptionEn ||
    ''
  ).trim();
}

/** Where "verify" points: the issuer's credential page, or failing that the uploaded image. */
export function certificateOriginal(cert: Certificate): string | undefined {
  if (isHttpUrl(cert.credentialUrl)) return cert.credentialUrl.trim();
  if (isHttpUrl(cert.imageUrl)) return cert.imageUrl.trim();
  return undefined;
}

export const certificatePath = (cert: Pick<Certificate, 'id'>) => `/certificates/${cert.id}`;
