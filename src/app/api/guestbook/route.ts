import { NextRequest, NextResponse } from 'next/server';
import { getServerDb, fetchGuestbookEntries } from '@/lib/server-firebase';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';

// In-memory rate limiting map: ip -> timestamps[]
const postRateLimitMap = new Map<string, number[]>();
const POST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_POSTS_PER_WINDOW = 3;

// Claps: at most 30 a minute per IP, so one visitor cannot inflate the counters.
const clapRateLimitMap = new Map<string, number[]>();
const CLAP_WINDOW_MS = 60 * 1000;
const MAX_CLAPS_PER_WINDOW = 30;

function clientIp(req: NextRequest) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'anonymous';
}

// Clean up stale rate limits every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of postRateLimitMap.entries()) {
      const valid = timestamps.filter((t) => now - t < POST_WINDOW_MS);
      if (valid.length === 0) postRateLimitMap.delete(ip);
      else postRateLimitMap.set(ip, valid);
    }
    for (const [ip, timestamps] of clapRateLimitMap.entries()) {
      const valid = timestamps.filter((t) => now - t < CLAP_WINDOW_MS);
      if (valid.length === 0) clapRateLimitMap.delete(ip);
      else clapRateLimitMap.set(ip, valid);
    }
  }, 5 * 60 * 1000);
}

export async function GET() {
  try {
    const entries = await fetchGuestbookEntries();
    return NextResponse.json(entries, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch (error: any) {
    console.error('[guestbook API GET] error:', error);
    return NextResponse.json({ error: 'Failed to fetch guestbook entries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    // 1. IP Rate Limiting
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
               req.headers.get('x-real-ip') || 
               'anonymous';
    const now = Date.now();
    const timestamps = (postRateLimitMap.get(ip) || []).filter((t) => now - t < POST_WINDOW_MS);

    if (timestamps.length >= MAX_POSTS_PER_WINDOW) {
      return NextResponse.json(
        { error: 'Terlalu banyak pengiriman pesan. Mohon tunggu 10 menit sebelum mengirim pesan lagi.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { name, message, senderTheme, _honey } = body;

    // 2. Honeypot check for bots
    if (_honey) {
      return NextResponse.json({ success: true, message: 'Dispatched' });
    }

    // 3. Validation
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

    // Record rate limit hit
    timestamps.push(now);
    postRateLimitMap.set(ip, timestamps);

    // 4. Save to Firestore
    const db = getServerDb();
    const newEntry = {
      name: cleanName,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
      claps: 0,
      senderTheme: cleanTheme,
      isApproved: true,
    };

    const docRef = await addDoc(collection(db, 'guestbook'), newEntry);

    return NextResponse.json({
      success: true,
      entry: {
        id: docRef.id,
        ...newEntry,
      },
    });
  } catch (error: any) {
    console.error('[guestbook API POST] error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan pesan ke buku tamu' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ip = clientIp(req);
    const now = Date.now();
    const recent = (clapRateLimitMap.get(ip) || []).filter((t) => now - t < CLAP_WINDOW_MS);
    if (recent.length >= MAX_CLAPS_PER_WINDOW) {
      return NextResponse.json({ error: 'Terlalu banyak reaksi. Coba lagi sebentar lagi.' }, { status: 429 });
    }
    recent.push(now);
    clapRateLimitMap.set(ip, recent);

    const body = await req.json();
    const { id } = body;

    if (!id || typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
      return NextResponse.json({ error: 'ID pesan diperlukan' }, { status: 400 });
    }

    const db = getServerDb();
    const entryRef = doc(db, 'guestbook', id);
    await updateDoc(entryRef, {
      claps: increment(1),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[guestbook API PATCH] error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui reaksi' }, { status: 500 });
  }
}
