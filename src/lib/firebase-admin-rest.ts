import { firebaseConfig } from '@/firebase/config';

const OAUTH_TOKEN_URI = 'https://oauth2.googleapis.com/token';
const ADMIN_SCOPES = [
  'https://www.googleapis.com/auth/datastore',
  'https://www.googleapis.com/auth/identitytoolkit',
].join(' ');
const TOKEN_REFRESH_MARGIN_MS = 60 * 1000;
const REQUEST_TIMEOUT_MS = 10 * 1000;
const MAX_VALUE_DEPTH = 20;
const MAX_PATH_LENGTH = 1500;
const MAX_SEGMENT_LENGTH = 128;
const MAX_TOKEN_CACHE_ENTRIES = 8;

const SEGMENT_RE = /^(?!\.\.?$)(?!__.*__$)[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
const PROJECT_ID_RE = /^[a-z0-9][a-z0-9-]{4,62}$/;
const FIELD_SEGMENT_RE = /^[A-Za-z_][A-Za-z0-9_]{0,127}$/;

interface ServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
  tokenUri: string;
}

interface CachedAccessToken {
  accessToken: string;
  expiresAtMs: number;
}

export type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { stringValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

export interface FirestoreDocumentData {
  id: string;
  name: string;
  fields: Record<string, unknown>;
  createTime?: string;
  updateTime?: string;
}

export interface CreatedFirestoreDocument {
  id: string;
  name: string;
  createTime?: string;
  updateTime?: string;
}

export type AdminVerificationResult =
  | { ok: true; uid: string; email?: string; emailVerified: boolean; role?: string }
  | {
      ok: false;
      reason:
        | 'invalid_token'
        | 'not_configured'
        | 'email_not_verified'
        | 'not_admin'
        | 'lookup_failed';
    };

const tokenCache = new Map<string, CachedAccessToken>();

function normalizePem(raw: string): string {
  return raw.replace(/\\n/g, '\n').trim();
}

function isPkcs8Pem(pem: string): boolean {
  return (
    pem.includes('-----BEGIN PRIVATE KEY-----') &&
    pem.includes('-----END PRIVATE KEY-----')
  );
}

function readServiceAccountConfig(): ServiceAccountConfig | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const projectId =
        typeof parsed.project_id === 'string' && parsed.project_id.trim()
          ? parsed.project_id.trim()
          : '';
      const clientEmail =
        typeof parsed.client_email === 'string' && parsed.client_email.trim()
          ? parsed.client_email.trim()
          : '';
      const privateKey =
        typeof parsed.private_key === 'string' ? normalizePem(parsed.private_key) : '';
      const rawTokenUri =
        typeof parsed.token_uri === 'string' && parsed.token_uri.trim()
          ? parsed.token_uri.trim()
          : OAUTH_TOKEN_URI;

      if (!PROJECT_ID_RE.test(projectId) || !clientEmail || !isPkcs8Pem(privateKey)) {
        return null;
      }
      if (rawTokenUri !== OAUTH_TOKEN_URI) {
        return null;
      }
      return { projectId, clientEmail, privateKey, tokenUri: OAUTH_TOKEN_URI };
    } catch {
      return null;
    }
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || '';
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? normalizePem(process.env.FIREBASE_PRIVATE_KEY)
    : '';
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId;

  if (!PROJECT_ID_RE.test(projectId) || !clientEmail || !isPkcs8Pem(privateKey)) {
    return null;
  }

  return { projectId, clientEmail, privateKey, tokenUri: OAUTH_TOKEN_URI };
}

