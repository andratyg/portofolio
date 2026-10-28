import { NextRequest } from 'next/server';
import crypto from 'crypto';

/**
 * Validates request authorization header or cookie for admin routes.
 * Uses timing-safe comparisons to prevent timing attacks.
 */
export async function verifyAdminSession(req: NextRequest): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET_KEY;
  if (!secret || secret.trim().length === 0) {
    return false;
  }

  // 1. Check Bearer token in Authorization header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token.length === secret.length) {
      try {
        if (crypto.timingSafeEqual(Buffer.from(token), Buffer.from(secret))) {
          return true;
        }
      } catch {
        // Fall through
      }
    }
  }

  // 2. Check signed auth session cookie
  const sessionCookie = req.cookies.get('admin_session');
  if (sessionCookie && sessionCookie.value) {
    const expectedToken = crypto.createHmac('sha256', secret).update('admin_session_auth').digest('hex');
    const cookieVal = sessionCookie.value;
    if (cookieVal.length === expectedToken.length) {
      try {
        if (crypto.timingSafeEqual(Buffer.from(cookieVal), Buffer.from(expectedToken))) {
          return true;
        }
      } catch {
        // Fall through
      }
    }
  }

  return false;
}

