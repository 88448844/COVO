
import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore'
import { getFunctions, Functions } from 'firebase/functions';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getDatabase, Database } from 'firebase/database'; // Import Realtime Database

// This function is now universal (can be called on client or server).
// It returns a non-proxied object, which is safe.
function initializeFirebase(): FirebaseApp {
  if (getApps().length) {
    return getApp();
  }
  // If not in a Firebase Hosting environment, this will use the config object.
  // In a Firebase Hosting environment, it will be auto-configured.
  return initializeApp(firebaseConfig);
}

// Server-side SDK getter
export function getServerSdks(): { auth: Auth; firestore: Firestore; firebaseApp: FirebaseApp } {
  const firebaseApp = initializeFirebase();
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);
  return { auth, firestore, firebaseApp };
}

// Client-side SDK getter. This is intended to be used within client components.
export function getClientSdks(): { auth: Auth; firestore: Firestore; firebaseApp: FirebaseApp, functions: Functions, storage: FirebaseStorage, database: Database } {
  const firebaseApp = initializeFirebase();
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);
  const functions = getFunctions(firebaseApp);
  const storage = getStorage(firebaseApp);
  const database = getDatabase(firebaseApp); // Get Realtime Database instance
  return { auth, firestore, firebaseApp, functions, storage, database };
}


export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './error-emitter';
export * from './errors';
