import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { initializeFirebaseAdmin, isFirebaseAdminConfigured } from './config/firebase.js';

const env = getEnv();
initializeFirebaseAdmin();

const app = createApp();

app.listen(env.port, () => {
  console.log(`LeadFlow CRM API listening on http://localhost:${env.port}`);
  if (!isFirebaseAdminConfigured()) {
    console.warn(
      '[LeadFlow CRM] Firebase Admin credentials are not configured yet. ' +
        'Protected endpoints will return 503 until FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS) are set in server/.env.'
    );
  }
});
