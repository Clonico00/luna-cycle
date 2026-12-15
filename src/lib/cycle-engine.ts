/**
 * @module cycle-engine
 *
 * Pure functions that power every cycle calculation in the app.
 *
 * This module has **zero side-effects** and depends only on `date-fns`
 * and the project constants.  All functions are deterministic given the
 * same inputs which makes them trivially testable.
 *
 * Key responsibilities:
 * - Determine the current phase for any cycle day.
 * - Compute full predictions (next period, fertile window, ovulation).
 * - Date utility helpers (period check, fertile check, formatting).
 */

import {
  addDays,
  differenceInDays,
  format,
  parseISO,
  isWithinInterval,
  startOfDay,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { CyclePhase, CyclePrediction, PhaseInfo } from '@/types';
import { PHASES, DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from './constants';

// ============================================
// Cycle Calculation Engine
// ============================================

/**
 * Determines the current {@link CyclePhase} for a 1-based day number.
 *
 * Phase boundaries are **proportional** to `cycleLength` so they
 * scale automatically for users with shorter or longer cycles.
 *
 * @param day The current day in the cycle (1-based).
 * @param cycleLength Total cycle length in days, defaults to 28.
 * @returns The cycle phase the given day falls into.
 *
 * @example
 * ```ts
 * getPhaseForDay(1);       // 'menstrual'
 * getPhaseForDay(14);      // 'ovulation'
 * getPhaseForDay(10, 35);  // 'follicular'
 * ```
 */
export function getPhaseForDay(
  day: number,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
): CyclePhase {
  const periodEnd = DEFAULT_PERIOD_LENGTH;
  const follicularEnd = Math.round(cycleLength * 0.43); // ~day 12
  const ovulationEnd = Math.round(cycleLength * 0.57); // ~day 16

  if (day <= periodEnd) return 'menstrual';
  if (day <= follicularEnd) return 'follicular';
  if (day <= ovulationEnd) return 'ovulation';
  return 'luteal';
}

/**
 * Convenience wrapper that returns the full {@link PhaseInfo} for a day.
 *
 * @param day Cycle day (1-based).
 * @param cycleLength Total cycle length, defaults to 28.
 * @returns The matching {@link PhaseInfo} object from PHASES.
 */
export function getPhaseInfoForDay(
  day: number,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
): PhaseInfo {
  const phase = getPhaseForDay(day, cycleLength);
  return PHASES[phase];
}

/**
 * Compute which day of the cycle corresponds to **today**.
 *
 * @param lastPeriodStart ISO date (`YYYY-MM-DD`) of the last period start.
 * @returns 1-based day number (minimum 1 even if the date is in the future).
 */
export function getCurrentCycleDay(lastPeriodStart: string): number {
  const start = startOfDay(parseISO(lastPeriodStart));
  const today = startOfDay(new Date());
  const diff = differenceInDays(today, start) + 1;
  return Math.max(1, diff);
}

/**
 * Generate a full {@link CyclePrediction} based on the user’s parameters.
 *
 * The algorithm automatically advances to the current effective cycle
 * when `today` is past the given `lastPeriodStart + cycleLength`.
 *
 * Ovulation is assumed at **14 days before the next period**
 * (luteal phase constant), which is the standard medical model.
 *
 * @param lastPeriodStart ISO date of the last known period start.
 * @param cycleLength Average cycle length in days.
 * @param periodLength Average menstrual bleeding duration in days.
 * @returns A fully computed CyclePrediction.
 */
export function calculatePrediction(
  lastPeriodStart: string,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
  periodLength: number = DEFAULT_PERIOD_LENGTH,
): CyclePrediction {
  const start = parseISO(lastPeriodStart);
  const today = startOfDay(new Date());

  let currentDay = differenceInDays(today, startOfDay(start)) + 1;

  // If we've passed the cycle length, calculate from the predicted new cycle
  let effectiveStart = start;
  while (currentDay > cycleLength) {
    effectiveStart = addDays(effectiveStart, cycleLength);
    currentDay = differenceInDays(today, startOfDay(effectiveStart)) + 1;
  }

  const nextPeriodStart = addDays(effectiveStart, cycleLength);
  const nextPeriodEnd = addDays(nextPeriodStart, periodLength - 1);

  // Ovulation is typically 14 days before the next period
  const ovulationDay = cycleLength - 14;
  const ovulationDate = addDays(effectiveStart, ovulationDay - 1);

  // Fertile window: 5 days before ovulation + ovulation day
  const fertileWindowStart = addDays(ovulationDate, -5);
  const fertileWindowEnd = addDays(ovulationDate, 1);

  const currentPhase = getPhaseForDay(currentDay, cycleLength);
  const daysUntilNextPeriod = differenceInDays(nextPeriodStart, today);
  const cycleProgress = Math.min(currentDay / cycleLength, 1);

  return {
    nextPeriodStart: format(nextPeriodStart, 'yyyy-MM-dd'),
    nextPeriodEnd: format(nextPeriodEnd, 'yyyy-MM-dd'),
    fertileWindowStart: format(fertileWindowStart, 'yyyy-MM-dd'),
    fertileWindowEnd: format(fertileWindowEnd, 'yyyy-MM-dd'),
    ovulationDate: format(ovulationDate, 'yyyy-MM-dd'),
    currentPhase,
    currentDay: Math.min(currentDay, cycleLength),
    daysUntilNextPeriod: Math.max(0, daysUntilNextPeriod),
    cycleProgress,
  };
}

/**
 * Check whether a given date falls within a period (bleeding) range.
 *
 * Checks the current cycle and the next **two** projected cycles
 * to support calendar-style rendering of future periods.
 *
 * @param date ISO date to check.
 * @param lastPeriodStart Reference period start date.
 * @param periodLength Bleeding length in days.
 * @param cycleLength Full cycle length in days.
 * @returns `true` if `date` is within any checked period window.
 */
export function isDateInPeriod(
  date: string,
  lastPeriodStart: string,
  periodLength: number = DEFAULT_PERIOD_LENGTH,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
): boolean {
  const d = parseISO(date);
  const start = parseISO(lastPeriodStart);

  // Check current and next two cycles
  for (let i = 0; i < 3; i++) {
    const cycleStart = addDays(start, i * cycleLength);
    const cycleEnd = addDays(cycleStart, periodLength - 1);
    if (isWithinInterval(d, { start: cycleStart, end: cycleEnd })) {
      return true;
    }
  }
  return false;
}

/**
 * Check whether a given date falls within the fertile window.
 *
 * The fertile window spans from **5 days before ovulation** to
 * **1 day after ovulation**.
 *
 * @param date ISO date to check.
 * @param lastPeriodStart Reference period start.
 * @param cycleLength Full cycle length.
 * @returns `true` if `date` falls within the fertile window.
 */
export function isDateFertile(
  date: string,
  lastPeriodStart: string,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
): boolean {
  const d = parseISO(date);
  const start = parseISO(lastPeriodStart);

  for (let i = 0; i < 3; i++) {
    const cycleStart = addDays(start, i * cycleLength);
    const ovulationDay = cycleLength - 14;
    const ovulationDate = addDays(cycleStart, ovulationDay - 1);
    const fertileStart = addDays(ovulationDate, -5);
    const fertileEnd = addDays(ovulationDate, 1);
    if (isWithinInterval(d, { start: fertileStart, end: fertileEnd })) {
      return true;
    }
  }
  return false;
}

/**
 * Format an ISO date string into a **Spanish** human-readable string.
 *
 * @param dateStr ISO date like `2026-02-10`.
 * @param formatStr `date-fns` format pattern, defaults to `d MMM yyyy`.
 * @returns Formatted date, e.g. `"10 feb 2026"`.
 */
export function formatDateEs(dateStr: string, formatStr: string = 'd MMM yyyy'): string {
  return format(parseISO(dateStr), formatStr, { locale: es });
}

/**
 * Returns today’s date as an ISO `YYYY-MM-DD` string.
 * Uses the system clock — useful as a stable reference for the current day.
 */
export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Cycle day (1-based, wrapping every `cycleLength` days) for **any** date,
 * past or future, relative to a known period start.
 *
 * @param date ISO date to evaluate.
 * @param lastPeriodStart ISO date of a known period start.
 * @param cycleLength Average cycle length in days.
 */
export function getCycleDayForDate(
  date: string,
  lastPeriodStart: string,
  cycleLength: number,
): number {
  const diff = differenceInDays(startOfDay(parseISO(date)), startOfDay(parseISO(lastPeriodStart)));
  return (((diff % cycleLength) + cycleLength) % cycleLength) + 1;
}

/**
 * Validate a `?date=` query value for the daily log.
 * Returns the date when it is a real `YYYY-MM-DD` not after `today`,
 * otherwise falls back to `today`.
 */
export function resolveLogDate(param: string | null | undefined, today: string): string {
  if (!param || !/^\d{4}-\d{2}-\d{2}$/.test(param)) return today;
  const parsed = parseISO(param);
  if (Number.isNaN(parsed.getTime()) || format(parsed, 'yyyy-MM-dd') !== param) return today;
  return param > today ? today : param;
}
