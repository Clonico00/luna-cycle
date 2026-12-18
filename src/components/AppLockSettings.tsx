'use client';

import { useEffect, useState } from 'react';
import PinPad from '@/components/PinPad';
import { APP_NAME } from '@/lib/brand';
import {
  clearLockConfig,
  createLockConfig,
  isBiometricAvailable,
  readLockConfig,
  registerBiometric,
  saveLockConfig,
  verifyPin,
  type LockConfig,
} from '@/lib/app-lock';

type Mode = 'idle' | 'new' | 'confirm' | 'disable';

export default function AppLockSettings() {
  const [config, setConfig] = useState<LockConfig | null>(() =>
    typeof window === 'undefined' ? null : readLockConfig(),
  );
  const [mode, setMode] = useState<Mode>('idle');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [biometric, setBiometric] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void isBiometricAvailable().then((ok) => !cancelled && setBiometric(ok));
    return () => {
      cancelled = true;
    };
  }, []);

  const reset = () => {
    setMode('idle');
    setFirstPin('');
    setError(null);
  };

  const onNewPin = (pin: string) => {
    setFirstPin(pin);
    setError(null);
    setMode('confirm');
  };

  const onConfirmPin = async (pin: string) => {
    if (pin !== firstPin) {
      setError('Los PIN no coinciden. Inténtalo de nuevo.');
      setMode('new');
      return;
    }
    const next = await createLockConfig(pin, config?.credentialId);
    saveLockConfig(next);
    setConfig(next);
    setMessage('Bloqueo activado. Se pedirá el PIN al abrir la app.');
    reset();
  };

  const onDisable = async (pin: string) => {
    if (config && (await verifyPin(pin, config))) {
      clearLockConfig();
      setConfig(null);
      setMessage('Bloqueo desactivado.');
      reset();
    } else {
      setError('PIN incorrecto');
    }
  };

  const enableBiometric = async () => {
    if (!config) return;
    setMessage(null);
    const id = await registerBiometric(APP_NAME);
    if (!id) {
      setMessage('No se pudo activar Face ID / huella en este dispositivo.');
      return;
    }
    const next = { ...config, credentialId: id };
    saveLockConfig(next);
    setConfig(next);
    setMessage('Face ID / huella activado.');
  };

  const disableBiometric = () => {
    if (!config) return;
    const next = { salt: config.salt, hash: config.hash };
    saveLockConfig(next);
    setConfig(next);
    setMessage('Face ID / huella desactivado.');
  };

  return (
    <div data-tour="lock" className="glass rounded-xl p-5 mb-6">
      <h3 className="text-sm font-semibold text-luna-text">Bloqueo de la app</h3>
      <p className="text-xs text-luna-text-dim mt-1">
        Protege tus datos con un PIN de 4 dígitos
        {biometric ? ' y, si quieres, Face ID o huella' : ''}. Solo se guarda en este dispositivo.
      </p>

      {mode === 'idle' && (
        <div className="mt-4 space-y-2">
          {!config ? (
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                setMode('new');
              }}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-luna-primary text-luna-on-primary"
            >
              Activar bloqueo
            </button>
          ) : (
            <>
              {biometric &&
                (config.credentialId ? (
                  <button
                    type="button"
                    onClick={disableBiometric}
                    className="w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border"
                  >
                    Desactivar Face ID / huella
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={enableBiometric}
                    className="w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border"
                  >
                    Usar Face ID / huella
                  </button>
                ))}
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setMode('new');
                }}
                className="w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border"
              >
                Cambiar PIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setMode('disable');
                }}
                className="w-full py-2.5 rounded-xl text-sm text-phase-menstrual-light border border-phase-menstrual/30"
              >
                Desactivar bloqueo
              </button>
            </>
          )}
        </div>
      )}

      {mode !== 'idle' && (
        <div className="mt-5">
          {mode === 'new' && (
            <PinPad title="Elige tu PIN" subtitle="4 dígitos" error={error} onComplete={onNewPin} />
          )}
          {mode === 'confirm' && (
            <PinPad
              title="Repite el PIN"
              subtitle="Para confirmarlo"
              error={error}
              onComplete={onConfirmPin}
            />
          )}
          {mode === 'disable' && (
            <PinPad
              title="Introduce tu PIN"
              subtitle="Para desactivar el bloqueo"
              error={error}
              onComplete={onDisable}
            />
          )}
          <button
            type="button"
            onClick={reset}
            className="block mx-auto mt-4 text-xs text-luna-text-dim underline"
          >
            Cancelar
          </button>
        </div>
      )}

      {message && (
        <p role="status" className="text-xs text-luna-text-muted mt-3">
          {message}
        </p>
      )}
    </div>
  );
}
