'use client';

import { Suspense, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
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
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-luna-text">
          {isToday ? 'Registro diario' : `Registro del ${formatDateEs(date, "d 'de' MMMM")}`}
        </h1>
        <p className="text-sm text-luna-text-muted mt-1">
          {phaseInfo.emoji} {phaseInfo.name} — Día {cycleDay}
        </p>
        {!isToday && (
          <div className="mt-3 flex gap-4 text-xs">
            <Link href="/calendar" className="text-luna-text-muted underline underline-offset-2">
              ← Volver al calendario
            </Link>
            <Link href="/log" className="text-luna-text-muted underline underline-offset-2">
              Ir a hoy
            </Link>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        data-tour="log-form"
        className="glass rounded-3xl p-5"
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <motion.div
              className="w-8 h-8 rounded-full border-2 border-phase-luteal border-t-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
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
      </motion.div>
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
