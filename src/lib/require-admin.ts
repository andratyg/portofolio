import { firebaseConfig } from '@/firebase/config';

/**
 * Server actions are public endpoints: anyone who finds an action id in the
 * JavaScript bundle can call it. The AI helpers spend Gemini quota and the
 * revalidate action purges the page cache, so each one checks that the caller
 * is a signed-in admin before doing anything.
 *
 * The client sends its Firebase ID token. Google verifies the token
 * (accounts:lookup), and Firestore, under the security rules, only lets that
 * user read admins/<uid> when it is their own document. A 200 therefore means
 * the token is valid and the user is listed in `admins`.
 */

const CACHE_MS = 5 * 60 * 1000;
const verified = new Map<string, number>();

async function lookupUid(idToken: string): Promise<string | null> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { users?: { localId?: string; disabled?: boolean }[] };
  const user = data.users?.[0];
  if (!user?.localId || user.disabled) return null;
  return user.localId;
}

async function isListedAdmin(uid: string, idToken: string): Promise<boolean> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}` +
    `/databases/(default)/documents/admins/${encodeURIComponent(uid)}?mask.fieldPaths=role`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
    cache: 'no-store',
  });
  return res.ok;
}

export async function isAdminToken(idToken: unknown): Promise<boolean> {
  if (typeof idToken !== 'string' || idToken.length < 100 || idToken.length > 4096) return false;

  const now = Date.now();
  const until = verified.get(idToken);
  if (until && until > now) return true;

  try {
    const uid = await lookupUid(idToken);
    if (!uid || !(await isListedAdmin(uid, idToken))) return false;
  } catch {
    return false;
  }

  if (verified.size > 100) verified.clear();
  verified.set(idToken, now + CACHE_MS);
  return true;
}

export async function requireAdmin(idToken: unknown): Promise<void> {
  if (!(await isAdminToken(idToken))) {
    throw new Error('Unauthorized');
  }
}
