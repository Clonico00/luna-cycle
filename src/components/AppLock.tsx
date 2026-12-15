'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import PinPad from '@/components/PinPad';
import { useUser } from '@/context/UserContext';
import { APP_NAME } from '@/lib/brand';
import {
  LOCKOUT_MS,
  MAX_ATTEMPTS,
  clearLockConfig,
  lockStore,
  readLockConfig,
  shouldRelock,
  verifyBiometric,
  verifyPin,
} from '@/lib/app-lock';

/** Full-screen lock shown on open and after the app was in the background. */
export default function AppLock() {
  const locked = useSyncExternalStore(
    lockStore.subscribe,
    lockStore.getSnapshot,
    lockStore.getServerSnapshot,
  );
  const { signOut } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [blockedUntil, setBlockedUntil] = useState(0);
  const [now, setNow] = useState(0);
  const attempts = useRef(0);
  const hiddenAt = useRef<number | null>(null);

  // Lock again when the app comes back after being away.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt.current = Date.now();
      } else {
        if (shouldRelock(hiddenAt.current, Date.now())) lockStore.lock();
        hiddenAt.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Tick while a lockout countdown is running.
  useEffect(() => {
    if (!blockedUntil) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= blockedUntil) {
        setBlockedUntil(0);
        setError(null);
        clearInterval(id);
      }
    }, 500);
    return () => clearInterval(id);
  }, [blockedUntil]);

  const config = locked ? readLockConfig() : null;
  const credentialId = config?.credentialId;

  const tryBiometric = useCallback(async () => {
    if (!credentialId) return;
    if (await verifyBiometric(credentialId)) lockStore.unlock();
  }, [credentialId]);

  // Offer Face ID / fingerprint as soon as the lock appears.
  useEffect(() => {
    if (locked && credentialId) {
      const t = setTimeout(() => void tryBiometric(), 300);
      return () => clearTimeout(t);
    }
  }, [locked, credentialId, tryBiometric]);

  if (!locked || !config) return null;

  const blocked = blockedUntil > 0 && now < blockedUntil;
  const secondsLeft = Math.max(0, Math.ceil((blockedUntil - now) / 1000));

  const handlePin = async (pin: string) => {
    if (await verifyPin(pin, config)) {
      attempts.current = 0;
      setError(null);
      lockStore.unlock();
      return;
    }
    attempts.current += 1;
    if (attempts.current >= MAX_ATTEMPTS) {
      attempts.current = 0;
      setNow(Date.now());
      setBlockedUntil(Date.now() + LOCKOUT_MS);
      setError('Demasiados intentos. Espera un momento.');
    } else {
      setError('PIN incorrecto');
    }
  };

  const forgot = async () => {
    // Recovery: signing out removes the lock from this device.
    await signOut();
    clearLockConfig();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="App bloqueada"
      data-testid="app-lock"
      className="fixed inset-0 z-[100] flex flex-col items-center overflow-y-auto px-6 py-6 bg-luna-bg"
    >
      <div className="my-auto flex flex-col items-center">
        <div className="text-5xl mb-4" aria-hidden="true">
          🔒
        </div>
        <PinPad
          title={`${APP_NAME} está bloqueada`}
          subtitle="Introduce tu PIN"
          error={blocked ? `Demasiados intentos. Espera ${secondsLeft} s.` : error}
          disabled={blocked}
          onComplete={handlePin}
        />
        <div className="mt-8 flex flex-col items-center gap-3">
          {credentialId && (
            <button
              type="button"
              onClick={() => void tryBiometric()}
              className="text-sm text-phase-follicular underline"
            >
              Usar Face ID / huella
            </button>
          )}
          <button type="button" onClick={forgot} className="text-xs text-luna-text-dim underline">
            Olvidé mi PIN (cerrar sesión)
          </button>
        </div>
      </div>
    </div>
  );
}
