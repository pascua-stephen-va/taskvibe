import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFirebaseAuthError,
  parseFirebaseEnvConfig,
} from './firebaseConfig';

test('parseFirebaseEnvConfig returns null when required vars are missing or placeholders', () => {
  assert.equal(parseFirebaseEnvConfig({}), null);
  assert.equal(
    parseFirebaseEnvConfig({
      VITE_FIREBASE_API_KEY: 'MY_FIREBASE_API_KEY',
      VITE_FIREBASE_AUTH_DOMAIN: 'my-app.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'my-app',
      VITE_FIREBASE_APP_ID: '1:123:web:abc',
    }),
    null
  );
});

test('parseFirebaseEnvConfig returns trimmed config when valid env vars are set', () => {
  const cfg = parseFirebaseEnvConfig({
    VITE_FIREBASE_API_KEY: ' "AIzaSyExampleKey" ',
    VITE_FIREBASE_AUTH_DOMAIN: 'taskvibe-prod.firebaseapp.com',
    VITE_FIREBASE_PROJECT_ID: 'taskvibe-prod',
    VITE_FIREBASE_APP_ID: "'1:123456:web:abcdef'",
    VITE_FIREBASE_DATABASE_ID: '(default)',
  });

  assert.deepEqual(cfg, {
    apiKey: 'AIzaSyExampleKey',
    authDomain: 'taskvibe-prod.firebaseapp.com',
    projectId: 'taskvibe-prod',
    storageBucket: 'taskvibe-prod.firebasestorage.app',
    messagingSenderId: '',
    appId: '1:123456:web:abcdef',
    databaseId: undefined,
  });

  const namedDb = parseFirebaseEnvConfig({
    VITE_FIREBASE_API_KEY: 'AIzaSyExampleKey',
    VITE_FIREBASE_AUTH_DOMAIN: 'taskvibe-prod.firebaseapp.com',
    VITE_FIREBASE_PROJECT_ID: 'taskvibe-prod',
    VITE_FIREBASE_APP_ID: '1:123456:web:abcdef',
    VITE_FIREBASE_DATABASE_ID: 'taskvibe-eu',
  });
  assert.equal(namedDb?.databaseId, 'taskvibe-eu');
});

test('formatFirebaseAuthError maps Firebase error codes to readable user messages', () => {
  assert.equal(
    formatFirebaseAuthError({ code: 'auth/invalid-credential' }),
    'Incorrect work email or password. Please try again.'
  );
  assert.equal(
    formatFirebaseAuthError({ code: 'auth/operation-not-allowed' }),
    'This sign-in method is not enabled yet in your Firebase Console (Authentication → Sign-in method).'
  );
  assert.equal(
    formatFirebaseAuthError(new Error('Network offline')),
    'Network offline'
  );
});
