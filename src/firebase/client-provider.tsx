'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [firestoreInstance, setFirestoreInstance] = React.useState<any>(null);

  const firebaseServices = useMemo(() => {
    return initializeFirebase();
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    // Only fetch the App Check module when a site key is configured so public pages
    // without App Check pay zero extra bundle cost.
    const appCheckReady = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY
      ? import('@/lib/firebase-appcheck')
          .then(({ initFirebaseAppCheck }) => {
            if (!cancelled) {
              initFirebaseAppCheck(firebaseServices.firebaseApp);
            }
          })
          .catch(() => {
            // Never block Firestore initialization if App Check fails to load.
          })
      : Promise.resolve();

    // Lazily load firestore to save JS payload size, with long polling auto-detection to prevent QUIC timeout errors
    appCheckReady
      .then(() => import('firebase/firestore'))
      .then(({ initializeFirestore, getFirestore }) => {
        if (cancelled) return;
        try {
          const db = initializeFirestore(firebaseServices.firebaseApp, {
            experimentalAutoDetectLongPolling: true,
          });
          setFirestoreInstance(db);
        } catch {
          setFirestoreInstance(getFirestore(firebaseServices.firebaseApp));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [firebaseServices.firebaseApp]);

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firestoreInstance} // Initially null, populates later
    >
      {children}
    </FirebaseProvider>
  );
}
