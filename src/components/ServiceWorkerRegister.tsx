/**
 * @module ServiceWorkerRegister
 *
 * Registers `/sw.js` (production only) and shows a small banner while
 * the device is offline.
 */

'use client';

import { useEffect, useSyncExternalStore } from 'react';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export default function ServiceWorkerRegister() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.error('Service worker registration failed:', err);
    });
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-50 bg-luna-primary text-luna-on-primary text-xs text-center py-1.5 pt-[max(0.375rem,env(safe-area-inset-top))]"
    >
      Sin conexión — los cambios no se guardarán hasta que vuelvas a estar en línea
    </div>
  );
}
