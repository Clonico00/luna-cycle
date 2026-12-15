'use client';

import { useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { calculatePrediction } from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '@/lib/constants';

/**
 * Tints the whole app with the colour of the current cycle phase by setting
 * `data-phase` on `<html>`. The styles live in globals.css. Renders nothing.
 */
export default function PhaseTheme() {
  const { user } = useUser();
  const lastPeriodStart = user?.lastPeriodStart ?? null;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEFAULT_PERIOD_LENGTH;

  useEffect(() => {
    const root = document.documentElement;
    if (!lastPeriodStart) {
      root.removeAttribute('data-phase');
      return;
    }
    root.setAttribute(
      'data-phase',
      calculatePrediction(lastPeriodStart, cycleLength, periodLength).currentPhase,
    );
    return () => root.removeAttribute('data-phase');
  }, [lastPeriodStart, cycleLength, periodLength]);

  return null;
}
