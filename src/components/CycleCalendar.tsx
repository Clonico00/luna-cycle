/**
 * @module CycleCalendar
 *
 * Month-view calendar with phase overlay, period/fertile markers
 * and animated month transitions.
 *
 * Each day cell is colour-coded:
 * - **Pink** background for period days.
 * - **Gold ring** for today.
 * - **Subtle gold** background for fertile window days.
 * - **Phase dot** below each day number.
 *
 * Props accept the user’s cycle parameters.
 * An optional `onDayClick` callback enables navigation.
 */

'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isSameDay,
  parseISO,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { CyclePhase } from '@/types';
import { getPhaseForDay, isDateInPeriod, isDateFertile } from '@/lib/cycle-engine';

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

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

const PHASE_DOT_COLORS: Record<CyclePhase, string> = {
  menstrual: '#B8366E',
  follicular: '#4A90D9',
  ovulation: '#F5C842',
  luteal: '#7B4B94',
};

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
    const isToday = isSameDay(date, today);
    const isPeriod = isDateInPeriod(dateStr, lastPeriodStart, periodLength, cycleLength);
    const isFertile = isDateFertile(dateStr, lastPeriodStart, cycleLength);

    // Calculate what phase this day would be in
    const dayDiff = Math.floor(
      (date.getTime() - parseISO(lastPeriodStart).getTime()) / (1000 * 60 * 60 * 24),
    );
    const cycleDayForThisDate = (((dayDiff % cycleLength) + cycleLength) % cycleLength) + 1;
    const phase = getPhaseForDay(cycleDayForThisDate, cycleLength);

    return { dateStr, isToday, isPeriod, isFertile, phase, cycleDayForThisDate };
  };

  return (
    <div className="glass rounded-3xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <motion.button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="w-10 h-10 rounded-full bg-luna-surface-light/50 flex items-center justify-center text-luna-text-muted hover:text-luna-text transition-colors"
          whileTap={{ scale: 0.9 }}
        >
          ←
        </motion.button>
        <h3 className="text-lg font-semibold capitalize text-luna-text">
          {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </h3>
        <motion.button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="w-10 h-10 rounded-full bg-luna-surface-light/50 flex items-center justify-center text-luna-text-muted hover:text-luna-text transition-colors"
          whileTap={{ scale: 0.9 }}
        >
          →
        </motion.button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-luna-text-dim py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={format(currentMonth, 'yyyy-MM')}
          className="grid grid-cols-7 gap-1"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {/* Leading blanks */}
          {Array.from({ length: days.leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} className="h-11" />
          ))}

          {/* Days */}
          {days.allDays.map((date) => {
            const info = getDayInfo(date);
            const dotColor = PHASE_DOT_COLORS[info.phase];
            const hasLog = logged.has(info.dateStr);

            return (
              <motion.button
                key={info.dateStr}
                onClick={() => onDayClick?.(info.dateStr)}
                aria-label={`${format(date, "d 'de' MMMM", { locale: es })}${hasLog ? ', con registro' : ''}`}
                data-logged={hasLog || undefined}
                className={`relative h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all duration-200 ${
                  info.isToday ? 'ring-2 ring-phase-ovulation/60' : ''
                } ${
                  info.isPeriod
                    ? 'bg-phase-menstrual/20'
                    : info.isFertile
                      ? 'bg-phase-ovulation/10'
                      : 'hover:bg-luna-surface-light/30'
                }`}
                whileTap={{ scale: 0.9 }}
              >
                <span
                  className={`text-sm ${
                    info.isToday
                      ? 'font-bold text-phase-ovulation'
                      : info.isPeriod
                        ? 'text-phase-menstrual-light font-medium'
                        : 'text-luna-text-muted'
                  }`}
                >
                  {format(date, 'd')}
                </span>
                {hasLog && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-luna-text"
                  />
                )}
                <div
                  className="w-1 h-1 rounded-full"
                  style={{ backgroundColor: dotColor, opacity: 0.6 }}
                />
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-5 pt-4 border-t border-luna-border/50">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-phase-menstrual" />
          <span className="text-[10px] text-luna-text-dim">Periodo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-phase-ovulation" />
          <span className="text-[10px] text-luna-text-dim">Fértil</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-phase-follicular" />
          <span className="text-[10px] text-luna-text-dim">Folicular</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-phase-luteal" />
          <span className="text-[10px] text-luna-text-dim">Lútea</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-luna-text" />
          <span className="text-[10px] text-luna-text-dim">Con registro</span>
        </div>
      </div>
    </div>
  );
}