export function isFirebaseAdminConfigured(): boolean {
  return readServiceAccountConfig() !== null;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s+/g, '');
  if (!body) {
    throw new Error('Invalid Firebase Admin private key');
  }
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function credentialCacheKey(config: ServiceAccountConfig): Promise<string> {
  const data = new TextEncoder().encode(
    `${config.projectId}\n${config.clientEmail}\n${config.privateKey}`
  );
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function signJwtAssertion(config: ServiceAccountConfig, nowMs: number): Promise<string> {
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + 3600;
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: config.clientEmail,
      scope: ADMIN_SCOPES,
      aud: config.tokenUri,
      iat,
      exp,
    })
  );
  const signingInput = `${header}.${payload}`;

  let key: CryptoKey;
  try {
    key = await crypto.subtle.importKey(
      'pkcs8',
      pemToDer(config.privateKey),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );
  } catch {
    throw new Error('Invalid Firebase Admin private key');
  }

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // Omit cache: 'no-store' by default so ISR/SSG routes reading public Firestore data
    // do not bail out with Next.js app-static-to-dynamic-error at runtime.
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function getAdminAccessToken(): Promise<string> {
  const config = readServiceAccountConfig();
  if (!config) {
    throw new Error('Firebase Admin credentials are not configured');
  }

  const now = Date.now();
  const cacheKey = await credentialCacheKey(config);
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAtMs > now) {
    return cached.accessToken;
  }
  if (cached) {
    tokenCache.delete(cacheKey);
  }

  const assertion = await signJwtAssertion(config, now);
  let res: Response;
  try {
    res = await fetchWithTimeout(config.tokenUri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    });
  } catch {
    throw new Error('Failed to reach Firebase Admin token endpoint');
  }

  if (!res.ok) {
    throw new Error(`Failed to obtain Firebase Admin access token (HTTP ${res.status})`);
  }

  let data: { access_token?: unknown; expires_in?: unknown };
  try {
    data = (await res.json()) as { access_token?: unknown; expires_in?: unknown };
  } catch {
    throw new Error('Invalid response from Firebase Admin token endpoint');
  }

  if (typeof data.access_token !== 'string' || !data.access_token) {
    throw new Error('Firebase Admin token endpoint returned no access token');
  }

  const expiresInSec =
    typeof data.expires_in === 'number' && Number.isFinite(data.expires_in) && data.expires_in > 0
      ? data.expires_in
      : 0;
  const expiresAtMs = now + expiresInSec * 1000 - TOKEN_REFRESH_MARGIN_MS;

  if (expiresAtMs > now) {
    if (tokenCache.size >= MAX_TOKEN_CACHE_ENTRIES) {
      tokenCache.clear();
    }
    tokenCache.set(cacheKey, { accessToken: data.access_token, expiresAtMs });
  }

  return data.access_token;
}

export function validateFirestorePath(path: string, kind: 'collection' | 'document'): string[] {
  if (typeof path !== 'string' || path.length === 0 || path.length > MAX_PATH_LENGTH) {
    throw new Error(`Invalid Firestore ${kind} path`);
  }
  if (
    path.startsWith('/') ||
    path.endsWith('/') ||
    path.includes('..') ||
    path.includes('\\') ||
    path.includes('?') ||
    path.includes('#') ||
    path.includes('%') ||
    path.includes('\0')
  ) {
    throw new Error(`Invalid Firestore ${kind} path`);
  }

  const segments = path.split('/');
  for (const segment of segments) {
    if (
      !segment ||
      segment.length > MAX_SEGMENT_LENGTH ||
      !SEGMENT_RE.test(segment)
    ) {
      throw new Error(`Invalid Firestore ${kind} path`);
    }
  }

  const isOdd = segments.length % 2 === 1;
  if (kind === 'collection' && !isOdd) {
    throw new Error('Firestore collection path must have an odd number of segments');
  }
  if (kind === 'document' && isOdd) {
    throw new Error('Firestore document path must have an even number of segments');
  }

  return segments;
}

function validateFieldPath(fieldPath: string): string {
  if (typeof fieldPath !== 'string' || !fieldPath || fieldPath.length > 512) {
    throw new Error('Invalid Firestore field path');
  }
  const parts = fieldPath.split('.');
  for (const part of parts) {
    if (!FIELD_SEGMENT_RE.test(part)) {
      throw new Error('Invalid Firestore field path');
    }
  }
  return fieldPath;
}

function encodeNumber(value: number): { integerValue: string } | { doubleValue: number } {
  if (!Number.isFinite(value)) {
    throw new TypeError('Firestore numeric values must be finite');
  }
  if (Number.isInteger(value) && Number.isSafeInteger(value)) {
    return { integerValue: String(Object.is(value, -0) ? 0 : value) };
  }
  return { doubleValue: value };
}

function formatTimestampFromSeconds(seconds: number, nanoseconds: number): string {
  const base = new Date(seconds * 1000);
  if (Number.isNaN(base.getTime())) {
    throw new RangeError('Invalid Firestore timestamp value');
  }
  if (nanoseconds === 0) {
    return base.toISOString();
  }
  const frac = String(nanoseconds).padStart(9, '0').replace(/0+$/, '');
  return base.toISOString().replace(/\.\d{3}Z$/, `.${frac}Z`);
}

