import { NextRequest, NextResponse } from 'next/server';
import { saveDossierContactMessage } from '@/lib/firestore';
import { createFirestoreDocument, isFirebaseAdminConfigured } from '@/lib/firebase-admin-rest';
import { MAX_BODY_BYTES } from '@/lib/api-guard';
import { clientIp, createRateLimiter, checkDistributedRateLimit } from '@/lib/rate-limit';
import { verifyTurnstileToken } from '@/lib/turnstile';

const CONTACT_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

const limiter = createRateLimiter(CONTACT_RATE_LIMIT);

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/;
const ALLOWED_URGENCIES: Record<string, 'ROUTINE' | 'PRIORITY' | 'URGENT'> = {
  ROUTINE: 'ROUTINE',
  PRIORITY: 'PRIORITY',
  URGENT: 'URGENT',
};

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

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    if (!(await checkDistributedRateLimit('contact:post', ip, CONTACT_RATE_LIMIT, limiter))) {
      return NextResponse.json(
        { error: 'Terlalu banyak permintaan pesan. Mohon tunggu 1 menit sebelum mengirim kembali.' },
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

    const { name, email, subject, message, urgency, _honey, turnstileToken } = parsedBody.data;

    // Honeypot check for bots (silent success discard)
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

    // Strict Input Bounds & Type Validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Nama pengirim wajib diisi' }, { status: 400 });
    }
    const cleanName = name.trim().slice(0, 100);
    if (cleanName.length < 2) {
      return NextResponse.json({ error: 'Nama minimal 2 karakter' }, { status: 400 });
    }

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Alamat email wajib diisi' }, { status: 400 });
    }
    const cleanEmail = email.trim().toLowerCase().slice(0, 150);
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json({ error: 'Format alamat email tidak valid' }, { status: 400 });
    }

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Isi pesan wajib disertakan' }, { status: 400 });
    }
    const cleanMessage = message.trim().slice(0, 5000);
    if (cleanMessage.length < 5) {
      return NextResponse.json({ error: 'Pesan minimal 5 karakter' }, { status: 400 });
    }

    const cleanSubject = typeof subject === 'string' && subject.trim()
      ? subject.trim().slice(0, 200)
      : `Dossier Transmission from ${cleanName}`;

    const urgencyKey = typeof urgency === 'string' ? urgency.toUpperCase() : '';
    const cleanUrgency: 'ROUTINE' | 'PRIORITY' | 'URGENT' = Object.hasOwn(ALLOWED_URGENCIES, urgencyKey)
      ? ALLOWED_URGENCIES[urgencyKey]
      : 'ROUTINE';

    // Save to Firestore (Admin REST when configured so strict rules can block direct public creates)
    let savedId: string | undefined;
    if (isFirebaseAdminConfigured()) {
      const nowDate = new Date();
      const created = await createFirestoreDocument('messages', {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        urgency: cleanUrgency,
        source: 'dossier',
        createdAt: nowDate.toISOString(),
        timestamp: nowDate,
      });
      savedId = created.id;
    } else {
      const res = await saveDossierContactMessage({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        urgency: cleanUrgency,
      });

      if (!res.success) {
        return NextResponse.json(
          { error: 'Gagal mendistribusikan pesan ke database' },
          { status: 500 }
        );
      }
      savedId = res.id;
    }

    return NextResponse.json({
      success: true,
      message: 'Transmission successfully routed to station registry',
      id: savedId,
    });
  } catch (error: unknown) {
    console.error('[api/contact] Error processing message dispatch:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing transmission' },
      { status: 500 }
    );
  }
}

