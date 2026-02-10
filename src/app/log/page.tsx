'use client';

import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import SymptomLogger from '@/components/SymptomLogger';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';
import { todayISO, getPhaseInfoForDay, getCurrentCycleDay } from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH } from '@/lib/constants';

export default function LogPage() {
  const { user } = useUser();
  const { log, loading, fetchLog, saveLog } = useDayLog(user?.id);

  const lastPeriodStart = user?.lastPeriodStart;
  const avgCycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;

  // Compute date-dependent values synchronously (client-only component)
  const today = useMemo(() => todayISO(), []);
  const cycleDay = useMemo(
    () => (lastPeriodStart ? getCurrentCycleDay(lastPeriodStart) : 14),
    [lastPeriodStart],
  );
  const phaseInfo = useMemo(
    () => getPhaseInfoForDay(cycleDay, avgCycleLength),
    [cycleDay, avgCycleLength],
  );

  useEffect(() => {
    if (today) fetchLog(today);
  }, [fetchLog, today]);

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-xl font-bold text-luna-text">Registro diario</h1>
        <p className="text-sm text-luna-text-muted mt-1">
          {phaseInfo.emoji} {phaseInfo.name} — Día {cycleDay}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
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
            onSave={(data) => saveLog({ ...data, date: today })}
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
