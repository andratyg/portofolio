import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { mockGetDoc, mockDoc, mockRevalidatePath, mockIsAdminToken } = vi.hoisted(() => ({
  mockGetDoc: vi.fn(),
  mockDoc: vi.fn((_db: unknown, col: string, id: string) => `${col}/${id}`),
  mockRevalidatePath: vi.fn(),
  mockIsAdminToken: vi.fn(async () => true),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  doc: mockDoc,
  collection: vi.fn((_db: unknown, col: string) => col),
  getDoc: mockGetDoc,
  getDocs: vi.fn(),
}));

vi.mock('@/lib/server-firebase', () => ({
  getServerDb: vi.fn(() => ({})),
}));

vi.mock('next/cache', () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock('@/lib/require-admin', () => ({
  isAdminToken: mockIsAdminToken,
}));

import {
  CV_CHUNK_BYTES,
  CV_META_DOC_ID,
  base64ToBytes,
  buildCvApiUrl,
  buildFirestoreCvPath,
  bytesToBase64,
  cvChunkDocId,
  decodeBase64Chunks,
  extractFirestoreCvVersion,
  isFirestoreCvPath,
  isPdfMagicBytes,
  resolveSafeCvUrl,
  sanitizePdfFilename,
  splitBytesToBase64Chunks,
} from '@/lib/cv-storage';
import { GET } from '@/app/api/cv/route';
import { revalidatePortfolio } from '@/app/actions/revalidate';

function makeSamplePdfBytes(totalBytes: number): Uint8Array {
  const bytes = new Uint8Array(totalBytes);
  const header = new TextEncoder().encode('%PDF-1.7\n');
  bytes.set(header, 0);
  for (let i = header.length; i < totalBytes; i++) {
    bytes[i] = (i * 31) & 0xff;
  }
  return bytes;
}

describe('cv-storage helpers', () => {
  it('round-trips multi-chunk binary payloads across 512KB boundaries', () => {
    const original = makeSamplePdfBytes(CV_CHUNK_BYTES * 2 + 12345);
    const chunks = splitBytesToBase64Chunks(original);
    expect(chunks.length).toBe(3);

    const restored = decodeBase64Chunks(chunks);
    expect(restored).toEqual(original);

    const directB64 = bytesToBase64(original.subarray(0, 64));
    expect(base64ToBytes(directB64)).toEqual(original.subarray(0, 64));
  });

  it('validates %PDF- magic bytes', () => {
    expect(isPdfMagicBytes(new TextEncoder().encode('%PDF-1.4'))).toBe(true);
    expect(isPdfMagicBytes(new TextEncoder().encode('%PDF'))).toBe(false);
    expect(isPdfMagicBytes(new TextEncoder().encode('<html>not pdf</html>'))).toBe(false);
    expect(isPdfMagicBytes(new Uint8Array())).toBe(false);
  });

  it('sanitizes PDF filenames for Content-Disposition', () => {
    expect(sanitizePdfFilename('CV "Nara"\r\n/..\\2026.pdf')).toBe('CV _Nara_.._2026.pdf');
    expect(sanitizePdfFilename('Resume_Nara')).toBe('Resume_Nara.pdf');
    expect(sanitizePdfFilename('   \r\n"\'/\\  ')).toBe('Curriculum_Vitae.pdf');
    expect(sanitizePdfFilename('.pdf')).toBe('Curriculum_Vitae.pdf');
  });

  it('builds and parses Firestore CV path and chunk helpers', () => {
    const versionId = '1700000000_ab12cd';
    const path = buildFirestoreCvPath(versionId);
    expect(path).toBe('firestore-cv:1700000000_ab12cd');
    expect(isFirestoreCvPath(path)).toBe(true);
    expect(isFirestoreCvPath('cv/123_test.pdf')).toBe(false);
    expect(isFirestoreCvPath('firestore-cv:')).toBe(false);
    expect(extractFirestoreCvVersion(path)).toBe(versionId);
    expect(extractFirestoreCvVersion('cv/123_test.pdf')).toBeNull();
    expect(buildCvApiUrl('v 1/2')).toBe('/api/cv?v=v%201%2F2');
    expect(cvChunkDocId(versionId, 2)).toBe(`cv_chunk_${versionId}_2`);
  });

  it('validates safe CV URLs with resolveSafeCvUrl', () => {
    expect(resolveSafeCvUrl('  https://example.com/cv.pdf  ')).toBe('https://example.com/cv.pdf');
    expect(resolveSafeCvUrl('http://localhost:9002/api/cv?v=1')).toBe('http://localhost:9002/api/cv?v=1');
    expect(resolveSafeCvUrl('/api/cv?v=1700_abc')).toBe('/api/cv?v=1700_abc');
    expect(resolveSafeCvUrl(null)).toBeNull();
    expect(resolveSafeCvUrl('')).toBeNull();
    expect(resolveSafeCvUrl('   ')).toBeNull();
    expect(resolveSafeCvUrl('javascript:alert(1)')).toBeNull();
    expect(resolveSafeCvUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(resolveSafeCvUrl('//evil.example/cv.pdf')).toBeNull();
  });
});

describe('GET /api/cv', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 404 JSON when cv_meta is missing', async () => {
    mockGetDoc.mockResolvedValue({ exists: () => false });

    const res = await GET(new NextRequest('https://www.naraandratyaga.my.id/api/cv'));
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json).toEqual({ error: 'CV not found' });
  });

  it('serves a multi-chunk PDF with attachment disposition and cache headers when ?v matches', async () => {
    const versionId = '1700000001_xyz999';
    const pdfBytes = makeSamplePdfBytes(600 * 1024);
    const chunks = splitBytesToBase64Chunks(pdfBytes);

    const store: Record<string, Record<string, unknown>> = {
      [`portfolioOwner/${CV_META_DOC_ID}`]: {
        versionId,
        fileName: 'CV "Nara"\r\n2026.pdf',
        contentType: 'application/pdf',
        sizeBytes: pdfBytes.byteLength,
        chunkCount: chunks.length,
        updatedAt: '2026-12-20T00:00:00.000Z',
      },
      [`portfolioOwner/${cvChunkDocId(versionId, 0)}`]: { data: chunks[0] },
      [`portfolioOwner/${cvChunkDocId(versionId, 1)}`]: { data: chunks[1] },
    };

    mockGetDoc.mockImplementation(async (refPath: string) => {
      const data = store[refPath];
      return data ? { exists: () => true, data: () => data } : { exists: () => false };
    });

    const res = await GET(new NextRequest(`https://www.naraandratyaga.my.id/api/cv?v=${versionId}`));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/pdf');
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="CV _Nara_2026.pdf"');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('cache-control')).toBe(
      'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    );

    const bodyBytes = new Uint8Array(await res.arrayBuffer());
    expect(bodyBytes).toEqual(pdfBytes);
  });

  it('uses inline disposition for ?inline=1 and no-store when ?v is absent or mismatched', async () => {
    const versionId = '1700000002_inline';
    const pdfBytes = makeSamplePdfBytes(1024);
    const chunks = splitBytesToBase64Chunks(pdfBytes);

    const store: Record<string, Record<string, unknown>> = {
      [`portfolioOwner/${CV_META_DOC_ID}`]: {
        versionId,
        fileName: 'Nara_CV.pdf',
        contentType: 'application/pdf',
        sizeBytes: pdfBytes.byteLength,
        chunkCount: chunks.length,
        updatedAt: '2026-12-20T00:00:00.000Z',
      },
      [`portfolioOwner/${cvChunkDocId(versionId, 0)}`]: { data: chunks[0] },
    };

    mockGetDoc.mockImplementation(async (refPath: string) => {
      const data = store[refPath];
      return data ? { exists: () => true, data: () => data } : { exists: () => false };
    });

    const res = await GET(new NextRequest('https://www.naraandratyaga.my.id/api/cv?inline=1'));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-disposition')).toBe('inline; filename="Nara_CV.pdf"');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});

describe('revalidatePortfolio', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAdminToken.mockResolvedValue(true);
  });

  it('revalidates /resume and /api/cv when revalidating root', async () => {
    const result = await revalidatePortfolio('/', 'valid-token');
    expect(result).toEqual({ success: true });
    expect(mockRevalidatePath).toHaveBeenCalledWith('/resume');
    expect(mockRevalidatePath).toHaveBeenCalledWith('/api/cv');
  });
});
