/**
 * @module trends
 *
 * Pure aggregation helpers that turn a list of {@link DayLog}s into the
 * numbers shown by the trend charts.
 */

import { CyclePhase, DayLog, Mood, Symptom } from '@/types';
import { getCycleDayForDate, getPhaseForDay } from '@/lib/cycle-engine';

export const PHASE_ORDER: CyclePhase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export interface PhaseEnergy {
  phase: CyclePhase;
  /** Average energy (1–5) or `null` when there are no logs in that phase. */
  average: number | null;
  count: number;
}

/** Average logged energy for each phase of the cycle. */
export function energyByPhase(
  logs: DayLog[],
  lastPeriodStart: string,
  cycleLength: number,
): PhaseEnergy[] {
  const acc: Record<CyclePhase, { sum: number; count: number }> = {
    menstrual: { sum: 0, count: 0 },
    follicular: { sum: 0, count: 0 },
    ovulation: { sum: 0, count: 0 },
    luteal: { sum: 0, count: 0 },
  };

  for (const log of logs) {
    const day = getCycleDayForDate(log.date, lastPeriodStart, cycleLength);
    const phase = getPhaseForDay(day, cycleLength);
    acc[phase].sum += log.energy;
    acc[phase].count += 1;
  }

  return PHASE_ORDER.map((phase) => ({
    phase,
    average: acc[phase].count ? acc[phase].sum / acc[phase].count : null,
    count: acc[phase].count,
  }));
}

export interface Ranked<T extends string> {
  value: T;
  count: number;
}

function rank<T extends string>(values: T[], limit: number): Ranked<T>[] {
  const counts = new Map<T, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, limit);
}

/** Most frequently logged symptoms, most common first. */
export function topSymptoms(logs: DayLog[], limit = 5): Ranked<Symptom>[] {
  return rank(
    logs.flatMap((l) => l.symptoms),
    limit,
  );
}

/** Most frequently logged moods, most common first. */
export function topMoods(logs: DayLog[], limit = 5): Ranked<Mood>[] {
  return rank(
    logs.flatMap((l) => l.moods),
    limit,
  );
}
