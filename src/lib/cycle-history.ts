/**
 * @module cycle-history
 *
 * Pure helpers that derive cycle statistics from the history of
 * period start dates (ISO `yyyy-MM-dd`).
 */

import { differenceInCalendarDays, parseISO } from 'date-fns';

/** Cycles shorter/longer than this are treated as logging mistakes. */
export const MIN_PLAUSIBLE_CYCLE = 15;
export const MAX_PLAUSIBLE_CYCLE = 60;
/** How many of the most recent cycles are used for the average. */
export const CYCLES_FOR_AVERAGE = 6;

/**
 * Lengths (in days) of the cycles between consecutive period starts,
 * oldest first. Implausible gaps are discarded.
 */
export function cycleLengthsFromStarts(startDates: string[]): number[] {
  const sorted = [...new Set(startDates)].sort();
  const lengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const days = differenceInCalendarDays(parseISO(sorted[i]), parseISO(sorted[i - 1]));
    if (days >= MIN_PLAUSIBLE_CYCLE && days <= MAX_PLAUSIBLE_CYCLE) lengths.push(days);
  }
  return lengths;
}

/**
 * Average cycle length from the most recent plausible cycles.
 * Returns `fallback` when there is no usable history yet.
 */
export function averageCycleLength(startDates: string[], fallback: number): number {
  const recent = cycleLengthsFromStarts(startDates).slice(-CYCLES_FOR_AVERAGE);
  if (recent.length === 0) return fallback;
  return Math.round(recent.reduce((sum, d) => sum + d, 0) / recent.length);
}
