import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/serverAuth';

export async function GET(req: NextRequest) {
  const isAuthorized = await verifyAdminSession(req);
  return NextResponse.json({
    authenticated: isAuthorized,
    status: isAuthorized ? 'AUTHORIZED' : 'UNAUTHORIZED',
  });
}

export async function POST(req: NextRequest) {
  try {
    const { passkey } = await req.json();
    const adminKey = process.env.ADMIN_SECRET_KEY || 'karyapro2026';

    if (passkey === adminKey) {
      const response = NextResponse.json({
        success: true,
        message: 'Admin authorization granted',
      });
      response.cookies.set('admin_session', 'authenticated_token_' + Date.now(), {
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
