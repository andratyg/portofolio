/**
 * The contact and guestbook APIs are meant for this site's own forms. A browser
 * sends an Origin header with every fetch POST/PATCH, so a write without one,
 * from another site, or without a browser user agent comes from a script.
 * The forms send small JSON bodies, so anything else is refused before the
 * route reads it.
 */

const GUARDED_PATHS = new Set(['/api/contact', '/api/guestbook']);
const WRITE_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);
const BODY_METHODS = new Set(['POST', 'PATCH', 'PUT']);
const OWN_HOSTS = new Set(['www.naraandratyaga.my.id', 'naraandratyaga.my.id']);

/** The longest form body (a 5000-character message plus the other fields) is far below this. */
export const MAX_BODY_BYTES = 16 * 1024;

export type ApiWriteRequest = {
  method: string;
  pathname: string;
  host: string | null;
  origin: string | null;
  secFetchSite: string | null;
  userAgent: string | null;
  contentType?: string | null;
  contentLength?: string | null;
};

/** HTTP status to refuse the request with, or null to let it through. */
export function apiWriteBlockStatus(req: ApiWriteRequest): 403 | 413 | 415 | null {
  const path = req.pathname.replace(/\/+$/, '');
  const method = req.method.toUpperCase();
  if (!GUARDED_PATHS.has(path) || !WRITE_METHODS.has(method)) return null;

  if (!req.userAgent || !req.userAgent.startsWith('Mozilla/')) return 403;
  if (req.secFetchSite && req.secFetchSite !== 'same-origin') return 403;
  if (!req.origin) return 403;

  let originHost: string;
  try {
    originHost = new URL(req.origin).host.toLowerCase();
  } catch {
    return 403;
  }
  const host = req.host?.toLowerCase();
  if (!(OWN_HOSTS.has(originHost) || (host !== undefined && originHost === host))) return 403;

  if (BODY_METHODS.has(method)) {
    const type = (req.contentType ?? '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return 415;
    const length = Number(req.contentLength);
    if (!req.contentLength || !Number.isFinite(length) || length < 0 || length > MAX_BODY_BYTES) return 413;
  }
  return null;
}

export function isBlockedApiWrite(req: ApiWriteRequest): boolean {
  return apiWriteBlockStatus(req) !== null;
}
