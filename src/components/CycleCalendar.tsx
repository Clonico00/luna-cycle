/**
 * @module CycleCalendar
 *
 * Month-view calendar, flat and quiet:
 * - period days get a clay tint,
 * - fertile days a dashed sage ring,
 * - today is a filled circle,
 * - days with a saved log carry a small dot.
 *
 * Props accept the user’s cycle parameters.
 * An optional `onDayClick` callback enables navigation.
 */

'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isSameDay,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { isDateInPeriod, isDateFertile } from '@/lib/cycle-engine';

export interface CycleCalendarProps {
  lastPeriodStart: string;
  cycleLength: number;
  periodLength: number;
  onDayClick?: (date: string) => void;
  /** ISO dates (`yyyy-MM-dd`) that already have a saved daily log. */
  loggedDates?: string[];
  /**
   * Called on mount and whenever the visible month changes, with the first
   * and last ISO date of that month. Pass a stable (memoised) callback.
   */
  onMonthChange?: (monthStart: string, monthEnd: string) => void;
}

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const NAV_BTN =
  'w-11 h-11 rounded-full flex items-center justify-center text-luna-text-muted hover:text-luna-text';

export default function CycleCalendar({
  lastPeriodStart,
  cycleLength,
  periodLength,
  onDayClick,
  loggedDates,
  onMonthChange,
}: CycleCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [today] = useState(() => new Date());
  const logged = useMemo(() => new Set(loggedDates ?? []), [loggedDates]);

  useEffect(() => {
    onMonthChange?.(
      format(startOfMonth(currentMonth), 'yyyy-MM-dd'),
      format(endOfMonth(currentMonth), 'yyyy-MM-dd'),
    );
  }, [currentMonth, onMonthChange]);

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const allDays = eachDayOfInterval({ start, end });

    // Calculate leading empty cells (Monday = 0)
    let firstDayOfWeek = getDay(start) - 1;
    if (firstDayOfWeek < 0) firstDayOfWeek = 6;

    return { allDays, leadingBlanks: firstDayOfWeek };
  }, [currentMonth]);

  const getDayInfo = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return {
      dateStr,
      isToday: isSameDay(date, today),
      isPeriod: isDateInPeriod(dateStr, lastPeriodStart, periodLength, cycleLength),
      isFertile: isDateFertile(dateStr, lastPeriodStart, cycleLength),
    };
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif font-light text-[32px] leading-tight capitalize">
          {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </h2>
        <div className="flex">
          <button
            type="button"
            aria-label="Mes anterior"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className={NAV_BTN}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Mes siguiente"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className={NAV_BTN}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs text-luna-text-muted py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: days.leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} className="h-11" />
        ))}

        {days.allDays.map((date) => {
          const info = getDayInfo(date);
          const hasLog = logged.has(info.dateStr);

          return (
            <button
              key={info.dateStr}
              type="button"
              onClick={() => onDayClick?.(info.dateStr)}
              aria-label={`${format(date, "d 'de' MMMM", { locale: es })}${hasLog ? ', con registro' : ''}`}
              data-logged={hasLog || undefined}
              className={`relative mx-auto w-11 h-11 rounded-full flex items-center justify-center text-sm box-border ${
                info.isToday
                  ? 'bg-luna-primary text-luna-on-primary font-medium'
                  : info.isPeriod
                    ? 'bg-phase-menstrual-dark text-luna-text'
                    : info.isFertile
                      ? 'border border-dashed border-phase-ovulation text-luna-text'
                      : 'text-luna-text'
              }`}
            >
              {format(date, 'd')}
              {hasLog && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 w-1 h-1 rounded-full ${
                    info.isToday ? 'bg-luna-on-primary' : 'bg-phase-ovulation'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6 text-sm text-luna-text-muted">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-phase-menstrual-dark border border-phase-menstrual/40" />
          Periodo
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border border-dashed border-phase-ovulation" />
          Días fértiles
        </span>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-phase-ovulation" />
          Con registro
        </span>
      </div>
    </div>
  );
}
