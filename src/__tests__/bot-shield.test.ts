import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  isTurnstileConfigured,
  TURNSTILE_MAX_TOKEN_LENGTH,
  TURNSTILE_VERIFY_URL,
  verifyTurnstileToken,
} from '@/lib/turnstile';
import { checkDistributedRateLimit, createRateLimiter } from '@/lib/rate-limit';

const mockSaveContact = vi.fn(async (..._args: unknown[]) => ({ success: true, id: 'msg-1' }));
const mockAddDoc = vi.fn(async (..._args: unknown[]) => ({ id: 'gb-1' }));
const mockUpdateDoc = vi.fn(async (..._args: unknown[]) => undefined);
const mockCollection = vi.fn((..._args: unknown[]) => 'col-ref');
const mockDoc = vi.fn((..._args: unknown[]) => 'doc-ref');
const mockIncrement = vi.fn((...args: unknown[]) => ({ __inc: args[0] }));

vi.mock('@/lib/firestore', () => ({
  saveDossierContactMessage: (...args: unknown[]) => mockSaveContact(...args),
}));

vi.mock('@/lib/server-firebase', () => ({
  getServerDb: () => ({}),
  fetchGuestbookEntries: vi.fn().mockResolvedValue([]),
}));

vi.mock('firebase/firestore', () => ({
  collection: (...args: unknown[]) => mockCollection(...args),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  doc: (...args: unknown[]) => mockDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  increment: (...args: unknown[]) => mockIncrement(...args),
}));

const ENV_KEYS = [
  'TURNSTILE_SECRET_KEY',
  'TURNSTILE_EXPECTED_HOSTNAMES',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
] as const;

let savedEnv: Record<string, string | undefined>;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  savedEnv = {};
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.clearAllMocks();
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('verifyTurnstileToken', () => {
  it('skips verification when TURNSTILE_SECRET_KEY is unset or whitespace', async () => {
    expect(isTurnstileConfigured()).toBe(false);
    expect(await verifyTurnstileToken(undefined)).toEqual({ ok: true, skipped: true });

    process.env.TURNSTILE_SECRET_KEY = '   ';
    expect(isTurnstileConfigured()).toBe(false);
    expect(await verifyTurnstileToken('')).toEqual({ ok: true, skipped: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects missing, non-string, empty, and oversized tokens without calling Cloudflare', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    expect(isTurnstileConfigured()).toBe(true);

    expect(await verifyTurnstileToken(undefined)).toEqual({ ok: false, reason: 'missing-token' });
    expect(await verifyTurnstileToken(12345)).toEqual({ ok: false, reason: 'missing-token' });
    expect(await verifyTurnstileToken('   ')).toEqual({ ok: false, reason: 'missing-token' });
    expect(await verifyTurnstileToken('a'.repeat(TURNSTILE_MAX_TOKEN_LENGTH + 1))).toEqual({
      ok: false,
      reason: 'invalid-token',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('verifies a valid token and sends secret, response, and non-anonymous remoteip', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, hostname: 'www.naraandratyaga.my.id' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await verifyTurnstileToken('valid-token', '203.0.113.7');
    expect(result).toEqual({ ok: true, hostname: 'www.naraandratyaga.my.id' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(TURNSTILE_VERIFY_URL);
    expect(init.method).toBe('POST');
    const body = new URLSearchParams(String(init.body));
    expect(body.get('secret')).toBe('test-secret');
    expect(body.get('response')).toBe('valid-token');
    expect(body.get('remoteip')).toBe('203.0.113.7');
  });

  it('omits remoteip when anonymous and accepts localhost / bare domain', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    for (const hostname of ['naraandratyaga.my.id', 'localhost', '127.0.0.1']) {
      fetchMock.mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, hostname }), { status: 200 })
      );
      expect(await verifyTurnstileToken('tok', 'anonymous')).toEqual({ ok: true, hostname });
      const body = new URLSearchParams(String((fetchMock.mock.calls.at(-1)?.[1] as RequestInit).body));
      expect(body.get('remoteip')).toBeNull();
    }
  });

  it('respects TURNSTILE_EXPECTED_HOSTNAMES override', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    process.env.TURNSTILE_EXPECTED_HOSTNAMES = ' preview.example.com , staging.example.com ';

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, hostname: 'preview.example.com' }), { status: 200 })
    );
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: true, hostname: 'preview.example.com' });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, hostname: 'www.naraandratyaga.my.id' }), { status: 200 })
    );
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'hostname-mismatch' });
  });

  it('fails closed on verification failure, hostname mismatch, HTTP error, and invalid JSON', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';

    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ success: false }), { status: 200 }));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'verification-failed' });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, hostname: 'evil.example' }), { status: 200 })
    );
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'hostname-mismatch' });

    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 200 }));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'hostname-mismatch' });

    fetchMock.mockResolvedValueOnce(new Response('oops', { status: 502 }));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'http-error' });

    fetchMock.mockResolvedValueOnce(new Response('not-json', { status: 200 }));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'invalid-response' });

    fetchMock.mockResolvedValueOnce(new Response('[]', { status: 200 }));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'invalid-response' });
  });

  it('fails closed on network error and timeout abort', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';

    fetchMock.mockRejectedValueOnce(new TypeError('network down'));
    expect(await verifyTurnstileToken('tok')).toEqual({ ok: false, reason: 'network-error' });

    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            reject(err);
          });
        })
    );

    const pending = verifyTurnstileToken('tok');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await pending).toEqual({ ok: false, reason: 'timeout' });
  });
});

