'use client';

/**
 * Firebase ID token of the signed-in admin, sent with every admin server action
 * (AI helpers, cache revalidation) so the server can check who is calling.
 */
export async function adminIdToken(): Promise<string> {
  const [{ getAuth }, { getApp }] = await Promise.all([import('firebase/auth'), import('firebase/app')]);
  const user = getAuth(getApp()).currentUser;
  if (!user) throw new Error('Not signed in');
  return user.getIdToken();
}
