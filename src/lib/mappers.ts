/**
 * @module mappers
 *
 * Centralized row mappers from Supabase snake_case to app camelCase.
 *
 * Eliminates the duplication that previously existed across
 * `UserContext` and `useDayLog` by providing a single mapping
 * function for each Supabase table.
 */

import { UserProfile, DayLog, FlowIntensity, Mood, Symptom, EnergyLevel } from '@/types';

/** Raw row shape returned by `supabase.from('profiles').select('*')`. */
export interface ProfileRow {
  id: string;
  email: string;
  name: string;
  average_cycle_length: number;
  average_period_length: number;
  last_period_start: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

/** Raw row shape returned by `supabase.from('day_logs').select('*')`. */
export interface DayLogRow {
  id: string;
  user_id: string;
  date: string;
  flow: string;
  moods: string[];
  symptoms: string[];
  energy: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

/**
 * Map a Supabase `profiles` row to the app's {@link UserProfile}.
 *
 * @param row Raw database row.
 * @returns Mapped `UserProfile` object.
 */
export function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    averageCycleLength: row.average_cycle_length,
    averagePeriodLength: row.average_period_length,
    lastPeriodStart: row.last_period_start,
    onboardingCompleted: row.onboarding_completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Map a Supabase `day_logs` row to the app's {@link DayLog}.
 *
 * @param row Raw database row.
 * @returns Mapped `DayLog` object.
 */
export function mapDayLogRow(row: DayLogRow): DayLog {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    flow: row.flow as FlowIntensity,
    moods: row.moods as Mood[],
    symptoms: row.symptoms as Symptom[],
    energy: row.energy as EnergyLevel,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
