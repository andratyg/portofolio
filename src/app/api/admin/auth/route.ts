import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/serverAuth';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  const isAuthorized = await verifyAdminSession(req);
  return NextResponse.json({
    authenticated: isAuthorized,
    status: isAuthorized ? 'AUTHORIZED' : 'UNAUTHORIZED',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const passkey = typeof body?.passkey === 'string' ? body.passkey.trim() : '';
    const adminKey = process.env.ADMIN_SECRET_KEY;

    if (!adminKey || adminKey.trim().length === 0) {
      return NextResponse.json(
        { error: 'Admin secret key is not configured on the server' },
        { status: 503 }
      );
    }

    // Constant-time comparison to prevent timing attacks
    const isMatch =
      passkey.length === adminKey.length &&
      crypto.timingSafeEqual(Buffer.from(passkey), Buffer.from(adminKey));

    if (isMatch) {
      const response = NextResponse.json({
        success: true,
        message: 'Admin authorization granted',
      });

      const sessionToken = crypto
        .createHmac('sha256', adminKey)
        .update('admin_session_auth')
        .digest('hex');

      response.cookies.set('admin_session', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      });
      return response;
    }

    return NextResponse.json({ error: 'Invalid security passkey' }, { status: 401 });
  } catch (err) {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}

