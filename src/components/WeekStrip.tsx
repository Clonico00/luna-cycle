/**
 * @module WeekStrip
 *
 * The current week (Monday to Sunday) as seven small days. Today is a filled
 * circle and days that already have a log carry a dot. Past days and today
 * open their log; future days are plain.
 */

'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { addDays, format, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';

const WEEKDAY_LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function WeekStrip({ today }: { today: string }) {
  const { user } = useUser();
  const { fetchLogsForRange } = useDayLog(user?.id);
  const [logged, setLogged] = useState<string[]>([]);

  const days = useMemo(() => {
    const monday = startOfWeek(new Date(`${today}T12:00:00`), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(monday, i);
      return { iso: format(d, 'yyyy-MM-dd'), num: format(d, 'd'), letter: WEEKDAY_LETTERS[i] };
    });
  }, [today]);

  const first = days[0].iso;
  const last = days[6].iso;
  useEffect(() => {
    let cancelled = false;
    fetchLogsForRange(first, last).then((logs) => {
      if (!cancelled) setLogged(logs.map((l) => l.date));
    });
    return () => {
      cancelled = true;
    };
  }, [fetchLogsForRange, first, last]);

  return (
    <ol className="flex" aria-label="Esta semana">
      {days.map((d) => {
        const isToday = d.iso === today;
        const isPast = d.iso <= today;
        const cell = (
          <>
            <span className="text-xs text-luna-text-muted">{d.letter}</span>
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm ${
                isToday ? 'bg-luna-primary text-luna-on-primary' : 'text-luna-text'
              }`}
            >
              {d.num}
            </span>
            <span
              aria-hidden="true"
              className={`w-1 h-1 rounded-full ${logged.includes(d.iso) ? 'bg-phase-ovulation' : ''}`}
            />
          </>
        );
        return (
          <li key={d.iso} className="flex-1 min-w-0">
            {isPast ? (
              <Link
                href={isToday ? '/log' : `/log?date=${d.iso}`}
                aria-current={isToday ? 'date' : undefined}
                aria-label={`${format(new Date(`${d.iso}T12:00:00`), "d 'de' MMMM", { locale: es })}${
                  logged.includes(d.iso) ? ', con registro' : ''
                }`}
                className="flex flex-col items-center gap-1.5"
              >
                {cell}
              </Link>
            ) : (
              <div className="flex flex-col items-center gap-1.5">{cell}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
