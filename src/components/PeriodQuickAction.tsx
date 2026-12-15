/**
 * @module PeriodQuickAction
 *
 * One-tap card on the home screen to register that the period started.
 * Defaults to today; "otro día" lets the user pick a past date.
 */

'use client';

import { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { todayISO, formatDateEs } from '@/lib/cycle-engine';

export default function PeriodQuickAction() {
  const { user, startPeriod } = useUser();
  const [pickingDate, setPickingDate] = useState(false);
  const [date, setDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!user) return null;

  const today = todayISO();
  const alreadyToday = user.lastPeriodStart === today;

  const register = async (isoDate: string) => {
    setSaving(true);
    setFeedback(null);
    const ok = await startPeriod(isoDate);
    setSaving(false);
    setFeedback(
      ok
        ? { ok: true, text: `Periodo registrado: ${formatDateEs(isoDate)} 🌑` }
        : { ok: false, text: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.' },
    );
    if (ok) setPickingDate(false);
  };

  return (
    <div data-tour="period" className="w-full glass rounded-3xl p-5 mb-6" aria-live="polite">
      <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-3">
        Mi periodo
      </h3>

      <button
        type="button"
        disabled={saving || alreadyToday}
        onClick={() => register(today)}
        className="w-full py-3 rounded-2xl bg-phase-menstrual text-white text-sm font-semibold disabled:opacity-60 transition-opacity"
      >
        {alreadyToday ? 'Periodo registrado hoy ✓' : '🌑 Mi periodo empezó hoy'}
      </button>

      {!pickingDate ? (
        <button
          type="button"
          onClick={() => setPickingDate(true)}
          className="mt-3 w-full text-xs text-luna-text-muted underline underline-offset-2"
        >
          Empezó otro día
        </button>
      ) : (
        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="period-date" className="sr-only">
            Fecha de inicio del periodo
          </label>
          <input
            id="period-date"
            type="date"
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 rounded-xl bg-luna-fill border border-luna-line px-3 py-2 text-sm text-luna-text"
          />
          <button
            type="button"
            disabled={saving || !date || date > today}
            onClick={() => register(date)}
            className="px-4 py-2 rounded-xl bg-phase-luteal text-white text-sm font-semibold disabled:opacity-50"
          >
            Guardar
          </button>
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`mt-3 text-xs ${feedback.ok ? 'text-luna-text-muted' : 'text-red-400'}`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
