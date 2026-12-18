'use client';

import { useEffect, useState } from 'react';
import { urlBase64ToUint8Array } from '@/lib/push-client';

type Status = 'loading' | 'unsupported' | 'unconfigured' | 'denied' | 'off' | 'on';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

async function currentSubscription() {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export default function PushToggle() {
  const [status, setStatus] = useState<Status>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let next: Status;
      if (
        !('serviceWorker' in navigator) ||
        !('PushManager' in window) ||
        !('Notification' in window)
      ) {
        next = 'unsupported';
      } else if (!VAPID_PUBLIC_KEY) {
        next = 'unconfigured';
      } else if (Notification.permission === 'denied') {
        next = 'denied';
      } else {
        next = (await currentSubscription()) ? 'on' : 'off';
      }
      if (!cancelled) setStatus(next);
    })().catch(() => !cancelled && setStatus('unsupported'));
    return () => {
      cancelled = true;
    };
  }, []);

  const enable = async () => {
    setBusy(true);
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'off');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        }));
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      });
      if (!res.ok) throw new Error('save_failed');
      setStatus('on');
    } catch {
      setError('No se pudieron activar los avisos. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setError(null);
    try {
      const sub = await currentSubscription();
      if (sub) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setStatus('off');
    } catch {
      setError('No se pudieron desactivar los avisos.');
    } finally {
      setBusy(false);
    }
  };

  const hint: Partial<Record<Status, string>> = {
    unsupported:
      'En iPhone, añade Luna a la pantalla de inicio (Compartir → Añadir a pantalla de inicio) y ábrela desde ahí para activar los avisos.',
    unconfigured: 'Los avisos aún no están configurados.',
    denied: 'Has bloqueado las notificaciones. Actívalas en los ajustes del dispositivo.',
  };

  return (
    <div data-tour="push" className="glass rounded-xl p-5 mb-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-luna-text">Avisos</h3>
          <p className="text-xs text-luna-text-dim mt-1">
            Te avisamos antes de tu periodo y al empezar tu ventana fértil.
          </p>
        </div>
        {(status === 'off' || status === 'on') && (
          <button
            type="button"
            onClick={status === 'on' ? disable : enable}
            disabled={busy}
            aria-pressed={status === 'on'}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-50 ${
              status === 'on'
                ? 'bg-phase-luteal/30 text-luna-text border border-phase-luteal/40'
                : 'bg-luna-primary text-luna-on-primary'
            }`}
          >
            {status === 'on' ? 'Desactivar' : 'Activar'}
          </button>
        )}
      </div>
      {hint[status] && <p className="text-xs text-luna-text-muted mt-3">{hint[status]}</p>}
      {error && (
        <p role="alert" className="text-xs text-phase-menstrual-light mt-3">
          {error}
        </p>
      )}
    </div>
  );
}
