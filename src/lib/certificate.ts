import type { Certificate } from '@/lib/types';

/** Four-digit year out of a free-text date such as "Jan 9, 2026" or "MEI-2026". */
export const certificateYear = (value?: string) => (value ?? '').match(/\d{4}/)?.[0] ?? (value ?? '').trim();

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
