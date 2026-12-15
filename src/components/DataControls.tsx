'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/context/UserContext';
import { buildExport } from '@/lib/export-data';
import { clearLockConfig } from '@/lib/app-lock';
import { TOUR_START_EVENT, TOUR_STORAGE_KEY } from '@/components/GuidedTour';

const CONFIRM_WORD = 'BORRAR';

export default function DataControls() {
  const { user, signOut } = useUser();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');

  if (!user) return null;

  const replayTour = () => {
    try {
      window.localStorage.removeItem(TOUR_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    router.push('/');
    window.dispatchEvent(new Event(TOUR_START_EVENT));
  };

  const exportData = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const [profile, logs, cycles] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('day_logs').select('*').eq('user_id', user.id).order('date'),
        supabase.from('cycle_records').select('*').eq('user_id', user.id).order('start_date'),
      ]);
      if (profile.error || logs.error || cycles.error) throw new Error('fetch_failed');

      const doc = buildExport({
        email: user.email,
        profile: profile.data,
        dayLogs: logs.data ?? [],
        cycleRecords: cycles.data ?? [],
      });
      const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `lunara-mis-datos-${doc.exportedAt.slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      setMessage('Descarga lista.');
    } catch {
      setMessage('No se pudieron descargar tus datos. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      if (!res.ok) throw new Error('delete_failed');
      await signOut();
      clearLockConfig();
      router.push('/');
    } catch {
      setMessage('No se pudo borrar la cuenta. Inténtalo de nuevo.');
      setBusy(false);
    }
  };

  return (
    <div className="glass rounded-3xl p-5 mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-luna-text">Tus datos</h3>

      <button
        type="button"
        onClick={replayTour}
        className="w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border"
      >
        Repetir la visita guiada
      </button>
      <button
        type="button"
        onClick={exportData}
        disabled={busy}
        className="w-full py-2.5 rounded-xl text-sm text-luna-text-muted border border-luna-border disabled:opacity-50"
      >
        Descargar mis datos
      </button>

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full py-2.5 rounded-xl text-sm text-phase-menstrual-light border border-phase-menstrual/30"
        >
          Borrar mi cuenta
        </button>
      ) : (
        <div className="rounded-xl border border-phase-menstrual/40 p-3 space-y-2">
          <p className="text-xs text-luna-text-muted">
            Se borrarán para siempre tu cuenta y todos tus registros. No se puede deshacer. Escribe{' '}
            <strong>{CONFIRM_WORD}</strong> para confirmar.
          </p>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label={`Escribe ${CONFIRM_WORD} para confirmar`}
            className="w-full bg-luna-surface/50 border border-luna-border rounded-lg px-3 py-2 text-sm text-luna-text"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setTyped('');
              }}
              className="flex-1 py-2 rounded-lg text-xs text-luna-text-muted border border-luna-border"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={busy || typed !== CONFIRM_WORD}
              className="flex-1 py-2 rounded-lg text-xs font-semibold bg-phase-menstrual text-white disabled:opacity-40"
            >
              Borrar definitivamente
            </button>
          </div>
        </div>
      )}

      {message && (
        <p role="status" className="text-xs text-luna-text-muted">
          {message}
        </p>
      )}
    </div>
  );
}
