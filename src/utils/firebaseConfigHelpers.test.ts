import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveFirebaseConfig,
  type FirebaseAppletConfig,
} from './firebaseConfigHelpers';

const BASE_CONFIG: FirebaseAppletConfig = {
  projectId: 'possible-link-c0z9n',
  appId: '1:6536988107:web:aec17c80d901fb7882e24e',
  apiKey: 'AIzaTestKey123',
  authDomain: 'possible-link-c0z9n.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-remixrentm0j0sma-7d527c09-6869-4f66-a766-a6c1fd80a545',
  storageBucket: 'possible-link-c0z9n.firebasestorage.app',
  messagingSenderId: '6536988107',
  measurementId: '',
};

describe('firebaseConfigHelpers', () => {
  it('preserves baseline firebase-applet-config.json values when env overrides are empty or omitted', () => {
    const resolved = resolveFirebaseConfig(BASE_CONFIG, {
      VITE_FIREBASE_API_KEY: '   ',
      VITE_FIREBASE_PROJECT_ID: '',
    });

    assert.equal(resolved.projectId, BASE_CONFIG.projectId);
    assert.equal(resolved.apiKey, BASE_CONFIG.apiKey);
    assert.equal(resolved.firestoreDatabaseId, BASE_CONFIG.firestoreDatabaseId);
  });

  it('applies trimmed VITE_FIREBASE_* overrides cleanly for self-hosted deployments', () => {
    const resolved = resolveFirebaseConfig(BASE_CONFIG, {
      VITE_FIREBASE_PROJECT_ID: '  custom-prod-proj  ',
      VITE_FIREBASE_AUTH_DOMAIN: 'auth.rentmojo-custom.in',
      VITE_FIREBASE_FIRESTORE_DATABASE_ID: 'custom-db-id',
      VITE_FIREBASE_MEASUREMENT_ID: 'G-TEST1234',
    });

    assert.equal(resolved.projectId, 'custom-prod-proj');
    assert.equal(resolved.authDomain, 'auth.rentmojo-custom.in');
    assert.equal(resolved.firestoreDatabaseId, 'custom-db-id');
    assert.equal(resolved.measurementId, 'G-TEST1234');
    assert.equal(resolved.apiKey, BASE_CONFIG.apiKey);
  });
});
