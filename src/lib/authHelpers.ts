export type AuthMode = 'signin' | 'signup' | 'forgot';

export interface AuthValidationInput {
  mode: AuthMode;
  email: string;
  password: string;
  workspaceName?: string;
}

export interface AuthValidationResult {
  valid: boolean;
  error: string;
  normalizedEmail: string;
}

export interface LocalAccountRecord {
  email: string;
  passwordHash: string;
  name: string;
  workspaceName: string;
  createdAt: string;
}

export const LOCAL_ACCOUNTS_STORAGE_KEY = 'taskvibe-local-accounts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function deriveDisplayNameFromEmail(email: string): string {
  const localPart = normalizeEmail(email).split('@')[0] || 'taskvibe';
  return (
    localPart
      .replace(/[._-]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase()) || 'TaskVibe User'
  );
}

export function validateAuthFields(
  input: AuthValidationInput
): AuthValidationResult {
  const normalizedEmail = normalizeEmail(input.email);

  if (!isValidEmailAddress(normalizedEmail)) {
    return {
      valid: false,
      error: 'Please enter a valid work email address (e.g. name@company.com).',
      normalizedEmail,
    };
  }

  if (input.mode === 'forgot') {
    return { valid: true, error: '', normalizedEmail };
  }

  if (!input.password) {
    return {
      valid: false,
      error: 'Please enter your password.',
      normalizedEmail,
    };
  }

  if (input.password.length < 6) {
    return {
      valid: false,
      error: 'Password must be at least 6 characters long.',
      normalizedEmail,
    };
  }

  if (input.mode === 'signup') {
    const trimmedWorkspace = (input.workspaceName || '').trim();
    if (trimmedWorkspace.length < 2) {
      return {
        valid: false,
        error: 'Please enter a workspace name (at least 2 characters).',
        normalizedEmail,
      };
    }
  }

  return { valid: true, error: '', normalizedEmail };
}

/**
 * Deterministic lightweight hash for browser-local fallback accounts
 * when Firebase Auth credentials are not configured.
 */
export function hashLocalPassword(email: string, password: string): string {
  const payload = `${normalizeEmail(email)}::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `tv1_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function parseLocalAccounts(raw: string | null): LocalAccountRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalAccountRecord =>
        Boolean(item) &&
        typeof item.email === 'string' &&
        typeof item.passwordHash === 'string' &&
        typeof item.name === 'string' &&
        typeof item.workspaceName === 'string'
    );
  } catch {
    return [];
  }
}

export function registerAccountInList(
  accounts: LocalAccountRecord[],
  params: {
    email: string;
    password: string;
    workspaceName: string;
    name?: string;
  }
): {
  ok: boolean;
  error?: string;
  account?: LocalAccountRecord;
  nextAccounts: LocalAccountRecord[];
} {
  const normalizedEmail = normalizeEmail(params.email);
  const existing = accounts.find(
    (acc) => normalizeEmail(acc.email) === normalizedEmail
  );
  if (existing) {
    return {
      ok: false,
      error:
        'An account with this email already exists. Please sign in with your password instead.',
      nextAccounts: accounts,
    };
  }

  const account: LocalAccountRecord = {
    email: normalizedEmail,
    passwordHash: hashLocalPassword(normalizedEmail, params.password),
    name: params.name?.trim() || deriveDisplayNameFromEmail(normalizedEmail),
    workspaceName: params.workspaceName.trim(),
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    account,
    nextAccounts: [...accounts, account],
  };
}

export function verifyAccountInList(
  accounts: LocalAccountRecord[],
  email: string,
  password: string
): {
  ok: boolean;
  error?: string;
  account?: LocalAccountRecord;
} {
  const normalizedEmail = normalizeEmail(email);
  const match = accounts.find(
    (acc) => normalizeEmail(acc.email) === normalizedEmail
  );
  if (!match) {
    return {
      ok: false,
      error:
        'No account found for this email. Create a workspace first or configure Firebase Auth.',
    };
  }

  const expectedHash = hashLocalPassword(normalizedEmail, password);
  if (match.passwordHash !== expectedHash) {
    return {
      ok: false,
      error: 'Incorrect password. Please check your password and try again.',
    };
  }

  return { ok: true, account: match };
}

export function loadLocalAccounts(): LocalAccountRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseLocalAccounts(
      window.localStorage.getItem(LOCAL_ACCOUNTS_STORAGE_KEY)
    );
  } catch {
    return [];
  }
}

export function saveLocalAccounts(accounts: LocalAccountRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_ACCOUNTS_STORAGE_KEY,
      JSON.stringify(accounts)
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function registerLocalAccount(params: {
  email: string;
  password: string;
  workspaceName: string;
  name?: string;
}) {
  const current = loadLocalAccounts();
  const result = registerAccountInList(current, params);
  if (result.ok) {
    saveLocalAccounts(result.nextAccounts);
  }
  return result;
}

export function verifyLocalAccount(email: string, password: string) {
  const current = loadLocalAccounts();
  return verifyAccountInList(current, email, password);
}

export function findLocalAccountByEmail(email: string): LocalAccountRecord | null {
  const normalizedEmail = normalizeEmail(email);
  return (
    loadLocalAccounts().find(
      (acc) => normalizeEmail(acc.email) === normalizedEmail
    ) || null
  );
}

export function removeAccountFromList(
  accounts: LocalAccountRecord[],
  email: string
): LocalAccountRecord[] {
  const normalizedEmail = normalizeEmail(email);
  return accounts.filter(
    (acc) => normalizeEmail(acc.email) !== normalizedEmail
  );
}

export function deleteLocalAccount(email: string): void {
  const current = loadLocalAccounts();
  saveLocalAccounts(removeAccountFromList(current, email));
}
