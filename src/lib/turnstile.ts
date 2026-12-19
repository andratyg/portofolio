export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export const TURNSTILE_MAX_TOKEN_LENGTH = 2048;
const TURNSTILE_TIMEOUT_MS = 5000;

const DEFAULT_EXPECTED_HOSTNAMES = [
  'www.naraandratyaga.my.id',
  'naraandratyaga.my.id',
  'localhost',
  '127.0.0.1',
];

export type TurnstileFailureReason =
  | 'missing-token'
  | 'invalid-token'
  | 'http-error'
  | 'invalid-response'
  | 'verification-failed'
  | 'hostname-mismatch'
  | 'timeout'
  | 'network-error';

export type TurnstileVerifyResult =
  | { ok: true; skipped?: boolean; hostname?: string }
  | { ok: false; reason: TurnstileFailureReason };

/** Returns true when server-side Turnstile enforcement is configured. */
export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

function getExpectedHostnames(): Set<string> {
  const override = process.env.TURNSTILE_EXPECTED_HOSTNAMES;
  if (override && override.trim()) {
    const parsed = override
      .split(',')
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean);
    if (parsed.length > 0) {
      return new Set(parsed);
    }
  }
  return new Set(DEFAULT_EXPECTED_HOSTNAMES);
}

/**
 * Verifies a Cloudflare Turnstile response token server-side.
 * Skips enforcement only when TURNSTILE_SECRET_KEY is unset; when configured,
 * every missing, invalid, mismatched, timed-out, or failed check fails closed.
 */
export async function verifyTurnstileToken(
  token: unknown,
  remoteIp?: string
): Promise<TurnstileVerifyResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }

  if (typeof token !== 'string') {
    return { ok: false, reason: 'missing-token' };
  }

  if (token.length > TURNSTILE_MAX_TOKEN_LENGTH) {
    return { ok: false, reason: 'invalid-token' };
  }

  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false, reason: 'missing-token' };
  }

  const body = new URLSearchParams({
    secret,
    response: trimmed,
  });
  const cleanIp = remoteIp?.trim();
  if (cleanIp && cleanIp !== 'anonymous') {
    body.set('remoteip', cleanIp.slice(0, 64));
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TURNSTILE_TIMEOUT_MS);

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      return { ok: false, reason: 'http-error' };
    }

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      return { ok: false, reason: 'invalid-response' };
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, reason: 'invalid-response' };
    }

    const payload = data as { success?: unknown; hostname?: unknown };
    if (payload.success !== true) {
      return { ok: false, reason: 'verification-failed' };
    }

    const hostname = typeof payload.hostname === 'string' ? payload.hostname.trim().toLowerCase() : '';
    if (!hostname || !getExpectedHostnames().has(hostname)) {
      return { ok: false, reason: 'hostname-mismatch' };
    }

    return { ok: true, hostname };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { ok: false, reason: 'timeout' };
    }
    return { ok: false, reason: 'network-error' };
  } finally {
    clearTimeout(timer);
  }
}