describe('checkDistributedRateLimit', () => {
  it('falls back to local limiter when Upstash is unset or non-HTTPS', async () => {
    const local = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });
    expect(await checkDistributedRateLimit('test:ns', '1.2.3.4', { windowMs: 60_000, maxRequests: 1 }, local)).toBe(true);
    expect(await checkDistributedRateLimit('test:ns', '1.2.3.4', { windowMs: 60_000, maxRequests: 1 }, local)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    process.env.UPSTASH_REDIS_REST_URL = 'http://insecure.example';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'tok';
    const local2 = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });
    expect(await checkDistributedRateLimit('test:ns', '1.2.3.4', { windowMs: 60_000, maxRequests: 1 }, local2)).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses Upstash multi-exec INCR + PEXPIRE NX and enforces limits', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.example.upstash.io/';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'upstash-token';
    const local = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 1 }, { result: 1 }]), { status: 200 })
    );
    expect(
      await checkDistributedRateLimit('contact:post', '203.0.113.9', { windowMs: 60_000, maxRequests: 2 }, local)
    ).toBe(true);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://redis.example.upstash.io/multi-exec');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer upstash-token');
    expect(JSON.parse(String(init.body))).toEqual([
      ['INCR', 'rl:contact:post:203.0.113.9'],
      ['PEXPIRE', 'rl:contact:post:203.0.113.9', '60000', 'NX'],
    ]);

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 3 }, { result: 0 }]), { status: 200 })
    );
    expect(
      await checkDistributedRateLimit('contact:post', '203.0.113.9', { windowMs: 60_000, maxRequests: 2 }, local)
    ).toBe(false);
    // Local limiter should not have been consumed while Upstash succeeded.
    expect(local.size()).toBe(0);
  });

  it('falls back to local limiter on HTTP errors, command errors, malformed data, and timeout', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'upstash-token';
    const local = createRateLimiter({ windowMs: 60_000, maxRequests: 4 });

    fetchMock.mockResolvedValueOnce(new Response('fail', { status: 503 }));
    expect(await checkDistributedRateLimit('ns', 'ip1', { windowMs: 60_000, maxRequests: 4 }, local)).toBe(true);

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 1 }, { error: 'ERR expire' }]), { status: 200 })
    );
    expect(await checkDistributedRateLimit('ns', 'ip1', { windowMs: 60_000, maxRequests: 4 }, local)).toBe(true);

    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ nope: true }), { status: 200 }));
    expect(await checkDistributedRateLimit('ns', 'ip1', { windowMs: 60_000, maxRequests: 4 }, local)).toBe(true);

    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    expect(await checkDistributedRateLimit('ns', 'ip1', { windowMs: 60_000, maxRequests: 4 }, local)).toBe(true);

    // Local limiter recorded all 4 fallback hits; next fallback should block.
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            reject(err);
          });
        })
    );
    const pending = checkDistributedRateLimit('ns', 'ip1', { windowMs: 60_000, maxRequests: 4 }, local);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await pending).toBe(false);
  });

  it('denies immediately when maxRequests <= 0', async () => {
    const local = createRateLimiter({ windowMs: 60_000, maxRequests: 5 });
    expect(await checkDistributedRateLimit('ns', 'ip', { windowMs: 60_000, maxRequests: 0 }, local)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('API route integration ordering', () => {
  it('checks rate limit before parsing body or calling Turnstile on POST /api/contact', async () => {
    vi.resetModules();
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'upstash-token';

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 6 }, { result: 0 }]), { status: 200 })
    );

    const { POST } = await import('@/app/api/contact/route');
    const req = new NextRequest('https://www.naraandratyaga.my.id/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.50' },
      body: 'not-valid-json',
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/multi-exec');
  });

  it('rejects missing Turnstile token with 403 on POST /api/contact when configured', async () => {
    vi.resetModules();
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';

    const { POST } = await import('@/app/api/contact/route');
    const req = new NextRequest('https://www.naraandratyaga.my.id/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.51' },
      body: JSON.stringify({
        name: 'Andra',
        email: 'andra@example.com',
        message: 'Halo ini pesan uji coba',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockSaveContact).not.toHaveBeenCalled();
  });

  it('discards honeypot submissions silently without calling Turnstile or saving', async () => {
    vi.resetModules();
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';

    const { POST } = await import('@/app/api/guestbook/route');
    const req = new NextRequest('https://www.naraandratyaga.my.id/api/guestbook', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.52' },
      body: JSON.stringify({
        name: 'Bot',
        message: 'Spam',
        _honey: 'filled',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mockAddDoc).not.toHaveBeenCalled();
  });

  it('allows PATCH /api/guestbook without Turnstile even when TURNSTILE_SECRET_KEY is configured', async () => {
    vi.resetModules();
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';

    const { PATCH } = await import('@/app/api/guestbook/route');
    const req = new NextRequest('https://www.naraandratyaga.my.id/api/guestbook', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.53' },
      body: JSON.stringify({ id: 'entry_123' }),
    });

    const res = await PATCH(req);
    expect(res.status).toBe(200);
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
