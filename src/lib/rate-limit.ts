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

const UPSTASH_TIMEOUT_MS = 3000;

function resolveUpstashConfig(): { endpoint: string; token: string } | null {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!rawUrl || !token) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const base = rawUrl.replace(/\/+$/, '');
    return { endpoint: `${base}/multi-exec`, token };
  } catch {
    return null;
  }
}

function buildRateLimitKey(namespace: string, key: string): string {
  const safeNamespace = namespace.replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 64) || 'default';
  const safeKey = encodeURIComponent(key.trim().slice(0, 128)) || 'anonymous';
  return `rl:${safeNamespace}:${safeKey}`;
}

/**
 * Checks a fixed-window rate limit using Upstash Redis REST (`MULTI/EXEC` with
 * `INCR` + `PEXPIRE ... NX` so TTL is always attached atomically).
 * Falls back to the provided in-memory limiter if Upstash is unset or fails.
 */
export async function checkDistributedRateLimit(
  namespace: string,
  key: string,
  config: { windowMs: number; maxRequests: number },
  fallbackLimiter: ReturnType<typeof createRateLimiter>
): Promise<boolean> {
  if (config.maxRequests <= 0) {
    return false;
  }

  const upstash = resolveUpstashConfig();
  if (!upstash) {
    return fallbackLimiter.allow(key);
  }

  const windowMs = Math.max(1, Math.floor(config.windowMs));
  const redisKey = buildRateLimitKey(namespace, key);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTASH_TIMEOUT_MS);

  try {
    const res = await fetch(upstash.endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', redisKey],
        ['PEXPIRE', redisKey, String(windowMs), 'NX'],
      ]),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      return fallbackLimiter.allow(key);
    }

    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length < 2) {
      return fallbackLimiter.allow(key);
    }

    const incrEntry = data[0] as { result?: unknown; error?: unknown } | null;
    const expireEntry = data[1] as { result?: unknown; error?: unknown } | null;
    if (
      !incrEntry ||
      !expireEntry ||
      incrEntry.error ||
      expireEntry.error ||
      typeof incrEntry.result !== 'number' ||
      !Number.isFinite(incrEntry.result)
    ) {
      return fallbackLimiter.allow(key);
    }

    return incrEntry.result <= config.maxRequests;
  } catch {
    return fallbackLimiter.allow(key);
  } finally {
    clearTimeout(timer);
  }
}
