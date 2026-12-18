/**
 * @module PeriodQuickAction
 *
 * One-tap button on the home screen to register that the period started.
 * Defaults to today; "Empezó otro día" lets the user pick a past date.
 * `trailing` is an optional link shown on the right of the small-links row.
 */

'use client';

import { useState, type ReactNode } from 'react';
import { useUser } from '@/context/UserContext';
import { todayISO, formatDateEs } from '@/lib/cycle-engine';

const LINK = 'min-h-11 inline-flex items-center text-sm text-luna-text-muted';

export default function PeriodQuickAction({ trailing }: { trailing?: ReactNode }) {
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
        ? { ok: true, text: `Periodo registrado: ${formatDateEs(isoDate)}` }
        : { ok: false, text: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.' },
    );
    if (ok) setPickingDate(false);
  };

  return (
    <div data-tour="period" className="w-full" aria-live="polite">
      <button
        type="button"
        disabled={saving || alreadyToday}
        onClick={() => register(today)}
        className="w-full h-[54px] rounded-lg bg-luna-primary text-luna-on-primary text-[15px] font-medium disabled:opacity-60 transition-opacity"
      >
        {alreadyToday ? 'Periodo registrado hoy' : 'Ha empezado hoy'}
      </button>

      {!pickingDate ? (
        <div className="mt-2 flex items-center justify-between gap-4">
          <button type="button" onClick={() => setPickingDate(true)} className={LINK}>
            Empezó otro día
          </button>
          {trailing}
        </div>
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
            className="flex-1 min-w-0 h-11 rounded-lg bg-luna-fill border border-luna-line px-3 text-sm text-luna-text"
          />
          <button
            type="button"
            disabled={saving || !date || date > today}
            onClick={() => register(date)}
            className="h-11 px-4 rounded-lg bg-luna-primary text-luna-on-primary text-sm font-medium disabled:opacity-50"
          >
            Guardar
          </button>
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`mt-3 text-xs ${feedback.ok ? 'text-luna-text-muted' : 'text-phase-menstrual'}`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
