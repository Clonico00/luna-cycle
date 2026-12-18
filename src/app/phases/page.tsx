'use client';

import { useEffect, useState } from 'react';
import Moon from '@/components/Moon';
import { useUser } from '@/context/UserContext';
import { getCurrentCycleDay, getPhaseInfoForDay } from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH, DEMO_LAST_PERIOD } from '@/lib/constants';
import { PHASE_ORDER, PHASES } from '@/lib/constants';

export default function PhasesPage() {
  const { user } = useUser();
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;

  // Client-only: "today" is computed after mount to avoid a hydration mismatch.
  const [todayDay, setTodayDay] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => {
    setTodayDay(Math.min(getCurrentCycleDay(lastPeriodStart), cycleLength));
  }, [lastPeriodStart, cycleLength]);

  if (todayDay === null) return null;

  const day = picked ?? todayDay;
  const phase = getPhaseInfoForDay(day, cycleLength);

  return (
    <div className="max-w-lg mx-auto px-6 pt-4 flex flex-col items-center min-h-[calc(100dvh-10rem-env(safe-area-inset-bottom))]">
      <div className="flex-1 flex flex-col items-center justify-center gap-7 w-full py-6">
        <div data-tour="moon" className="max-[340px]:scale-[0.8]">
          <Moon day={day} cycleLength={cycleLength} />
        </div>
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.14em] text-luna-text-muted">
            Día {day}
            {day === todayDay ? ' · hoy' : ''}
          </p>
          <h1 className="font-serif font-light text-[44px] leading-tight mt-1.5">{phase.label}</h1>
          <p className="mt-3 mx-auto max-w-[17rem] text-[15px] leading-relaxed text-luna-text-muted">
            {phase.summary}
          </p>
        </div>
      </div>

      <div className="w-full pb-6">
        <label htmlFor="cycle-day" className="sr-only">
          Día del ciclo
        </label>
        <input
          id="cycle-day"
          type="range"
          min={1}
          max={cycleLength}
          value={day}
          onChange={(e) => setPicked(Number(e.target.value))}
          className="w-full accent-[var(--luna-primary)]"
        />
        <div className="flex justify-between mt-3 text-xs text-luna-text-muted" aria-hidden="true">
          {PHASE_ORDER.map((p) => (
            <span key={p}>{PHASES[p].label}</span>
          ))}
        </div>
        {picked !== null && picked !== todayDay && (
          <button
            type="button"
            onClick={() => setPicked(null)}
            className="mt-3 min-h-11 w-full text-sm text-luna-text-muted"
          >
            Volver a hoy
          </button>
        )}
      </div>
    </div>
  );
}
