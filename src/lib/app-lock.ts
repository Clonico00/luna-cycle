/**
 * @module app-lock
 *
 * Device-local app lock: a 4-digit PIN (stored only as a salted PBKDF2 hash in
 * localStorage) plus optional Face ID / fingerprint through WebAuthn.
 *
 * This is a privacy gate against someone picking up an unlocked phone. It does
 * not replace account security and never leaves the device.
 */

export const LOCK_STORAGE_KEY = 'lunara-lock-v1';
export const PIN_LENGTH = 4;
/** Lock again after the app has been in the background this long. */
export const RELOCK_AFTER_MS = 30_000;
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MS = 30_000;

export interface LockConfig {
  salt: string;
  hash: string;
  /** base64 id of the WebAuthn credential, when biometric unlock is enabled. */
  credentialId?: string;
}

// ---------- encoding helpers ----------
function toB64(bytes: Uint8Array): string {
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
}

function fromB64(b64: string): Uint8Array<ArrayBuffer> {
  const raw = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(n));
  crypto.getRandomValues(out);
  return out;
}

// ---------- PIN hashing ----------
export async function hashPin(pin: string, saltB64: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(saltB64), iterations: 150_000 },
    key,
    256,
  );
  return toB64(new Uint8Array(bits));
}

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

export async function createLockConfig(pin: string, credentialId?: string): Promise<LockConfig> {
  const salt = toB64(randomBytes(16));
  return { salt, hash: await hashPin(pin, salt), credentialId };
}

export async function verifyPin(pin: string, config: LockConfig): Promise<boolean> {
  return (await hashPin(pin, config.salt)) === config.hash;
}

/** True when the app was hidden long enough to require unlocking again. */
export function shouldRelock(hiddenAt: number | null, now: number): boolean {
  return hiddenAt !== null && now - hiddenAt >= RELOCK_AFTER_MS;
}

// ---------- persistence ----------
export function readLockConfig(): LockConfig | null {
  try {
    const raw = window.localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LockConfig>;
    return typeof parsed.salt === 'string' && typeof parsed.hash === 'string'
      ? (parsed as LockConfig)
      : null;
  } catch {
    return null;
  }
}

export function saveLockConfig(config: LockConfig): void {
  window.localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(config));
  lockStore.emit();
}

export function clearLockConfig(): void {
  try {
    window.localStorage.removeItem(LOCK_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  lockStore.unlock();
}

// ---------- tiny store so the lock state survives route changes ----------
const listeners = new Set<() => void>();
let locked = false;
let initialised = false;

export const lockStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): boolean {
    if (!initialised && typeof window !== 'undefined') {
      initialised = true;
      locked = readLockConfig() !== null;
    }
    return locked;
  },
  getServerSnapshot: () => false,
  emit() {
    listeners.forEach((l) => l());
  },
  lock() {
    locked = readLockConfig() !== null;
    this.emit();
  },
  unlock() {
    locked = false;
    this.emit();
  },
  /** Test helper: forget cached state. */
  reset() {
    initialised = false;
    locked = false;
    listeners.clear();
  },
};

// ---------- biometrics (WebAuthn platform authenticator) ----------
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    return (
      typeof window !== 'undefined' &&
      !!window.PublicKeyCredential &&
      (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
    );
  } catch {
    return false;
  }
}

/** Ask the device to create a Face ID / fingerprint credential. Returns its id. */
export async function registerBiometric(appName: string): Promise<string | null> {
  try {
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(32),
        rp: { name: appName },
        user: { id: randomBytes(16), name: 'lunara', displayName: appName },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60_000,
      },
    })) as PublicKeyCredential | null;
    return cred ? toB64(new Uint8Array(cred.rawId)) : null;
  } catch {
    return null;
  }
}

/** Prompt Face ID / fingerprint. Resolves true when the user verified. */
export async function verifyBiometric(credentialId: string): Promise<boolean> {
  try {
    const res = await navigator.credentials.get({
      publicKey: {
        challenge: randomBytes(32),
        allowCredentials: [{ id: fromB64(credentialId), type: 'public-key' }],
        userVerification: 'required',
        timeout: 60_000,
      },
    });
    return !!res;
  } catch {
    return false;
  }
}