function isPlainObject(value: object): value is Record<string, unknown> {
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function toFirestoreValue(
  value: unknown,
  depth = 0,
  seen: WeakSet<object> = new WeakSet()
): FirestoreValue {
  if (depth > MAX_VALUE_DEPTH) {
    throw new RangeError('Firestore value exceeds maximum nesting depth');
  }
  if (value === null || value === undefined) {
    return { nullValue: null };
  }
  if (typeof value === 'boolean') {
    return { booleanValue: value };
  }
  if (typeof value === 'number') {
    return encodeNumber(value);
  }
  if (typeof value === 'string') {
    return { stringValue: value };
  }
  if (typeof value !== 'object') {
    throw new TypeError(`Unsupported Firestore value type: ${typeof value}`);
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new RangeError('Invalid Date for Firestore timestamp');
    }
    return { timestampValue: value.toISOString() };
  }

  if (seen.has(value)) {
    throw new TypeError('Circular reference in Firestore value');
  }
  seen.add(value);

  try {
    const maybeTimestamp = value as { toDate?: unknown; seconds?: unknown; nanoseconds?: unknown };
    if (typeof maybeTimestamp.toDate === 'function') {
      const converted: unknown = (maybeTimestamp.toDate as () => unknown)();
      if (!(converted instanceof Date) || Number.isNaN(converted.getTime())) {
        throw new RangeError('Invalid Timestamp.toDate() value');
      }
      return { timestampValue: converted.toISOString() };
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return { arrayValue: {} };
      }
      return {
        arrayValue: {
          values: value.map((item) => toFirestoreValue(item, depth + 1, seen)),
        },
      };
    }

    if (isPlainObject(value)) {
      const keys = Object.keys(value);
      const isSecondsOnly =
        (keys.length === 1 && keys[0] === 'seconds') ||
        (keys.length === 2 && keys.includes('seconds') && keys.includes('nanoseconds'));
      if (
        isSecondsOnly &&
        typeof maybeTimestamp.seconds === 'number' &&
        Number.isSafeInteger(maybeTimestamp.seconds) &&
        (maybeTimestamp.nanoseconds === undefined ||
          (typeof maybeTimestamp.nanoseconds === 'number' &&
            Number.isInteger(maybeTimestamp.nanoseconds) &&
            maybeTimestamp.nanoseconds >= 0 &&
            maybeTimestamp.nanoseconds <= 999_999_999))
      ) {
        return {
          timestampValue: formatTimestampFromSeconds(
            maybeTimestamp.seconds,
            maybeTimestamp.nanoseconds ?? 0
          ),
        };
      }

      const fields: Record<string, FirestoreValue> = {};
      for (const [k, v] of Object.entries(value)) {
        if (v !== undefined) {
          fields[k] = toFirestoreValue(v, depth + 1, seen);
        }
      }
      return { mapValue: { fields } };
    }

    throw new TypeError('Unsupported object instance for Firestore value');
  } finally {
    seen.delete(value);
  }
}

export function encodeFirestoreFields(
  fields: Record<string, unknown>
): Record<string, FirestoreValue> {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('Firestore document fields must be a plain object');
  }
  const encoded: Record<string, FirestoreValue> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) {
      encoded[key] = toFirestoreValue(value);
    }
  }
  return encoded;
}

export function decodeFirestoreFields(
  fields?: Record<string, FirestoreValue>
): Record<string, unknown> {
  if (!fields || typeof fields !== 'object') {
    return {};
  }
  const decoded: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    if (value && typeof value === 'object') {
      decoded[key] = fromFirestoreValue(value);
    }
  }
  return decoded;
}

export function fromFirestoreValue(value: FirestoreValue): unknown {
  if (!value || typeof value !== 'object') {
    return null;
  }
  if ('nullValue' in value) {
    return null;
  }
  if ('booleanValue' in value) {
    return Boolean(value.booleanValue);
  }
  if ('integerValue' in value) {
    const raw = String(value.integerValue);
    const n = Number(raw);
    return raw !== '' && Number.isSafeInteger(n) ? n : raw;
  }
  if ('doubleValue' in value) {
    return Number(value.doubleValue);
  }
  if ('timestampValue' in value) {
    return value.timestampValue;
  }
  if ('stringValue' in value) {
    return value.stringValue;
  }
  if ('arrayValue' in value) {
    return (value.arrayValue?.values ?? []).map((item) => fromFirestoreValue(item));
  }
  if ('mapValue' in value) {
    return decodeFirestoreFields(value.mapValue?.fields);
  }
  return null;
}

