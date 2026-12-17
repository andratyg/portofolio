import { NextResponse, type NextRequest } from 'next/server';
import { THEME_COOKIE, THEME_COOKIE_MAX_AGE, routeForTheme } from '@/themes/registry';
import { TRAP_PATH, isTrapPath } from '@/lib/bot-trap';
import { isBlockedApiWrite } from '@/lib/api-guard';

// This file must live in src/ (the app uses a src directory); at the project
// root Next.js never picks it up.

// Assets & special routes to skip middleware entirely
const SKIP_PATTERNS = [
  /^\/_next\//,
  /^\/api\//,
  /^\/admin(\/|$)/,
  /^\/l\//,
  /^\/feed\.xml(\/|$)/,
  /^\/sitemap\.xml$/,
  /^\/robots\.txt$/,
  /^\/sw\.js$/,
  /^\/llms\.txt$/,
  /^\/manifest\.json$/,
  /\.(png|jpg|jpeg|svg|webp|avif|ico|txt|xml|json)$/i,
];

/**
 * `/` sends a different homepage for each theme cookie, so a browser must not
 * reuse one it kept from before the cookie changed (it would show the old theme
 * after a /tema/<id> link). Shared caches key on the rewritten path instead.
 */
function homeHeaders(response: NextResponse) {
  response.headers.set('Cache-Control', 'private, no-cache, must-revalidate');
  response.headers.append('Vary', 'Cookie');
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Scanner and AI-agent decoy (src/lib/bot-trap.ts).
  if (isTrapPath(pathname) && pathname !== TRAP_PATH) {
    const url = request.nextUrl.clone();
    url.pathname = TRAP_PATH;
    const headers = new Headers(request.headers);
    headers.set('x-trap-path', pathname);
    return NextResponse.rewrite(url, { request: { headers } });
  }

  if (
    isBlockedApiWrite({
      method: request.method,
      pathname,
      host: request.headers.get('host'),
      origin: request.headers.get('origin'),
      secFetchSite: request.headers.get('sec-fetch-site'),
      userAgent: request.headers.get('user-agent'),
    })
  ) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (SKIP_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return NextResponse.next();
  }

  // Indonesian is the default language and has no prefix: /id/... redirects to the bare path.
  // (There is no /en route: the language is a visitor setting, not a URL.)
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0]?.toLowerCase() === 'id') {
    const cleanPath = '/' + segments.slice(1).join('/') + (search || '');
    return NextResponse.redirect(new URL(cleanPath, request.url), 301);
  }

  // Homepage themes: see routeForTheme for why `/` is rewritten and `/tema/*` redirected.
  const themed = routeForTheme(pathname, request.cookies.get(THEME_COOKIE)?.value);
  if (themed?.kind === 'rewrite') {
    const url = request.nextUrl.clone();
    url.pathname = themed.path;
    return homeHeaders(NextResponse.rewrite(url));
  }
  if (themed?.kind === 'redirect') {
    const response = NextResponse.redirect(new URL(themed.path, request.url), 307);
    if (themed.theme) {
      response.cookies.set(THEME_COOKIE, themed.theme, { maxAge: THEME_COOKIE_MAX_AGE, path: '/', sameSite: 'lax' });
    }
    return response;
  }

  return pathname === '/' ? homeHeaders(NextResponse.next()) : NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
};
