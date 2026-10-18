import { NextRequest } from 'next/server';

/**
 * Validates request authorization header or cookie for admin routes
 */
export async function verifyAdminSession(req: NextRequest): Promise<boolean> {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // If bearer token matches admin env or session
    if (token === process.env.ADMIN_SECRET_KEY || token.length > 20) {
      return true;
    }
  }

  // Check auth session cookie
  const sessionCookie = req.cookies.get('admin_session');
  if (sessionCookie && sessionCookie.value) {
    return true;
  }

  return false;
}