interface RawFirestoreDocument {
  name?: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

function mapFirestoreDocument(doc: RawFirestoreDocument): FirestoreDocumentData {
  const name = typeof doc?.name === 'string' ? doc.name : '';
  const id = name.split('/').pop() || '';
  if (!name || !id) {
    throw new Error('Firestore returned an invalid document response');
  }
  return {
    id,
    name,
    fields: decodeFirestoreFields(doc.fields),
    createTime: typeof doc.createTime === 'string' ? doc.createTime : undefined,
    updateTime: typeof doc.updateTime === 'string' ? doc.updateTime : undefined,
  };
}

function clampInt(
  value: number | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

export async function getFirestoreDocument(
  documentPath: string
): Promise<FirestoreDocumentData | null> {
  const segments = validateFirestorePath(documentPath, 'document');
  const config = readServiceAccountConfig();
  if (!config) {
    throw new Error('Firebase Admin credentials are not configured');
  }

  const encodedPath = segments.map(encodeURIComponent).join('/');
  const accessToken = await getAdminAccessToken();
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    `/databases/(default)/documents/${encodedPath}`;

  let res: Response;
  try {
    res = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new Error('Failed to fetch Firestore document');
  }

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Firestore document fetch failed (HTTP ${res.status})`);
  }

  let doc: RawFirestoreDocument;
  try {
    doc = (await res.json()) as RawFirestoreDocument;
  } catch {
    throw new Error('Invalid response from Firestore document endpoint');
  }

  return mapFirestoreDocument(doc);
}

export async function listFirestoreCollection(
  collectionPath: string,
  options?: { pageSize?: number; maxPages?: number }
): Promise<FirestoreDocumentData[]> {
  const segments = validateFirestorePath(collectionPath, 'collection');
  const config = readServiceAccountConfig();
  if (!config) {
    throw new Error('Firebase Admin credentials are not configured');
  }

  const pageSize = clampInt(options?.pageSize, 300, 1, 1000);
  const maxPages = clampInt(options?.maxPages, 20, 1, 100);
  const encodedPath = segments.map(encodeURIComponent).join('/');
  const baseUrl =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    `/databases/(default)/documents/${encodedPath}`;

  const results: FirestoreDocumentData[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const accessToken = await getAdminAccessToken();
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    let res: Response;
    try {
      res = await fetchWithTimeout(`${baseUrl}?${params.toString()}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch {
      throw new Error('Failed to list Firestore collection');
    }

    if (!res.ok) {
      throw new Error(`Firestore collection list failed (HTTP ${res.status})`);
    }

    let data: { documents?: RawFirestoreDocument[]; nextPageToken?: unknown };
    try {
      data = (await res.json()) as typeof data;
    } catch {
      throw new Error('Invalid response from Firestore collection endpoint');
    }

    if (Array.isArray(data.documents)) {
      for (const doc of data.documents) {
        results.push(mapFirestoreDocument(doc));
      }
    }

    if (typeof data.nextPageToken === 'string' && data.nextPageToken.length > 0) {
      pageToken = data.nextPageToken;
    } else {
      break;
    }
  }

  return results;
}

export async function createFirestoreDocument(
  collectionPath: string,
  fields: Record<string, unknown>
): Promise<CreatedFirestoreDocument> {
  const config = readServiceAccountConfig();
  if (!config) {
    throw new Error('Firebase Admin credentials are not configured');
  }

  const segments = validateFirestorePath(collectionPath, 'collection');
  const encodedPath = segments.map(encodeURIComponent).join('/');
  const body = JSON.stringify({ fields: encodeFirestoreFields(fields) });
  const accessToken = await getAdminAccessToken();

  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    `/databases/(default)/documents/${encodedPath}`;

  let res: Response;
  try {
    res = await fetchWithTimeout(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body,
    });
  } catch {
    throw new Error('Failed to create Firestore document');
  }

  if (!res.ok) {
    throw new Error(`Firestore document creation failed (HTTP ${res.status})`);
  }

  const doc = (await res.json()) as {
    name?: string;
    createTime?: string;
    updateTime?: string;
  };
  const name = typeof doc.name === 'string' ? doc.name : '';
  const id = name.split('/').pop() || '';
  if (!name || !id) {
    throw new Error('Firestore returned an invalid document response');
  }

