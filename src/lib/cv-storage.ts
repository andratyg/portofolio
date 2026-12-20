export const CV_META_DOC_ID = 'cv_meta';
export const CV_CHUNK_PREFIX = 'cv_chunk_';
export const CV_CHUNK_BYTES = 512 * 1024;
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_FIRESTORE_PATH_PREFIX = 'firestore-cv:';

export interface CvMetaDoc {
  versionId: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  chunkCount: number;
  updatedAt: string;
}

const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // "%PDF-"
const DEFAULT_CV_FILENAME = 'Curriculum_Vitae.pdf';

/** Returns true when bytes start with the `%PDF-` signature. */
export function isPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < PDF_MAGIC_BYTES.length) return false;
  for (let i = 0; i < PDF_MAGIC_BYTES.length; i++) {
    if (bytes[i] !== PDF_MAGIC_BYTES[i]) return false;
  }
  return true;
}

/**
 * Strips quotes, CR/LF, path separators, and control characters from a PDF
 * filename so it is safe inside a Content-Disposition header.
 */
export function sanitizePdfFilename(name: string): string {
  const withoutControls = (typeof name === 'string' ? name : '')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/["'\\/;]+/g, '_')
    .trim();

  if (!withoutControls) return DEFAULT_CV_FILENAME;

  const hasPdfExt = withoutControls.toLowerCase().endsWith('.pdf');
  const rawBase = hasPdfExt ? withoutControls.slice(0, -4) : withoutControls;
  const base = rawBase.replace(/^[._]+|[._]+$/g, '').trim();
  if (!base) return DEFAULT_CV_FILENAME;

  const safeBase = base.slice(0, 180);
  return `${safeBase}.pdf`;
}

/** Encodes raw bytes to Base64 in both browser and Node runtimes. */
export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  const SLICE = 0x2000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += SLICE) {
    const chunk = bytes.subarray(i, i + SLICE);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/** Decodes Base64 to raw bytes in both browser and Node runtimes. */
export function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(b64, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Splits a byte buffer into Base64-encoded chunks sized for Firestore documents. */
export function splitBytesToBase64Chunks(
  bytes: Uint8Array,
  chunkSize: number = CV_CHUNK_BYTES,
): string[] {
  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new RangeError('chunkSize must be a positive integer');
  }
  if (bytes.length === 0) return [];
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    chunks.push(bytesToBase64(bytes.subarray(offset, offset + chunkSize)));
  }
  return chunks;
}

/** Reassembles Base64-encoded chunks back into a single Uint8Array. */
export function decodeBase64Chunks(chunks: string[]): Uint8Array {
  const decoded = chunks.map((chunk) => base64ToBytes(chunk));
  let totalLength = 0;
  for (const part of decoded) {
    totalLength += part.length;
  }
  const out = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of decoded) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function isFirestoreCvPath(path?: string | null): boolean {
  return (
    typeof path === 'string' &&
    path.startsWith(CV_FIRESTORE_PATH_PREFIX) &&
    path.length > CV_FIRESTORE_PATH_PREFIX.length
  );
}

export function extractFirestoreCvVersion(path?: string | null): string | null {
  if (!isFirestoreCvPath(path)) return null;
  const version = path!.slice(CV_FIRESTORE_PATH_PREFIX.length).trim();
  return version ? version : null;
}

export function buildFirestoreCvPath(versionId: string): string {
  return `${CV_FIRESTORE_PATH_PREFIX}${versionId}`;
}

export function buildCvApiUrl(versionId: string): string {
  return `/api/cv?v=${encodeURIComponent(versionId)}`;
}

export function cvChunkDocId(versionId: string, index: number): string {
  return `${CV_CHUNK_PREFIX}${versionId}_${index}`;
}

/** Returns trimmed CV URL when it uses http(s):// or a safe site-relative path. */
export function resolveSafeCvUrl(cvUrl?: string | null): string | null {
  if (typeof cvUrl !== 'string') return null;
  const trimmed = cvUrl.trim();
  if (!trimmed || /[\x00-\x1f\x7f]/.test(trimmed)) return null;
  return /^https?:\/\//i.test(trimmed) || (trimmed.startsWith('/') && !trimmed.startsWith('//'))
    ? trimmed
    : null;
}
