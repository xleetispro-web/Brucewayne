export interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId?: string;
  oAuthClientId?: string;
  recaptchaSiteKey?: string;
}

export interface FirebaseViteEnv {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_FIRESTORE_DATABASE_ID?: string;
  VITE_FIREBASE_MEASUREMENT_ID?: string;
}

function pickNonEmpty(override: unknown, fallback: string): string {
  const clean = typeof override === 'string' ? override.trim() : '';
  return clean.length > 0 ? clean : fallback;
}

/**
 * Resolves the active Firebase configuration using firebase-applet-config.json
 * as the authoritative baseline while allowing optional VITE_FIREBASE_* .env
 * overrides for self-hosted production environments.
 */
export function resolveFirebaseConfig(
  baseConfig: FirebaseAppletConfig,
  env: FirebaseViteEnv = {}
): FirebaseAppletConfig {
  return {
    ...baseConfig,
    apiKey: pickNonEmpty(env.VITE_FIREBASE_API_KEY, baseConfig.apiKey),
    authDomain: pickNonEmpty(env.VITE_FIREBASE_AUTH_DOMAIN, baseConfig.authDomain),
    projectId: pickNonEmpty(env.VITE_FIREBASE_PROJECT_ID, baseConfig.projectId),
    storageBucket: pickNonEmpty(env.VITE_FIREBASE_STORAGE_BUCKET, baseConfig.storageBucket),
    messagingSenderId: pickNonEmpty(
      env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      baseConfig.messagingSenderId
    ),
    appId: pickNonEmpty(env.VITE_FIREBASE_APP_ID, baseConfig.appId),
    firestoreDatabaseId: pickNonEmpty(
      env.VITE_FIREBASE_FIRESTORE_DATABASE_ID,
      baseConfig.firestoreDatabaseId
    ),
    measurementId: pickNonEmpty(env.VITE_FIREBASE_MEASUREMENT_ID, baseConfig.measurementId || ''),
  };
}
