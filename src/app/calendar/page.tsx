'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import CycleCalendar from '@/components/CycleCalendar';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';
import { calculatePrediction, formatDateEs } from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH, DEMO_LAST_PERIOD } from '@/lib/constants';

export default function CalendarPage() {
  const { user } = useUser();
  const router = useRouter();
  const { fetchLogsForRange } = useDayLog(user?.id);
  const [loggedDates, setLoggedDates] = useState<string[]>([]);

  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEFAULT_PERIOD_LENGTH;

  const nextPeriodStart = calculatePrediction(
    lastPeriodStart,
    cycleLength,
    periodLength,
  ).nextPeriodStart;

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
    <div className="max-w-lg mx-auto px-6 pt-4">
      <div data-tour="calendar">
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
      </div>

      <div className="mt-6">
        <div className="flex justify-between items-center h-12 border-t border-luna-line text-[15px]">
          <span className="text-luna-text-muted">Último periodo</span>
          <span>{formatDateEs(lastPeriodStart, 'd MMM')}</span>
        </div>
        <div className="flex justify-between items-center h-12 border-t border-luna-line text-[15px]">
          <span className="text-luna-text-muted">Próximo</span>
          <span>{formatDateEs(nextPeriodStart, 'd MMM')}</span>
        </div>
      </div>
    </div>
  );
}
