'use client';

import { useState } from 'react';
import { APP_NAME } from '@/lib/brand';

const DISMISS_KEY = 'lunara-install-hint-v1';

/** True on iPhone/iPad Safari when the app is not yet installed to the home screen. */
export function shouldShowInstallHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const ua = window.navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/.test(ua);
    const standalone =
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    return isIOS && !standalone && window.localStorage.getItem(DISMISS_KEY) === null;
  } catch {
    return false;
  }
}

export default function InstallHint() {
  const [open, setOpen] = useState(shouldShowInstallHint);
  if (!open) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  return (
    <div className="glass rounded-2xl p-4 w-full mb-4 flex items-start gap-3" role="note">
      <span className="text-xl" aria-hidden="true">
        📲
      </span>
      <p className="text-xs text-luna-text-muted leading-relaxed flex-1">
        Instala {APP_NAME} en tu iPhone: pulsa <strong>Compartir</strong> y luego{' '}
        <strong>Añadir a pantalla de inicio</strong>. Así se abre como una app y podrás recibir
        avisos.
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar sugerencia"
        className="text-luna-text-dim text-sm px-1"
      >
        ✕
      </button>
    </div>
  );
}
