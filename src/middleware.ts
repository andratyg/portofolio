import { NextResponse, type NextRequest } from 'next/server';
import { THEME_COOKIE, THEME_COOKIE_MAX_AGE, routeForTheme } from '@/themes/registry';
import { TRAP_PATH, isTrapPath } from '@/lib/bot-trap';
import { apiWriteBlockStatus } from '@/lib/api-guard';
import { isTrainingCrawler } from '@/lib/crawler-block';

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

// Allowed HTTP methods for the guarded form API routes.
const GUARDED_API_METHODS: Record<string, string[]> = {
  '/api/contact': ['POST'],
  '/api/guestbook': ['GET', 'HEAD', 'POST', 'PATCH'],
};

/**
 * Collapse duplicate slashes and safely decode one layer of percent-encoding
 * so security checks catch obfuscated paths like `//.env`, `/%2eenv`, or `/api//contact`.
 */
function normalizeSecurityPath(pathname: string): string {
  const collapsed = pathname.replace(/\/{2,}/g, '/');
  try {
    return decodeURIComponent(collapsed).replace(/\/{2,}/g, '/');
  } catch {
    return collapsed;
  }
}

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
  const securityPath = normalizeSecurityPath(pathname);

  // Per-request CSP nonces are intentionally NOT generated here: reading `x-nonce`
  // via `headers()` in `src/app/layout.tsx` would opt every static/ISR route out of
  // prerendering in Next.js 15. Keep `'unsafe-inline'` in next.config.ts until the
  // app migrates to fully dynamic nonce-based rendering.

  // Scanner and AI-agent decoy (src/lib/bot-trap.ts). Runs before SKIP_PATTERNS
  // so probes targeting `/api/*`, `/admin/*`, or duplicate-slash paths are caught.
  if (isTrapPath(securityPath) && pathname !== TRAP_PATH) {
    const url = request.nextUrl.clone();
    url.pathname = TRAP_PATH;
    const headers = new Headers(request.headers);
    headers.set('x-trap-path', pathname);
    return NextResponse.rewrite(url, { request: { headers } });
  }

  // AI training crawlers that ignore robots.txt (src/lib/crawler-block.ts).
  // Runs on all routes (including `/api/*` and `/admin/*`); only canonical
  // `/robots.txt` stays readable so crawlers can see they are disallowed.
  const userAgent = request.headers.get('user-agent');
  if (pathname !== '/robots.txt' && isTrainingCrawler(userAgent)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
    });
  }

  const trimmedSecurityPath = securityPath.replace(/\/+$/, '');
  const allowedMethods = GUARDED_API_METHODS[trimmedSecurityPath];
  const method = request.method.toUpperCase();
  if (allowedMethods && !allowedMethods.includes(method)) {
    return NextResponse.json(
      { error: 'Method Not Allowed' },
      { status: 405, headers: { Allow: allowedMethods.join(', ') } },
    );
  }

  const blocked = apiWriteBlockStatus({
    method,
    pathname: securityPath,
    host: request.headers.get('host'),
    origin: request.headers.get('origin'),
    secFetchSite: request.headers.get('sec-fetch-site'),
    userAgent,
    contentType: request.headers.get('content-type'),
    contentLength: request.headers.get('content-length'),
  });
  if (blocked) {
    return NextResponse.json({ error: 'Forbidden' }, { status: blocked });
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
