/**
 * The contact and guestbook APIs are meant for this site's own forms. A browser
 * sends an Origin header with every fetch POST/PATCH, so a write without one,
 * from another site, or without a browser user agent comes from a script.
 */

const GUARDED_PATHS = new Set(['/api/contact', '/api/guestbook']);
const WRITE_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);
const OWN_HOSTS = new Set(['www.naraandratyaga.my.id', 'naraandratyaga.my.id']);

export type ApiWriteRequest = {
  method: string;
  pathname: string;
  host: string | null;
  origin: string | null;
  secFetchSite: string | null;
  userAgent: string | null;
};

export function isBlockedApiWrite(req: ApiWriteRequest): boolean {
  const path = req.pathname.replace(/\/+$/, '');
  if (!GUARDED_PATHS.has(path) || !WRITE_METHODS.has(req.method.toUpperCase())) return false;

  if (!req.userAgent || !req.userAgent.startsWith('Mozilla/')) return true;
  if (req.secFetchSite && req.secFetchSite !== 'same-origin') return true;
  if (!req.origin) return true;

  let originHost: string;
  try {
    originHost = new URL(req.origin).host.toLowerCase();
  } catch {
    return true;
  }
  const host = req.host?.toLowerCase();
  return !(OWN_HOSTS.has(originHost) || (host !== undefined && originHost === host));
}
