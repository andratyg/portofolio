import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc } from 'firebase/firestore';
import { getServerDb } from '@/lib/server-firebase';
import {
  CV_MAX_BYTES,
  CV_META_DOC_ID,
  type CvMetaDoc,
  cvChunkDocId,
  decodeBase64Chunks,
  isPdfMagicBytes,
  sanitizePdfFilename,
} from '@/lib/cv-storage';

export const dynamic = 'force-dynamic';

const VALID_VERSION_RE = /^[A-Za-z0-9._-]{1,128}$/;

function isValidCvMeta(data: unknown): data is CvMetaDoc {
  if (!data || typeof data !== 'object') return false;
  const meta = data as Partial<CvMetaDoc>;
  return (
    typeof meta.versionId === 'string' &&
    VALID_VERSION_RE.test(meta.versionId) &&
    typeof meta.fileName === 'string' &&
    typeof meta.chunkCount === 'number' &&
    Number.isInteger(meta.chunkCount) &&
    meta.chunkCount > 0 &&
    meta.chunkCount <= 64 &&
    typeof meta.sizeBytes === 'number' &&
    Number.isFinite(meta.sizeBytes) &&
    meta.sizeBytes > 0 &&
    meta.sizeBytes <= CV_MAX_BYTES
  );
}

export async function GET(request: NextRequest) {
  try {
    const db = getServerDb();
    const metaSnap = await getDoc(doc(db, 'portfolioOwner', CV_META_DOC_ID));
    if (!metaSnap.exists()) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 });
    }

    const meta = metaSnap.data();
    if (!isValidCvMeta(meta)) {
      return NextResponse.json({ error: 'Invalid CV metadata' }, { status: 404 });
    }

    const chunkRefs = Array.from({ length: meta.chunkCount }, (_, i) =>
      getDoc(doc(db, 'portfolioOwner', cvChunkDocId(meta.versionId, i))),
    );
    const chunkSnaps = await Promise.all(chunkRefs);

    const encodedChunks: string[] = [];
    for (const snap of chunkSnaps) {
      if (!snap.exists()) {
        return NextResponse.json({ error: 'CV chunk missing' }, { status: 404 });
      }
      const chunkData = snap.data() as { data?: unknown } | undefined;
      if (typeof chunkData?.data !== 'string' || !chunkData.data) {
        return NextResponse.json({ error: 'Invalid CV chunk' }, { status: 404 });
      }
      encodedChunks.push(chunkData.data);
    }

    const bytes = decodeBase64Chunks(encodedChunks);
    if (bytes.length === 0 || bytes.length > CV_MAX_BYTES || !isPdfMagicBytes(bytes)) {
      return NextResponse.json({ error: 'Invalid PDF data' }, { status: 404 });
    }

    const searchParams = request.nextUrl.searchParams;
    const inline = searchParams.get('inline') === '1';
    const requestedVersion = searchParams.get('v');
    const safeFilename = sanitizePdfFilename(meta.fileName);

    const headers = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': inline
        ? `inline; filename="${safeFilename}"`
        : `attachment; filename="${safeFilename}"`,
      'Content-Length': String(bytes.byteLength),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control':
        requestedVersion === meta.versionId
          ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
          : 'no-store',
    });

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('[api/cv] Failed to serve CV:', error);
    return NextResponse.json({ error: 'Failed to load CV' }, { status: 500 });
  }
}
