'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import CycleCalendar from '@/components/CycleCalendar';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH, DEMO_LAST_PERIOD } from '@/lib/constants';

export default function CalendarPage() {
  const { user } = useUser();
  const router = useRouter();
  const { fetchLogsForRange } = useDayLog(user?.id);
  const [loggedDates, setLoggedDates] = useState<string[]>([]);

  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEFAULT_PERIOD_LENGTH;

  // Replace the dates of the visible month, keep those already loaded for other months.
  const handleMonthChange = useCallback(
    async (monthStart: string, monthEnd: string) => {
      const logs = await fetchLogsForRange(monthStart, monthEnd);
      const monthDates = logs.map((l) => l.date);
      setLoggedDates((prev) => [
        ...prev.filter((d) => d < monthStart || d > monthEnd),
        ...monthDates,
      ]);
    },
    [fetchLogsForRange],
  );

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-luna-text">Calendario</h1>
        <p className="text-sm text-luna-text-muted mt-1">Visualiza tus fases y predicciones 📅</p>
      </motion.div>

      <motion.div
        data-tour="calendar"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <CycleCalendar
          lastPeriodStart={lastPeriodStart}
          cycleLength={cycleLength}
          periodLength={periodLength}
          loggedDates={loggedDates}
          onMonthChange={handleMonthChange}
          onDayClick={(date) => {
            router.push(`/log?date=${date}`);
          }}
        />
      </motion.div>
    </div>
  );
}