  return {
    id,
    name,
    createTime: doc.createTime,
    updateTime: doc.updateTime,
  };
}

export async function incrementFirestoreField(
  documentPath: string,
  fieldPath: string,
  amount: number
): Promise<{ commitTime?: string }> {
  const config = readServiceAccountConfig();
  if (!config) {
    throw new Error('Firebase Admin credentials are not configured');
  }

  const segments = validateFirestorePath(documentPath, 'document');
  const cleanFieldPath = validateFieldPath(fieldPath);
  const encodedIncrement = encodeNumber(amount);
  const encodedPath = segments.map(encodeURIComponent).join('/');
  const accessToken = await getAdminAccessToken();

  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    `/databases/(default)/documents:commit`;

  let res: Response;
  try {
    res = await fetchWithTimeout(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        writes: [
          {
            transform: {
              document: `projects/${config.projectId}/databases/(default)/documents/${encodedPath}`,
              fieldTransforms: [
                {
                  fieldPath: cleanFieldPath,
                  increment: encodedIncrement,
                },
              ],
            },
          },
        ],
      }),
    });
  } catch {
    throw new Error('Failed to commit Firestore field increment');
  }

  if (!res.ok) {
    throw new Error(`Firestore field increment failed (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { commitTime?: string };
  return { commitTime: typeof data.commitTime === 'string' ? data.commitTime : undefined };
}

export async function verifyAdminCredentials(idToken: string): Promise<AdminVerificationResult> {
  if (typeof idToken !== 'string' || idToken.length < 100 || idToken.length > 4096) {
    return { ok: false, reason: 'invalid_token' };
  }

  const config = readServiceAccountConfig();
  if (!config) {
    return { ok: false, reason: 'not_configured' };
  }

  let accessToken: string;
  try {
    accessToken = await getAdminAccessToken();
  } catch {
    return { ok: false, reason: 'lookup_failed' };
  }

  const lookupUrl =
    `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    '/accounts:lookup';

  let lookupRes: Response;
  try {
    lookupRes = await fetchWithTimeout(lookupUrl, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    });
  } catch {
    return { ok: false, reason: 'lookup_failed' };
  }

  if (lookupRes.status === 400 || lookupRes.status === 401) {
    return { ok: false, reason: 'invalid_token' };
  }
  if (!lookupRes.ok) {
    return { ok: false, reason: 'lookup_failed' };
  }

  let lookupData: {
    users?: {
      localId?: string;
      email?: string;
      emailVerified?: boolean;
      disabled?: boolean;
    }[];
  };
  try {
    lookupData = (await lookupRes.json()) as typeof lookupData;
  } catch {
    return { ok: false, reason: 'lookup_failed' };
  }

  const user = lookupData.users?.[0];
  if (!user?.localId || user.disabled) {
    return { ok: false, reason: 'invalid_token' };
  }

  const emailVerified = user.emailVerified === true;
  if (process.env.REQUIRE_ADMIN_EMAIL_VERIFIED === 'true' && !emailVerified) {
    return { ok: false, reason: 'email_not_verified' };
  }

  let adminDocSegments: string[];
  try {
    adminDocSegments = validateFirestorePath(`admins/${user.localId}`, 'document');
  } catch {
    return { ok: false, reason: 'invalid_token' };
  }

  const adminUrl =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}` +
    `/databases/(default)/documents/${adminDocSegments.map(encodeURIComponent).join('/')}` +
    '?mask.fieldPaths=role';

  let adminRes: Response;
  try {
    adminRes = await fetchWithTimeout(adminUrl, {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    return { ok: false, reason: 'lookup_failed' };
  }

  if (adminRes.status === 404) {
    return { ok: false, reason: 'not_admin' };
  }
  if (!adminRes.ok) {
    return { ok: false, reason: 'lookup_failed' };
  }

  let adminDoc: { fields?: { role?: { stringValue?: string } } };
  try {
    adminDoc = (await adminRes.json()) as typeof adminDoc;
  } catch {
    return { ok: false, reason: 'lookup_failed' };
  }

  const role =
    typeof adminDoc.fields?.role?.stringValue === 'string'
      ? adminDoc.fields.role.stringValue
      : undefined;

  return {
    ok: true,
    uid: user.localId,
    email: typeof user.email === 'string' ? user.email : undefined,
    emailVerified,
    role,
  };
}
