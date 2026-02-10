'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import CycleCalendar from '@/components/CycleCalendar';
import { useUser } from '@/context/UserContext';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH, DEMO_LAST_PERIOD } from '@/lib/constants';

export default function CalendarPage() {
  const { user } = useUser();
  const router = useRouter();

  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEFAULT_PERIOD_LENGTH;

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-xl font-bold text-luna-text">Calendario</h1>
        <p className="text-sm text-luna-text-muted mt-1">
          Visualiza tus fases y predicciones 📅
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <CycleCalendar
          lastPeriodStart={lastPeriodStart}
          cycleLength={cycleLength}
          periodLength={periodLength}
          onDayClick={(date) => {
            router.push(`/log?date=${date}`);
          }}
        />
      </motion.div>
    </div>
  );
}
