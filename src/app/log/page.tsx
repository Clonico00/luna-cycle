'use client';

import { Suspense, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import SymptomLogger from '@/components/SymptomLogger';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';
import {
  todayISO,
  getPhaseInfoForDay,
  getCycleDayForDate,
  resolveLogDate,
  formatDateEs,
} from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH } from '@/lib/constants';

function LogContent() {
  const { user } = useUser();
  const { log, loading, fetchLog, saveLog } = useDayLog(user?.id);
  const searchParams = useSearchParams();

  const lastPeriodStart = user?.lastPeriodStart;
  const avgCycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;

  // Client-only component: computing "today" synchronously is safe.
  const today = useMemo(() => todayISO(), []);
  const date = resolveLogDate(searchParams.get('date'), today);
  const isToday = date === today;

  const cycleDay = useMemo(
    () => (lastPeriodStart ? getCycleDayForDate(date, lastPeriodStart, avgCycleLength) : 14),
    [date, lastPeriodStart, avgCycleLength],
  );
  const phaseInfo = useMemo(
    () => getPhaseInfoForDay(cycleDay, avgCycleLength),
    [cycleDay, avgCycleLength],
  );

  useEffect(() => {
    fetchLog(date);
  }, [fetchLog, date]);

  return (
    <div className="max-w-lg mx-auto px-6 pt-4">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.14em] text-luna-text-muted">
          {isToday ? 'Hoy' : formatDateEs(date, "d 'de' MMMM")} · {phaseInfo.label}, día {cycleDay}
        </p>
        {!isToday && (
          <div className="mt-2 flex gap-5 text-sm text-luna-text-muted">
            <Link href="/calendar" className="min-h-11 inline-flex items-center">
              Volver al calendario
            </Link>
            <Link href="/log" className="min-h-11 inline-flex items-center">
              Ir a hoy
            </Link>
          </div>
        )}
      </div>

      <div data-tour="log-form">
        {loading ? (
          <p className="py-12 text-center text-sm text-luna-text-muted">Cargando…</p>
        ) : (
          <SymptomLogger
            key={date}
            onSave={(data) => saveLog({ ...data, date })}
            initialData={
              log
                ? {
                    flow: log.flow,
                    moods: log.moods,
                    symptoms: log.symptoms,
                    energy: log.energy,
                    notes: log.notes,
                  }
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
}

export default function LogPage() {
  return (
    <Suspense fallback={null}>
      <LogContent />
    </Suspense>
  );
}
