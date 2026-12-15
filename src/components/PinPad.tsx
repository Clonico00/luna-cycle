'use client';

import { useState } from 'react';
import { PIN_LENGTH } from '@/lib/app-lock';

interface PinPadProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  disabled?: boolean;
  /** Called once PIN_LENGTH digits were entered. The pad clears itself afterwards. */
  onComplete: (pin: string) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function PinPad({ title, subtitle, error, disabled, onComplete }: PinPadProps) {
  const [pin, setPin] = useState('');

  const press = (digit: string) => {
    if (disabled) return;
    const next = pin + digit;
    if (next.length < PIN_LENGTH) {
      setPin(next);
      return;
    }
    setPin('');
    onComplete(next);
  };

  const keyClass =
    'h-14 rounded-2xl text-xl font-medium text-luna-text bg-luna-surface/70 border border-luna-border active:bg-luna-surface-light disabled:opacity-40';

  return (
    <div className="w-full max-w-xs mx-auto text-center">
      <h2 className="text-lg font-bold text-luna-text">{title}</h2>
      {subtitle && <p className="text-sm text-luna-text-muted mt-1">{subtitle}</p>}

      <div
        className="flex justify-center gap-3 my-6"
        role="img"
        aria-label={`${pin.length} de ${PIN_LENGTH} dígitos`}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <span
            key={i}
            className={`w-3.5 h-3.5 rounded-full border ${
              i < pin.length ? 'bg-phase-ovulation border-phase-ovulation' : 'border-luna-text-dim'
            }`}
          />
        ))}
      </div>

      <p role="alert" className="h-5 text-xs text-phase-menstrual-light mb-3">
        {error ?? ''}
      </p>

      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => press(k)}
            className={keyClass}
          >
            {k}
          </button>
        ))}
        <span />
        <button type="button" disabled={disabled} onClick={() => press('0')} className={keyClass}>
          0
        </button>
        <button
          type="button"
          disabled={disabled || pin.length === 0}
          onClick={() => setPin(pin.slice(0, -1))}
          aria-label="Borrar"
          className={keyClass}
        >
          ⌫
        </button>
      </div>
    </div>
  );
}
