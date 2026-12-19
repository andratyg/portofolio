import { NextRequest, NextResponse } from 'next/server';
import { getServerDb, fetchGuestbookEntries } from '@/lib/server-firebase';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';
import {
  createFirestoreDocument,
  incrementFirestoreField,
  isFirebaseAdminConfigured,
} from '@/lib/firebase-admin-rest';
import { MAX_BODY_BYTES } from '@/lib/api-guard';
import { clientIp, createRateLimiter, checkDistributedRateLimit } from '@/lib/rate-limit';
import { verifyTurnstileToken } from '@/lib/turnstile';

const POST_RATE_LIMIT = {
  windowMs: 10 * 60 * 1000,
  maxRequests: 3,
};

const CLAP_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 30,
};

const postLimiter = createRateLimiter(POST_RATE_LIMIT);

// Claps: at most 30 a minute per IP, so one visitor cannot inflate the counters.
const clapLimiter = createRateLimiter(CLAP_RATE_LIMIT);

async function readJsonObject(req: NextRequest): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: 400 | 413 }> {
  const raw = await req.text();
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
    return { ok: false, status: 413 };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400 };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400 };
  }
}

export async function GET() {
  try {
    const entries = await fetchGuestbookEntries();
    return NextResponse.json(entries, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch (error: unknown) {
    console.error('[guestbook API GET] error:', error);
    return NextResponse.json({ error: 'Failed to fetch guestbook entries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    if (!(await checkDistributedRateLimit('guestbook:post', ip, POST_RATE_LIMIT, postLimiter))) {
      return NextResponse.json(
        { error: 'Terlalu banyak pengiriman pesan. Mohon tunggu 10 menit sebelum mengirim pesan lagi.' },
        { status: 429 }
      );
    }

    const parsedBody = await readJsonObject(req);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.status === 413 ? 'Ukuran pesan terlalu besar.' : 'Format data tidak valid.' },
        { status: parsedBody.status }
      );
    }

    const { name, message, senderTheme, _honey, turnstileToken } = parsedBody.data;

    // Honeypot check for bots
    if (_honey) {
      return NextResponse.json({ success: true, message: 'Dispatched' });
    }

    const turnstile = await verifyTurnstileToken(turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json(
        { error: 'Verifikasi keamanan gagal. Mohon selesaikan pemeriksaan lalu coba lagi.' },
        { status: 403 }
      );
    }

    // Validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Nama pengirim wajib diisi' }, { status: 400 });
    }
    const cleanName = name.trim().slice(0, 50);
    if (cleanName.length < 2) {
      return NextResponse.json({ error: 'Nama minimal 2 karakter' }, { status: 400 });
    }

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Isi pesan wajib diisi' }, { status: 400 });
    }
    const cleanMessage = message.trim().slice(0, 280);
    if (cleanMessage.length < 2) {
      return NextResponse.json({ error: 'Pesan minimal 2 karakter' }, { status: 400 });
    }

    const cleanTheme = typeof senderTheme === 'string' ? senderTheme.trim().slice(0, 30) : '';

    // Save to Firestore (Admin REST when configured so strict rules can block direct public creates)
    const newEntry = {
      name: cleanName,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
      claps: 0,
      senderTheme: cleanTheme,
      isApproved: true,
    };

    let entryId: string;
    if (isFirebaseAdminConfigured()) {
      const created = await createFirestoreDocument('guestbook', newEntry);
      entryId = created.id;
    } else {
      const db = getServerDb();
      const docRef = await addDoc(collection(db, 'guestbook'), newEntry);
      entryId = docRef.id;
    }

    return NextResponse.json({
      success: true,
      entry: {
        id: entryId,
        ...newEntry,
      },
    });
  } catch (error: unknown) {
    console.error('[guestbook API POST] error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan pesan ke buku tamu' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    if (!(await checkDistributedRateLimit('guestbook:patch', ip, CLAP_RATE_LIMIT, clapLimiter))) {
      return NextResponse.json({ error: 'Terlalu banyak reaksi. Coba lagi sebentar lagi.' }, { status: 429 });
    }

    const parsedBody = await readJsonObject(req);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.status === 413 ? 'Ukuran data terlalu besar.' : 'Format data tidak valid.' },
        { status: parsedBody.status }
      );
    }

    const { id } = parsedBody.data;

    if (!id || typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
      return NextResponse.json({ error: 'ID pesan diperlukan' }, { status: 400 });
    }

    if (isFirebaseAdminConfigured()) {
      await incrementFirestoreField(`guestbook/${id}`, 'claps', 1);
    } else {
      const db = getServerDb();
      const entryRef = doc(db, 'guestbook', id);
      await updateDoc(entryRef, {
        claps: increment(1),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[guestbook API PATCH] error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui reaksi' }, { status: 500 });
  }
}
