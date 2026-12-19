'use client';

import type { FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';

const initializedApps = new WeakMap<FirebaseApp, AppCheck>();

/**
 * Initializes Firebase App Check once per app in the browser when
 * NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY is configured. Returns null without
 * throwing on the server, when unconfigured, or if initialization fails.
 */
export function initFirebaseAppCheck(app: FirebaseApp): AppCheck | null {
  if (typeof window === 'undefined') return null;

  const siteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY?.trim();
  if (!siteKey) return null;

  const existing = initializedApps.get(app);
  if (existing) return existing;

  try {
    const provider =
      process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER?.trim().toLowerCase() === 'enterprise'
        ? new ReCaptchaEnterpriseProvider(siteKey)
        : new ReCaptchaV3Provider(siteKey);

    const appCheck = initializeAppCheck(app, {
      provider,
      isTokenAutoRefreshEnabled: true,
    });
    initializedApps.set(app, appCheck);
    return appCheck;
  } catch (error) {
    console.warn('Firebase App Check initialization skipped:', error);
    return null;
  }
}
