'use client';

import { useSyncExternalStore } from 'react';
import {
  readThemePreference,
  saveThemePreference,
  subscribeThemePreference,
  type ThemePreference,
} from '@/lib/theme';

const OPTIONS: { value: ThemePreference; label: string; icon: string }[] = [
  { value: 'system', label: 'Automático', icon: '🌗' },
  { value: 'light', label: 'Claro', icon: '☀️' },
  { value: 'dark', label: 'Oscuro', icon: '🌙' },
];

export default function ThemeSettings() {
  const pref = useSyncExternalStore<ThemePreference>(
    subscribeThemePreference,
    readThemePreference,
    () => 'system',
  );

  const choose = (value: ThemePreference) => saveThemePreference(value);

  return (
    <div className="glass rounded-3xl p-5 mb-6">
      <h3 className="text-sm font-semibold text-luna-text">🎨 Apariencia</h3>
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
                ? 'bg-phase-luteal text-white border-phase-luteal'
                : 'text-luna-text-muted border-luna-border hover:bg-luna-fill'
            }`}
          >
            <span aria-hidden="true">{o.icon}</span> {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
