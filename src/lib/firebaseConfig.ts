export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId?: string;
}

function cleanEnvValue(val: string | undefined): string {
  if (!val) return '';
  let trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isRealValue(val: string | undefined): val is string {
  const cleaned = cleanEnvValue(val);
  if (!cleaned) return false;
  if (cleaned.startsWith('MY_') || cleaned.includes('your-project')) {
    return false;
  }
  return true;
}

export function parseFirebaseEnvConfig(
  env: Record<string, string | undefined>
): FirebaseClientConfig | null {
  const apiKey = cleanEnvValue(env.VITE_FIREBASE_API_KEY);
  const authDomain = cleanEnvValue(env.VITE_FIREBASE_AUTH_DOMAIN);
  const projectId = cleanEnvValue(env.VITE_FIREBASE_PROJECT_ID);
  const storageBucket = cleanEnvValue(env.VITE_FIREBASE_STORAGE_BUCKET);
  const messagingSenderId = cleanEnvValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID);
  const appId = cleanEnvValue(env.VITE_FIREBASE_APP_ID);
  const rawDatabaseId = cleanEnvValue(env.VITE_FIREBASE_DATABASE_ID);

  if (
    !isRealValue(apiKey) ||
    !isRealValue(authDomain) ||
    !isRealValue(projectId) ||
    !isRealValue(appId)
  ) {
    return null;
  }

  const databaseId =
    isRealValue(rawDatabaseId) && rawDatabaseId !== '(default)'
      ? rawDatabaseId
      : undefined;

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: isRealValue(storageBucket)
      ? storageBucket
      : `${projectId}.firebasestorage.app`,
    messagingSenderId: isRealValue(messagingSenderId) ? messagingSenderId : '',
    appId,
    databaseId,
  };
}

export function getFirebaseEnvConfig(): FirebaseClientConfig | null {
  const metaEnv =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      : undefined;

  return parseFirebaseEnvConfig({
    VITE_FIREBASE_API_KEY: metaEnv?.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_AUTH_DOMAIN: metaEnv?.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_FIREBASE_PROJECT_ID: metaEnv?.VITE_FIREBASE_PROJECT_ID,
    VITE_FIREBASE_STORAGE_BUCKET: metaEnv?.VITE_FIREBASE_STORAGE_BUCKET,
    VITE_FIREBASE_MESSAGING_SENDER_ID: metaEnv?.VITE_FIREBASE_MESSAGING_SENDER_ID,
    VITE_FIREBASE_APP_ID: metaEnv?.VITE_FIREBASE_APP_ID,
    VITE_FIREBASE_DATABASE_ID: metaEnv?.VITE_FIREBASE_DATABASE_ID,
  });
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const message =
    error instanceof Error ? error.message : String(error ?? '');

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect work email or password. Please try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid work email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled before completing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in your Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in your Firebase Console (Authentication → Sign-in method).';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a moment and try again.';
    default:
      return message || 'Authentication failed. Please try again.';
  }
}
