import { applicationDefault, cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getEnv } from './env.js';

let cachedApp: App | null = null;
let initAttempted = false;

function hasPlaceholders(projectId: string, clientEmail: string, privateKey: string): boolean {
  return (
    projectId.includes('your-firebase-project-id') ||
    clientEmail.includes('your-firebase-project-id') ||
    privateKey.includes('YOUR_PRIVATE_KEY_HERE')
  );
}

export function isFirebaseAdminConfigured(): boolean {
  const env = getEnv();
  const hasExplicitCert =
    Boolean(env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey) &&
    !hasPlaceholders(env.firebaseProjectId, env.firebaseClientEmail, env.firebasePrivateKey);
  const hasAppCreds = Boolean(env.googleApplicationCredentials);
  const hasEmulator = Boolean(env.firestoreEmulatorHost || env.firebaseAuthEmulatorHost);
  return hasExplicitCert || hasAppCreds || hasEmulator;
}

export function initializeFirebaseAdmin(): App | null {
  if (cachedApp) {
    return cachedApp;
  }

  const existingApps = getApps();
  if (existingApps.length > 0) {
    cachedApp = existingApps[0];
    return cachedApp;
  }

  if (initAttempted) {
    return null;
  }
  initAttempted = true;

  const env = getEnv();

  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  if (
    env.firebaseProjectId &&
    env.firebaseClientEmail &&
    env.firebasePrivateKey &&
    !hasPlaceholders(env.firebaseProjectId, env.firebaseClientEmail, env.firebasePrivateKey)
  ) {
    cachedApp = initializeApp({
      credential: cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey,
      }),
      projectId: env.firebaseProjectId,
    });
    return cachedApp;
  }

  if (env.googleApplicationCredentials) {
    cachedApp = initializeApp({
      credential: applicationDefault(),
      projectId: env.firebaseProjectId || undefined,
    });
    return cachedApp;
  }

  // Emulator fallback when running with FIRESTORE_EMULATOR_HOST / FIREBASE_AUTH_EMULATOR_HOST
  cachedApp = initializeApp({
    projectId: env.firebaseProjectId || 'leadflow-crm-demo',
  });
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  const app = initializeFirebaseAdmin();
  if (!app) {
    throw new Error(
      'Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS).'
    );
  }
  return getAuth(app);
}

export function getFirebaseFirestore(): Firestore {
  const app = initializeFirebaseAdmin();
  if (!app) {
    throw new Error(
      'Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS).'
    );
  }
  return getFirestore(app);
}
