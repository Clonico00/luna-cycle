'use client';

import { useSyncExternalStore } from 'react';
import {
  DEFAULT_THEME,
  readThemePreference,
  saveThemePreference,
  subscribeThemePreference,
  type ThemePreference,
} from '@/lib/theme';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Carbón' },
];

export default function ThemeSettings() {
  const pref = useSyncExternalStore<ThemePreference>(
    subscribeThemePreference,
    readThemePreference,
    () => DEFAULT_THEME,
  );

  const choose = (value: ThemePreference) => saveThemePreference(value);

  return (
    <div className="glass rounded-xl p-5 mb-6">
      <h3 className="text-sm font-semibold text-luna-text">Apariencia</h3>
      <p className="text-xs text-luna-text-dim mt-1">
        Automático sigue el ajuste de tu dispositivo.
      </p>
      <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-2 mt-4">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={pref === o.value}
            onClick={() => choose(o.value)}
            className={`py-2.5 rounded-xl text-xs font-medium border transition-colors ${
              pref === o.value
                ? 'bg-luna-primary text-luna-on-primary border-phase-luteal'
                : 'text-luna-text-muted border-luna-border hover:bg-luna-fill'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
