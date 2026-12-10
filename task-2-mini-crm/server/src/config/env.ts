import dotenv from 'dotenv';

dotenv.config();

export interface ServerEnv {
  port: number;
  nodeEnv: string;
  clientOrigins: string[];
  firebaseProjectId: string;
  firebaseClientEmail: string;
  firebasePrivateKey: string;
  googleApplicationCredentials: string;
  firestoreEmulatorHost: string;
  firebaseAuthEmulatorHost: string;
}

export function getEnv(): ServerEnv {
  const rawOrigins = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const clientOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    port: Number(process.env.PORT || 5000),
    nodeEnv: process.env.NODE_ENV || 'development',
    clientOrigins,
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    firestoreEmulatorHost: process.env.FIRESTORE_EMULATOR_HOST || '',
    firebaseAuthEmulatorHost: process.env.FIREBASE_AUTH_EMULATOR_HOST || '',
  };
}
