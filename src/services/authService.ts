/**
 * Modular authentication service for FOUND.
 *
 * Currently uses a temporary browser-local adapter for frontend prototyping.
 * Plaintext passwords are NEVER stored — passwords are salted and hashed with
 * PBKDF2-SHA-256 via the Web Crypto API before saving credential metadata.
 *
 * No admin password is hardcoded in source code. On first run, an administrator
 * claims the single admin account via `setupAdminAccount`, which locks permanently
 * once an admin credential hash exists.
 *
 * To migrate to Supabase Auth later, replace the implementation inside
 * `authService` with `supabase.auth.signUp`, `supabase.auth.signInWithPassword`,
 * `supabase.auth.signOut`, and `supabase.auth.resetPasswordForEmail` plus
 * server-verified role claims.
 */

import type { StudentUser, UserRole } from '../types';

export interface SignUpInput {
  fullName: string;
  email: string;
  collegeName: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export type AuthResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

interface StoredAccount {
  id: string;
  fullName: string;
  email: string;
  collegeName: string;
  role?: UserRole;
  createdAt: string;
  saltHex: string;
  passwordHashHex: string;
  iterations: number;
}

const ACCOUNTS_KEY = 'found_auth_accounts_v1';
const SESSION_KEY = 'found_auth_session_v1';
const PBKDF2_ITERATIONS = 100_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const length = Math.floor(hex.length / 2);
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPassword(
  password: string,
  salt: Uint8Array,
  iterations = PBKDF2_ITERATIONS
): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Secure hashing is not supported in this browser.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]): void {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toPublicUser(account: StoredAccount): StudentUser {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    collegeName: account.collegeName,
    role: account.role === 'admin' ? 'admin' : 'student',
    createdAt: account.createdAt,
  };
}

function saveSession(user: StudentUser): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors; React state retains the active session in memory.
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const authService = {
  getSession(): StudentUser | null {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StudentUser>;
      if (!parsed.id || !parsed.email || !parsed.fullName) return null;

      // Cross-check role against stored account record so session tampering cannot elevate privileges.
      const account = loadAccounts().find((acc) => acc.id === parsed.id);
      const verifiedRole: UserRole = account?.role === 'admin' ? 'admin' : 'student';

      return {
        id: parsed.id,
        fullName: parsed.fullName,
        email: parsed.email,
        collegeName: parsed.collegeName ?? '',
        role: verifiedRole,
        createdAt: parsed.createdAt ?? '',
      };
    } catch {
      return null;
    }
  },

  isAdmin(user: StudentUser | null): boolean {
    if (!user || user.role !== 'admin') return false;
    const account = loadAccounts().find((acc) => acc.id === user.id);
    return account?.role === 'admin';
  },

  hasAdminAccount(): boolean {
    return loadAccounts().some((acc) => acc.role === 'admin');
  },

  async setupAdminAccount(input: SignUpInput): Promise<AuthResult<StudentUser>> {
    if (this.hasAdminAccount()) {
      return {
        ok: false,
        error: 'An admin account has already been set up. Please sign in instead.',
      };
    }

    const fullName = input.fullName.trim();
    const email = normalizeEmail(input.email);
    const collegeName = input.collegeName.trim() || 'Campus Lost & Found';
    const password = input.password;

    if (!fullName) {
      return { ok: false, error: 'Please enter the administrator name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Admin password must be at least 8 characters.' };
    }

    const accounts = loadAccounts();
    if (accounts.some((acc) => acc.email === email)) {
      return {
        ok: false,
        error: 'That email is already registered as a student account. Use a dedicated admin email.',
      };
    }

    try {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const passwordHashHex = await hashPassword(password, salt, PBKDF2_ITERATIONS);
      const idBytes = window.crypto.getRandomValues(new Uint8Array(8));

      const account: StoredAccount = {
        id: `adm_${bytesToHex(idBytes)}`,
        fullName,
        email,
        collegeName,
        role: 'admin',
        createdAt: new Date().toISOString(),
        saltHex: bytesToHex(salt),
        passwordHashHex,
        iterations: PBKDF2_ITERATIONS,
      };

      saveAccounts([...accounts, account]);
      const publicUser = toPublicUser(account);
      saveSession(publicUser);
      return { ok: true, data: publicUser };
    } catch {
      return {
        ok: false,
        error: 'Unable to set up the admin account right now. Please try again.',
      };
    }
  },

  async signUp(input: SignUpInput): Promise<AuthResult<StudentUser>> {
    const fullName = input.fullName.trim();
    const email = normalizeEmail(input.email);
    const collegeName = input.collegeName.trim();
    const password = input.password;

    if (!fullName) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid college email address.' };
    }
    if (!collegeName) {
      return { ok: false, error: 'Please enter your college name.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    const accounts = loadAccounts();
    if (accounts.some((acc) => acc.email === email)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Try signing in instead.',
      };
    }

    try {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const passwordHashHex = await hashPassword(password, salt, PBKDF2_ITERATIONS);
      const idBytes = window.crypto.getRandomValues(new Uint8Array(8));

      const account: StoredAccount = {
        id: `stu_${bytesToHex(idBytes)}`,
        fullName,
        email,
        collegeName,
        // Student sign-ups can never self-assign admin privileges.
        role: 'student',
        createdAt: new Date().toISOString(),
        saltHex: bytesToHex(salt),
        passwordHashHex,
        iterations: PBKDF2_ITERATIONS,
      };

      saveAccounts([...accounts, account]);
      const publicUser = toPublicUser(account);
      saveSession(publicUser);
      return { ok: true, data: publicUser };
    } catch {
      return {
        ok: false,
        error: 'Unable to create your account right now. Please try again.',
      };
    }
  },

  async signIn(input: SignInInput): Promise<AuthResult<StudentUser>> {
    const email = normalizeEmail(input.email);
    const password = input.password;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid college email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const accounts = loadAccounts();
    const account = accounts.find((acc) => acc.email === email);
    if (!account) {
      return { ok: false, error: 'Incorrect email or password.' };
    }

    try {
      const salt = hexToBytes(account.saltHex);
      const computedHash = await hashPassword(
        password,
        salt,
        account.iterations || PBKDF2_ITERATIONS
      );

      if (!constantTimeEqual(computedHash, account.passwordHashHex)) {
        return { ok: false, error: 'Incorrect email or password.' };
      }

      const publicUser = toPublicUser(account);
      saveSession(publicUser);
      return { ok: true, data: publicUser };
    } catch {
      return {
        ok: false,
        error: 'Unable to sign in right now. Please try again.',
      };
    }
  },

  async signOut(): Promise<void> {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors.
    }
  },

  async requestPasswordReset(email: string): Promise<AuthResult<string>> {
    const normalized = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return { ok: false, error: 'Please enter a valid college email address.' };
    }
    return {
      ok: true,
      data: 'Password reset emails are not active in this local preview yet. Create a new account or sign in with your current password.',
    };
  },
};
