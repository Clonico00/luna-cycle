'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/context/UserContext';
import { APP_NAME } from '@/lib/brand';
import { generateShareToken } from '@/lib/share';

type Status = 'loading' | 'off' | 'on' | 'unavailable';

export default function ShareSettings() {
  const { user } = useUser();
  const [supabase] = useState(() => createClient());
  const [status, setStatus] = useState<Status>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void supabase
      .from('share_links')
      .select('token')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setStatus('unavailable');
        } else if (data?.token) {
          setToken(data.token);
          setStatus('on');
        } else {
          setStatus('off');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, userId]);

  const link = token ? `${window.location.origin}/p/${token}` : '';

  const create = async () => {
    if (!userId) return;
    setBusy(true);
    setMessage(null);
    const next = generateShareToken();
    // One link per person: replace any existing one.
    await supabase.from('share_links').delete().eq('user_id', userId);
    const { error } = await supabase.from('share_links').insert({ user_id: userId, token: next });
    setBusy(false);
    if (error) {
      setMessage('No se pudo crear el enlace. Inténtalo de nuevo.');
      return;
    }
    setToken(next);
    setStatus('on');
  };

  const revoke = async () => {
    if (!userId) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from('share_links').delete().eq('user_id', userId);
    setBusy(false);
    if (error) {
      setMessage('No se pudo desactivar el enlace. Inténtalo de nuevo.');
      return;
    }
    setToken(null);
    setStatus('off');
    setMessage('Enlace desactivado: ya no funciona para nadie.');
  };

  const share = async () => {
    setMessage(null);
    try {
      if (navigator.share) {
        await navigator.share({
          title: APP_NAME,
          text: 'Te comparto en qué fase de mi ciclo estoy y cómo puedes acompañarme.',
          url: link,
        });
        return;
      }
      await navigator.clipboard.writeText(link);
      setMessage('Enlace copiado.');
    } catch {
      /* user cancelled the share sheet */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Enlace copiado.');
    } catch {
      setMessage('No se pudo copiar. Mantén pulsado el enlace para copiarlo.');
    }
  };

  if (status === 'unavailable') return null;

  const btn = 'w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border';

  return (
    <div data-tour="share" className="glass rounded-xl p-5 mb-6">
      <h3 className="text-sm font-semibold text-luna-text">Compartir con tu pareja</h3>
      <p className="text-xs text-luna-text-dim mt-1">
        Un enlace de solo lectura que muestra únicamente tu nombre, la fase del ciclo y consejos
        para acompañarte. Nunca síntomas, notas ni registros. Puedes desactivarlo cuando quieras.
      </p>

      {status === 'loading' && <p className="text-xs text-luna-text-dim mt-4">Cargando…</p>}

      {status === 'off' && (
        <button
          type="button"
          onClick={create}
          disabled={busy}
          className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium bg-luna-primary text-luna-on-primary disabled:opacity-50"
        >
          Crear enlace
        </button>
      )}

      {status === 'on' && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-luna-text-muted break-all rounded-xl bg-luna-fill px-3 py-2 select-all">
            {link}
          </p>
          <button
            type="button"
            onClick={share}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-luna-primary text-luna-on-primary"
          >
            Enviar enlace
          </button>
          <button type="button" onClick={copy} className={btn}>
            Copiar enlace
          </button>
          <button type="button" onClick={create} disabled={busy} className={btn}>
            Generar enlace nuevo (anula el anterior)
          </button>
          <button
            type="button"
            onClick={revoke}
            disabled={busy}
            className="w-full py-2.5 rounded-xl text-sm text-phase-menstrual-light border border-phase-menstrual/30"
          >
            Desactivar enlace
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
