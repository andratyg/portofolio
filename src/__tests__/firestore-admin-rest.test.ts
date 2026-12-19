import { generateKeyPairSync, createVerify } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const { privateKey: otherPrivateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const TEST_PROJECT_ID = 'demo-security-project';
const TEST_CLIENT_EMAIL = `runtime@${TEST_PROJECT_ID}.iam.gserviceaccount.com`;
const ORIGINAL_ENV = { ...process.env };

function setServiceAccountJson(overrides: Partial<Record<string, unknown>> = {}) {
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    type: 'service_account',
    project_id: TEST_PROJECT_ID,
    client_email: TEST_CLIENT_EMAIL,
    private_key: privateKey,
    token_uri: 'https://oauth2.googleapis.com/token',
    ...overrides,
  });
}

function makeFakeIdToken(expOffsetSec = 3600, suffix = 'a'): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'uid-admin-1',
      exp: Math.floor(Date.now() / 1000) + expOffsetSec,
      nonce: suffix.repeat(80),
    })
  ).toString('base64url');
  return `${header}.${payload}.sig_${suffix.repeat(40)}`;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('firebase-admin-rest', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useRealTimers();
    delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.REQUIRE_ADMIN_EMAIL_VERIFIED;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    process.env = { ...ORIGINAL_ENV };
  });

  it('reports unconfigured when credentials are missing or invalid', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    expect(mod.isFirebaseAdminConfigured()).toBe(false);

    process.env.FIREBASE_SERVICE_ACCOUNT_JSON = '{not-json';
    expect(mod.isFirebaseAdminConfigured()).toBe(false);

    setServiceAccountJson({ token_uri: 'https://evil.example/token' });
    expect(mod.isFirebaseAdminConfigured()).toBe(false);

    setServiceAccountJson({ project_id: '../evil' });
    expect(mod.isFirebaseAdminConfigured()).toBe(false);

    setServiceAccountJson({ private_key: 'not-a-pem-key' });
    expect(mod.isFirebaseAdminConfigured()).toBe(false);

    await expect(mod.getAdminAccessToken()).rejects.toThrow(/not configured/i);
    expect(await mod.verifyAdminCredentials(makeFakeIdToken())).toEqual({
      ok: false,
      reason: 'not_configured',
    });
  });

  it('accepts split client_email and escaped private_key env vars', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    process.env.FIREBASE_PROJECT_ID = TEST_PROJECT_ID;
    process.env.FIREBASE_CLIENT_EMAIL = TEST_CLIENT_EMAIL;
    process.env.FIREBASE_PRIVATE_KEY = privateKey.replace(/\n/g, '\\n');
    expect(mod.isFirebaseAdminConfigured()).toBe(true);
  });

  it('signs a valid RS256 JWT assertion and caches the access token until exp - 60s', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-19T12:00:00.000Z'));

    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi.fn().mockImplementation(async () =>
      jsonResponse({ access_token: 'tok-first', expires_in: 3600 })
    );
    vi.stubGlobal('fetch', fetchMock);

    const token1 = await mod.getAdminAccessToken();
    const token2 = await mod.getAdminAccessToken();
    expect(token1).toBe('tok-first');
    expect(token2).toBe('tok-first');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://oauth2.googleapis.com/token');
    const body = new URLSearchParams(String(init.body));
    expect(body.get('grant_type')).toBe('urn:ietf:params:oauth:grant-type:jwt-bearer');

    const assertion = body.get('assertion') ?? '';
    const [headerB64, payloadB64, sigB64] = assertion.split('.');
    expect(sigB64).toBeTruthy();

    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg: string;
      typ: string;
    };
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      iss: string;
      aud: string;
      scope: string;
      iat: number;
      exp: number;
    };
    expect(header).toEqual({ alg: 'RS256', typ: 'JWT' });
    expect(payload.iss).toBe(TEST_CLIENT_EMAIL);
    expect(payload.aud).toBe('https://oauth2.googleapis.com/token');
    expect(payload.scope).toContain('datastore');
    expect(payload.scope).toContain('identitytoolkit');
    expect(payload.exp - payload.iat).toBe(3600);

    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    expect(verifier.verify(publicKey, Buffer.from(sigB64, 'base64url'))).toBe(true);

    // Still cached just before exp - 60s.
    vi.advanceTimersByTime((3600 - 61) * 1000);
    expect(await mod.getAdminAccessToken()).toBe('tok-first');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Refreshes once inside the 60s expiry margin.
    fetchMock.mockResolvedValueOnce(jsonResponse({ access_token: 'tok-second', expires_in: 3600 }));
    vi.advanceTimersByTime(2 * 1000);
    expect(await mod.getAdminAccessToken()).toBe('tok-second');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not leak private keys or JWT assertions on token errors', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson({ private_key: otherPrivateKey });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(jsonResponse({ error: otherPrivateKey }, 401))
    );

    let message = '';
    try {
      await mod.getAdminAccessToken();
    } catch (err) {
      message = err instanceof Error ? err.message : String(err);
    }
    expect(message).toMatch(/HTTP 401/);
    expect(message).not.toContain('BEGIN PRIVATE KEY');
    expect(message).not.toContain('eyJ');
  });

  it('encodes Firestore values accurately and rejects invalid inputs', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    const date = new Date('2026-12-19T10:20:30.456Z');

    expect(mod.toFirestoreValue(null)).toEqual({ nullValue: null });
    expect(mod.toFirestoreValue(true)).toEqual({ booleanValue: true });
    expect(mod.toFirestoreValue(42)).toEqual({ integerValue: '42' });
    expect(mod.toFirestoreValue(-0)).toEqual({ integerValue: '0' });
    expect(mod.toFirestoreValue(3.5)).toEqual({ doubleValue: 3.5 });
    expect(mod.toFirestoreValue('halo')).toEqual({ stringValue: 'halo' });
    expect(mod.toFirestoreValue(date)).toEqual({ timestampValue: date.toISOString() });
    expect(mod.toFirestoreValue({ toDate: () => date })).toEqual({
      timestampValue: date.toISOString(),
    });
    expect(mod.toFirestoreValue({ seconds: 1700000000, nanoseconds: 500000000 })).toEqual({
      timestampValue: '2023-11-14T22:13:20.5Z',
    });
    expect(mod.toFirestoreValue([])).toEqual({ arrayValue: {} });
    expect(mod.toFirestoreValue(['a', 1, { nested: false }])).toEqual({
      arrayValue: {
        values: [
          { stringValue: 'a' },
          { integerValue: '1' },
          { mapValue: { fields: { nested: { booleanValue: false } } } },
        ],
      },
    });
    expect(mod.encodeFirestoreFields({ kept: 'yes', omitted: undefined })).toEqual({
      kept: { stringValue: 'yes' },
    });

    expect(() => mod.toFirestoreValue(Number.NaN)).toThrow(TypeError);
    expect(() => mod.toFirestoreValue(Number.POSITIVE_INFINITY)).toThrow(TypeError);
    expect(() => mod.toFirestoreValue(new Date('invalid'))).toThrow(RangeError);
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => mod.toFirestoreValue(circular)).toThrow(TypeError);
  });

  it('rejects path traversal and malformed collection/document paths', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    for (const bad of [
      '',
      '/messages',
      'messages/',
      'messages/../admins',
      'a//b',
      'messages%2fadmins',
      'messages?x=1',
      'messages#frag',
      'messages\\admins',
      '__reserved__',
    ]) {
      expect(() => mod.validateFirestorePath(bad, 'collection')).toThrow();
    }
    expect(() => mod.validateFirestorePath('messages/doc1', 'collection')).toThrow();
    expect(() => mod.validateFirestorePath('messages', 'document')).toThrow();
    expect(mod.validateFirestorePath('shortLinks/github/clicks', 'collection')).toEqual([
      'shortLinks',
      'github',
      'clicks',
    ]);
    expect(mod.validateFirestorePath('guestbook/abc_123', 'document')).toEqual([
      'guestbook',
      'abc_123',
    ]);
  });

  it('creates documents and commits field increments via Firestore Admin REST', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-ops', expires_in: 3600 }))
      .mockResolvedValueOnce(
        jsonResponse({
          name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/messages/msg123`,
          createTime: '2026-12-19T12:00:00Z',
        })
      )
      .mockResolvedValueOnce(jsonResponse({ commitTime: '2026-12-19T12:00:01Z' }));
    vi.stubGlobal('fetch', fetchMock);

    const created = await mod.createFirestoreDocument('messages', {
      name: 'Nara',
      count: 1,
      ignored: undefined,
    });
    expect(created.id).toBe('msg123');
    const [createUrl, createInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(createUrl).toBe(
      `https://firestore.googleapis.com/v1/projects/${TEST_PROJECT_ID}/databases/(default)/documents/messages`
    );
    expect(createInit.headers).toMatchObject({ Authorization: 'Bearer tok-ops' });
    expect(JSON.parse(String(createInit.body))).toEqual({
      fields: {
        name: { stringValue: 'Nara' },
        count: { integerValue: '1' },
      },
    });

    const commit = await mod.incrementFirestoreField('guestbook/entry_1', 'claps', 1);
    expect(commit.commitTime).toBe('2026-12-19T12:00:01Z');
    const [commitUrl, commitInit] = fetchMock.mock.calls[2] as [string, RequestInit];
    expect(commitUrl).toBe(
      `https://firestore.googleapis.com/v1/projects/${TEST_PROJECT_ID}/databases/(default)/documents:commit`
    );
    expect(JSON.parse(String(commitInit.body))).toEqual({
      writes: [
        {
          transform: {
            document: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/guestbook/entry_1`,
            fieldTransforms: [
              {
                fieldPath: 'claps',
                increment: { integerValue: '1' },
              },
            ],
          },
        },
      ],
    });

    await expect(mod.incrementFirestoreField('guestbook/entry_1', 'bad field', 1)).rejects.toThrow();
    await expect(mod.incrementFirestoreField('guestbook/entry_1', 'claps', Number.NaN)).rejects.toThrow();
  });

  it('decodes all FirestoreValue types, nested maps/arrays, and unsafe integers', async () => {
    const mod = await import('@/lib/firebase-admin-rest');

    expect(mod.fromFirestoreValue({ nullValue: null })).toBeNull();
    expect(mod.fromFirestoreValue({ booleanValue: true })).toBe(true);
    expect(mod.fromFirestoreValue({ booleanValue: false })).toBe(false);
    expect(mod.fromFirestoreValue({ integerValue: '42' })).toBe(42);
    expect(mod.fromFirestoreValue({ integerValue: '-7' })).toBe(-7);
    expect(mod.fromFirestoreValue({ integerValue: '9007199254740991' })).toBe(9007199254740991);
    expect(mod.fromFirestoreValue({ integerValue: '9007199254740993' })).toBe('9007199254740993');
    expect(mod.fromFirestoreValue({ doubleValue: 3.14 })).toBe(3.14);
    expect(mod.fromFirestoreValue({ timestampValue: '2026-12-19T10:20:30.456Z' })).toBe(
      '2026-12-19T10:20:30.456Z'
    );
    expect(mod.fromFirestoreValue({ stringValue: 'Nara' })).toBe('Nara');
    expect(mod.fromFirestoreValue({ arrayValue: {} })).toEqual([]);
    expect(mod.fromFirestoreValue({ mapValue: {} })).toEqual({});

    expect(
      mod.decodeFirestoreFields({
        title: { stringValue: 'Portfolio' },
        stats: {
          mapValue: {
            fields: {
              stars: { integerValue: '120' },
              ratio: { doubleValue: 0.95 },
              archived: { booleanValue: false },
              deletedAt: { nullValue: null },
              tags: {
                arrayValue: {
                  values: [
                    { stringValue: 'nextjs' },
                    { mapValue: { fields: { level: { integerValue: '3' } } } },
                  ],
                },
              },
            },
          },
        },
      })
    ).toEqual({
      title: 'Portfolio',
      stats: {
        stars: 120,
        ratio: 0.95,
        archived: false,
        deletedAt: null,
        tags: ['nextjs', { level: 3 }],
      },
    });
    expect(mod.decodeFirestoreFields(undefined)).toEqual({});
  });

  it('fetches a Firestore document (200, 404 -> null, 500 -> throws, invalid path)', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-read', expires_in: 3600 }))
      .mockResolvedValueOnce(
        jsonResponse({
          name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/portfolioOwner/profile`,
          fields: {
            name: { stringValue: 'Nara Andra' },
            projectsCount: { integerValue: '12' },
          },
          createTime: '2026-12-19T01:00:00Z',
          updateTime: '2026-12-19T02:00:00Z',
        })
      )
      .mockResolvedValueOnce(jsonResponse({ error: { code: 404, message: 'NOT_FOUND' } }, 404))
      .mockResolvedValueOnce(jsonResponse({ error: { message: otherPrivateKey } }, 500));
    vi.stubGlobal('fetch', fetchMock);

    const doc = await mod.getFirestoreDocument('portfolioOwner/profile');
    expect(doc).toEqual({
      id: 'profile',
      name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/portfolioOwner/profile`,
      fields: {
        name: 'Nara Andra',
        projectsCount: 12,
      },
      createTime: '2026-12-19T01:00:00Z',
      updateTime: '2026-12-19T02:00:00Z',
    });
    const [docUrl, docInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(docUrl).toBe(
      `https://firestore.googleapis.com/v1/projects/${TEST_PROJECT_ID}/databases/(default)/documents/portfolioOwner/profile`
    );
    expect(docInit.headers).toMatchObject({ Authorization: 'Bearer tok-read' });

    expect(await mod.getFirestoreDocument('portfolioOwner/missing')).toBeNull();

    let errMsg = '';
    try {
      await mod.getFirestoreDocument('portfolioOwner/broken');
    } catch (err) {
      errMsg = err instanceof Error ? err.message : String(err);
    }
    expect(errMsg).toMatch(/HTTP 500/);
    expect(errMsg).not.toContain('BEGIN PRIVATE KEY');
    expect(errMsg).not.toContain('tok-read');

    await expect(mod.getFirestoreDocument('portfolioOwner/../admins/x')).rejects.toThrow();
    await expect(mod.getFirestoreDocument('portfolioOwner')).rejects.toThrow();
  });

  it('lists a Firestore collection across multiple pages and handles empty collections', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-list', expires_in: 3600 }))
      // Page 1
      .mockResolvedValueOnce(
        jsonResponse({
          documents: [
            {
              name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects/p1`,
              fields: { title: { stringValue: 'One' }, order: { integerValue: '1' } },
              createTime: '2026-12-19T01:00:00Z',
              updateTime: '2026-12-19T01:00:00Z',
            },
          ],
          nextPageToken: 'cursor-page-2',
        })
      )
      // Page 2
      .mockResolvedValueOnce(
        jsonResponse({
          documents: [
            {
              name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects/p2`,
              fields: { title: { stringValue: 'Two' }, order: { integerValue: '2' } },
            },
          ],
        })
      )
      // Empty collection
      .mockResolvedValueOnce(jsonResponse({}));
    vi.stubGlobal('fetch', fetchMock);

    const items = await mod.listFirestoreCollection('projects', { pageSize: 5000, maxPages: 200 });
    expect(items).toEqual([
      {
        id: 'p1',
        name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects/p1`,
        fields: { title: 'One', order: 1 },
        createTime: '2026-12-19T01:00:00Z',
        updateTime: '2026-12-19T01:00:00Z',
      },
      {
        id: 'p2',
        name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects/p2`,
        fields: { title: 'Two', order: 2 },
        createTime: undefined,
        updateTime: undefined,
      },
    ]);

    const [page1Url] = fetchMock.mock.calls[1] as [string];
    const [page2Url] = fetchMock.mock.calls[2] as [string];
    expect(page1Url).toBe(
      `https://firestore.googleapis.com/v1/projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects?pageSize=1000`
    );
    expect(page2Url).toBe(
      `https://firestore.googleapis.com/v1/projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects?pageSize=1000&pageToken=cursor-page-2`
    );

    expect(await mod.listFirestoreCollection('emptyCollection')).toEqual([]);
    await expect(mod.listFirestoreCollection('projects/doc1')).rejects.toThrow();
  });

  it('verifies admin credentials with optional REQUIRE_ADMIN_EMAIL_VERIFIED gate', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-verify', expires_in: 3600 }))
      // 1) Unverified email, flag unset -> allowed if in admins
      .mockResolvedValueOnce(
        jsonResponse({ users: [{ localId: 'uid1', email: 'a@example.com', emailVerified: false }] })
      )
      .mockResolvedValueOnce(jsonResponse({ fields: { role: { stringValue: 'super' } } }))
      // 2) Unverified email, flag true -> rejected
      .mockResolvedValueOnce(
        jsonResponse({ users: [{ localId: 'uid1', email: 'a@example.com', emailVerified: false }] })
      )
      // 3) Verified email, flag true -> allowed
      .mockResolvedValueOnce(
        jsonResponse({ users: [{ localId: 'uid1', email: 'a@example.com', emailVerified: true }] })
      )
      .mockResolvedValueOnce(jsonResponse({ fields: { role: { stringValue: 'editor' } } }))
      // 4) Verified email, not in admins -> not_admin
      .mockResolvedValueOnce(
        jsonResponse({ users: [{ localId: 'uid2', email: 'b@example.com', emailVerified: true }] })
      )
      .mockResolvedValueOnce(jsonResponse({ error: 'not found' }, 404));
    vi.stubGlobal('fetch', fetchMock);

    expect(await mod.verifyAdminCredentials('short')).toEqual({
      ok: false,
      reason: 'invalid_token',
    });

    expect(await mod.verifyAdminCredentials(makeFakeIdToken())).toEqual({
      ok: true,
      uid: 'uid1',
      email: 'a@example.com',
      emailVerified: false,
      role: 'super',
    });

    process.env.REQUIRE_ADMIN_EMAIL_VERIFIED = 'true';
    expect(await mod.verifyAdminCredentials(makeFakeIdToken())).toEqual({
      ok: false,
      reason: 'email_not_verified',
    });

    expect(await mod.verifyAdminCredentials(makeFakeIdToken())).toEqual({
      ok: true,
      uid: 'uid1',
      email: 'a@example.com',
      emailVerified: true,
      role: 'editor',
    });

    expect(await mod.verifyAdminCredentials(makeFakeIdToken())).toEqual({
      ok: false,
      reason: 'not_admin',
    });
  });

  it('omits cache: no-store on ISR-safe read paths while keeping it on writes and auth checks', async () => {
    const mod = await import('@/lib/firebase-admin-rest');
    setServiceAccountJson();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'tok-isr', expires_in: 3600 }))
      .mockResolvedValueOnce(
        jsonResponse({
          name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/projects/1778635373340`,
          fields: { titleId: { stringValue: 'Demo' } },
        })
      )
      .mockResolvedValueOnce(jsonResponse({ documents: [] }))
      .mockResolvedValueOnce(
        jsonResponse({
          name: `projects/${TEST_PROJECT_ID}/databases/(default)/documents/messages/m1`,
        })
      )
      .mockResolvedValueOnce(jsonResponse({ commitTime: '2026-12-19T12:00:00Z' }))
      .mockResolvedValueOnce(
        jsonResponse({ users: [{ localId: 'uid1', emailVerified: true }] })
      )
      .mockResolvedValueOnce(jsonResponse({ fields: { role: { stringValue: 'super' } } }));
    vi.stubGlobal('fetch', fetchMock);

    await mod.getFirestoreDocument('projects/1778635373340');
    await mod.listFirestoreCollection('certificates');
    await mod.createFirestoreDocument('messages', { name: 'Nara' });
    await mod.incrementFirestoreField('guestbook/entry_1', 'claps', 1);
    await mod.verifyAdminCredentials(makeFakeIdToken());

    // Call 0: OAuth token, Call 1: getFirestoreDocument, Call 2: listFirestoreCollection
    for (const idx of [0, 1, 2]) {
      const [, init] = fetchMock.mock.calls[idx] as [string, RequestInit];
      expect(init.cache).toBeUndefined();
    }
    // Call 3: createFirestoreDocument, Call 4: incrementFirestoreField, Call 5-6: verifyAdminCredentials
    for (const idx of [3, 4, 5, 6]) {
      const [, init] = fetchMock.mock.calls[idx] as [string, RequestInit];
      expect(init.cache).toBe('no-store');
    }
  });
});

describe('require-admin REQUIRE_ADMIN_EMAIL_VERIFIED toggle', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...ORIGINAL_ENV };
  });

  it('keeps unverified admins allowed by default and blocks them when enabled', async () => {
    vi.resetModules();
    delete process.env.REQUIRE_ADMIN_EMAIL_VERIFIED;
    const { isAdminToken } = await import('@/lib/require-admin');

    const unverifiedTokenDefault = makeFakeIdToken(3600, 'd');
    const unverifiedTokenStrict = makeFakeIdToken(3600, 's');
    const verifiedTokenStrict = makeFakeIdToken(3600, 'v');

    const fetchMock = vi
      .fn()
      // Default mode, unverified user -> lookup ok, admins doc ok
      .mockResolvedValueOnce(jsonResponse({ users: [{ localId: 'uid1', emailVerified: false }] }))
      .mockResolvedValueOnce(jsonResponse({ name: 'admins/uid1' }))
      // Strict mode, unverified user -> rejected before Firestore read
      .mockResolvedValueOnce(jsonResponse({ users: [{ localId: 'uid1', emailVerified: false }] }))
      // Strict mode, verified user -> lookup ok, admins doc ok
      .mockResolvedValueOnce(jsonResponse({ users: [{ localId: 'uid1', emailVerified: true }] }))
      .mockResolvedValueOnce(jsonResponse({ name: 'admins/uid1' }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await isAdminToken(unverifiedTokenDefault)).toBe(true);

    process.env.REQUIRE_ADMIN_EMAIL_VERIFIED = 'true';
    expect(await isAdminToken(unverifiedTokenStrict)).toBe(false);
    expect(await isAdminToken(verifiedTokenStrict)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });
});
