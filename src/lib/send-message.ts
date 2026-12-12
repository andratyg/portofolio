/**
 * Saves a visitor's message to the `messages` collection. Firestore is only
 * imported when a message is actually sent, so public pages do not load it.
 */
export async function sendMessage(fields: { name: string; email: string; message: string }) {
  const { collection, addDoc, initializeFirestore, getFirestore } = await import('firebase/firestore');
  const { initializeFirebase } = await import('@/firebase');
  const services = initializeFirebase();
  let db;
  try {
    db = initializeFirestore(services.firebaseApp, { experimentalAutoDetectLongPolling: true });
  } catch {
    db = getFirestore(services.firebaseApp);
  }
  await addDoc(collection(db, 'messages'), { ...fields, createdAt: new Date().toISOString() });
}
