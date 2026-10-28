import { NextRequest, NextResponse } from 'next/server';
import { saveDossierContactMessage } from '@/lib/firestore';

// In-memory rate limiting map: ip -> timestamps[]
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

// Clean up stale rate limits every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of rateLimitMap.entries()) {
      const valid = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) rateLimitMap.delete(ip);
      else rateLimitMap.set(ip, valid);
    }
  }, 5 * 60 * 1000);
}

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/;
const ALLOWED_URGENCIES: Record<string, 'ROUTINE' | 'PRIORITY' | 'URGENT'> = {
  ROUTINE: 'ROUTINE',
  PRIORITY: 'PRIORITY',
  URGENT: 'URGENT',
};

export async function POST(req: NextRequest) {
  try {
    // 1. IP Rate Limiting Check
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
               req.headers.get('x-real-ip') || 
               'anonymous';
    const now = Date.now();
    const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);

    if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
      return NextResponse.json(
        { error: 'Terlalu banyak permintaan pesan. Mohon tunggu 1 menit sebelum mengirim kembali.' },
        { status: 429 }
      );
    }
    timestamps.push(now);
    rateLimitMap.set(ip, timestamps);

    const body = await req.json();
    const { name, email, subject, message, urgency, _honey } = body;

    // 2. Honeypot check for bots (silent success discard)
    if (_honey) {
      return NextResponse.json({ success: true, message: 'Dispatched' });
    }

    // 3. Strict Input Bounds & Type Validation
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

    const cleanUrgency: 'ROUTINE' | 'PRIORITY' | 'URGENT' = 
      (typeof urgency === 'string' && ALLOWED_URGENCIES[urgency.toUpperCase()]) || 'ROUTINE';

    // 4. Save to Firestore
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

    return NextResponse.json({
      success: true,
      message: 'Transmission successfully routed to station registry',
      id: res.id,
    });
  } catch (error: any) {
    console.error('[api/contact] Error processing message dispatch:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing transmission' },
      { status: 500 }
    );
  }
}

