import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mockCreateDoc = vi.fn(async (..._args: unknown[]) => ({ id: 'admin-doc-1', name: 'projects/p/databases/(default)/documents/c/admin-doc-1' }));
const mockIncrementField = vi.fn(async (..._args: unknown[]) => ({ commitTime: '2026-12-19T00:00:00Z' }));
const mockVerifyAdmin = vi.fn(async (..._args: unknown[]) => ({ ok: true as const, uid: 'uid-admin', emailVerified: true, role: 'super' }));
const mockSaveContact = vi.fn(async (..._args: unknown[]) => ({ success: true, id: 'client-msg' }));
const mockAddDoc = vi.fn(async (..._args: unknown[]) => ({ id: 'client-doc' }));
const mockUpdateDoc = vi.fn(async (..._args: unknown[]) => undefined);

vi.mock('@/lib/firebase-admin-rest', () => ({
  isFirebaseAdminConfigured: () => true,
  createFirestoreDocument: (...args: unknown[]) => mockCreateDoc(...args),
  incrementFirestoreField: (...args: unknown[]) => mockIncrementField(...args),
  verifyAdminCredentials: (...args: unknown[]) => mockVerifyAdmin(...args),
}));

vi.mock('@/lib/firestore', () => ({
  saveDossierContactMessage: (...args: unknown[]) => mockSaveContact(...args),
}));

vi.mock('@/lib/server-firebase', () => ({
  getServerDb: () => ({}),
  fetchGuestbookEntries: vi.fn().mockResolvedValue([]),
}));

vi.mock('firebase/app', () => ({
  initializeApp: () => ({}),
  getApps: () => [{}],
  getApp: () => ({}),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: () => ({}),
  collection: () => 'col',
  doc: () => 'doc',
  getDoc: vi.fn(),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  increment: (n: number) => ({ __inc: n }),
  serverTimestamp: () => 'ts',
}));

beforeEach(() => {
  delete process.env.TURNSTILE_SECRET_KEY;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  vi.clearAllMocks();
});

describe('Step 5.2 Firebase Admin REST wiring', () => {
  it('routes POST /api/contact through createFirestoreDocument', async () => {
    const { POST } = await import('@/app/api/contact/route');
    const req = new NextRequest('https://www.naraandratyaga.my.id/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.10' },
      body: JSON.stringify({
        name: 'Budi',
        email: 'budi@example.com',
        message: 'Halo dari pengujian admin rest',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(mockCreateDoc).toHaveBeenCalledTimes(1);
    expect(mockCreateDoc.mock.calls[0]?.[0]).toBe('messages');
    expect(mockSaveContact).not.toHaveBeenCalled();
  });

  it('routes POST and PATCH /api/guestbook through Admin REST helpers', async () => {
    const { POST, PATCH } = await import('@/app/api/guestbook/route');
    const postReq = new NextRequest('https://www.naraandratyaga.my.id/api/guestbook', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.11' },
      body: JSON.stringify({ name: 'Siti', message: 'Keren situsnya!' }),
    });
    const postRes = await POST(postReq);
    expect(postRes.status).toBe(200);
    expect(mockCreateDoc).toHaveBeenCalledWith('guestbook', expect.objectContaining({ name: 'Siti', claps: 0, isApproved: true }));
    expect(mockAddDoc).not.toHaveBeenCalled();

    const patchReq = new NextRequest('https://www.naraandratyaga.my.id/api/guestbook', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-real-ip': '198.51.100.12' },
      body: JSON.stringify({ id: 'entry_1' }),
    });
    const patchRes = await PATCH(patchReq);
    expect(patchRes.status).toBe(200);
    expect(mockIncrementField).toHaveBeenCalledWith('guestbook/entry_1', 'claps', 1);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it('routes shortlink clicks through Admin REST and still skips bots', async () => {
    const { recordShortLinkClick } = await import('@/lib/server-shortlinks');
    const baseClick = {
      timestamp: '2026-12-19T12:00:00.000Z',
      deviceType: 'desktop' as const,
      browser: 'Chrome',
      os: 'Windows',
      country: 'ID',
      city: 'Bogor',
      referer: 'Direct',
      userAgent: 'Mozilla/5.0',
      isBot: false,
    };

    await recordShortLinkClick('github', { ...baseClick, isBot: true });
    expect(mockCreateDoc).not.toHaveBeenCalled();
    expect(mockIncrementField).not.toHaveBeenCalled();

    await recordShortLinkClick('github', baseClick);
    expect(mockCreateDoc).toHaveBeenCalledWith('shortLinks/github/clicks', expect.objectContaining({ country: 'ID' }));
    expect(mockIncrementField).toHaveBeenCalledWith('shortLinks/github', 'clickCount', 1);
    expect(mockAddDoc).not.toHaveBeenCalled();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it('verifies admin ID tokens via verifyAdminCredentials when configured', async () => {
    const { isAdminToken } = await import('@/lib/require-admin');
    const fakeJwt = `aaa.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 })).toString('base64url')}.${'b'.repeat(110)}`;
    expect(await isAdminToken(fakeJwt)).toBe(true);
    expect(mockVerifyAdmin).toHaveBeenCalledWith(fakeJwt);
  });
});
