/**
 * @module useDayLog
 *
 * React hook for CRUD operations on daily logs.
 *
 * Provides:
 * - `fetchLog(date?)` – load a single day’s log from Supabase.
 * - `saveLog(data)` – upsert a log (idempotent via `(user_id, date)` constraint).
 * - `fetchLogsForRange(start, end)` – batch-load logs for calendar rendering.
 *
 * All Supabase rows are mapped from `snake_case` to the app’s
 * camelCase {@link DayLog} interface.
 */

'use client';

import { useState, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DayLog, FlowIntensity, Mood, Symptom, EnergyLevel } from '@/types';
import { todayISO } from '@/lib/cycle-engine';
import { mapDayLogRow, DayLogRow } from '@/lib/mappers';

export function useDayLog(userId: string | undefined) {
  const [log, setLog] = useState<DayLog | null>(null);
  const [loading, setLoading] = useState(false);
  const supabaseRef = useRef(createClient());
  const supabase = supabaseRef.current;

  const fetchLog = useCallback(
    async (date: string = todayISO()) => {
      if (!userId) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('day_logs')
          .select('*')
          .eq('user_id', userId)
          .eq('date', date)
          .single();

        if (error) {
          console.error('Error fetching day log:', error.message);
          setLog(null);
        } else if (data) {
          setLog(mapDayLogRow(data as unknown as DayLogRow));
        } else {
          setLog(null);
        }
      } catch (err) {
        console.error('Failed to fetch log:', err);
        setLog(null);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId],
  );

  const saveLog = useCallback(
    async (data: {
      date?: string;
      flow?: FlowIntensity;
      moods?: Mood[];
      symptoms?: Symptom[];
      energy?: EnergyLevel;
      notes?: string;
    }) => {
      if (!userId) return;

      const date = data.date ?? todayISO();
      const logData = {
        user_id: userId,
        date,
        flow: data.flow ?? 'none',
        moods: data.moods ?? [],
        symptoms: data.symptoms ?? [],
        energy: data.energy ?? 3,
        notes: data.notes ?? '',
      };

      const { data: result, error } = await supabase
        .from('day_logs')
        .upsert(logData, { onConflict: 'user_id,date' })
        .select()
        .single();

      if (error) {
        console.error('Error saving day log:', error.message);
        return;
      }

      if (result) {
        setLog(mapDayLogRow(result as unknown as DayLogRow));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId],
  );

  const fetchLogsForRange = useCallback(
    async (startDate: string, endDate: string): Promise<DayLog[]> => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('day_logs')
        .select('*')
        .eq('user_id', userId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });

      if (error) {
        console.error('Error fetching logs for range:', error.message);
        return [];
      }

      if (!data) return [];

      return data.map((d) => mapDayLogRow(d as unknown as DayLogRow));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId],
  );

  return { log, loading, fetchLog, saveLog, fetchLogsForRange };
}
