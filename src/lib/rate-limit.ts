export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  maxKeys?: number;
}

const DEFAULT_MAX_KEYS = 5000;

/**
 * Extracts the client IP from trusted proxy headers.
 * On Vercel, x-real-ip and x-vercel-forwarded-for are set by the edge.
 */
export function clientIp(headers: Headers): string {
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const vercelForwarded = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelForwarded) return vercelForwarded;

  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;

  return 'anonymous';
}

/**
 * Bounded in-memory sliding-window limiter for serverless routes and log throttling.
 * Not shared across instances; pair with edge WAF rules for distributed enforcement.
 */
export function createRateLimiter({ windowMs, maxRequests, maxKeys = DEFAULT_MAX_KEYS }: RateLimitConfig) {
  const hits = new Map<string, number[]>();

  function prune(now: number) {
    for (const [key, timestamps] of hits) {
      const active = timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) hits.delete(key);
      else hits.set(key, active);
    }
    while (hits.size >= maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest === undefined) break;
      hits.delete(oldest);
    }
  }

  return {
    allow(key: string, now: number = Date.now()): boolean {
      const existing = hits.get(key);
      const active = existing ? existing.filter((t) => now - t < windowMs) : [];

      if (active.length >= maxRequests) {
        hits.set(key, active);
        return false;
      }

      if (!existing && hits.size >= maxKeys) {
        prune(now);
      }

      active.push(now);
      // Re-insert so Map iteration stays ordered by most recent hit.
      hits.delete(key);
      hits.set(key, active);
      return true;
    },
    size(): number {
      return hits.size;
    },
  };
}
