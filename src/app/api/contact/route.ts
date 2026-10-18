import { NextRequest, NextResponse } from 'next/server';
import { saveDossierContactMessage } from '@/lib/firestore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message, urgency, _honey } = body;

    // Honeypot check for bots
    if (_honey) {
      return NextResponse.json({ success: true, message: 'Dispatched' });
    }

    // Input validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message payload is required' }, { status: 400 });
    }

    // Save to Firestore
    const res = await saveDossierContactMessage({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject ? subject.trim() : `Dossier Transmission from ${name.trim()}`,
      message: message.trim(),
      urgency: urgency || 'ROUTINE',
    });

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
