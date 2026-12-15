import { describe, it, expect } from 'vitest';
import { energyByPhase, topSymptoms, topMoods } from '@/lib/trends';
import { DayLog, EnergyLevel, Mood, Symptom } from '@/types';

function log(
  date: string,
  energy: EnergyLevel,
  moods: Mood[] = [],
  symptoms: Symptom[] = [],
): DayLog {
  return {
    id: date,
    userId: 'u',
    date,
    flow: 'none',
    moods,
    symptoms,
    energy,
    notes: '',
    createdAt: '',
    updatedAt: '',
  };
}

describe('energyByPhase', () => {
  it('averages energy per phase and leaves empty phases as null', () => {
    // Cycle starts 2026-01-01 (length 28): day 1-5 menstrual, 6-12 follicular
    const logs = [log('2026-01-01', 2), log('2026-01-03', 4), log('2026-01-08', 5)];
    const result = energyByPhase(logs, '2026-01-01', 28);

    expect(result.map((r) => r.phase)).toEqual(['menstrual', 'follicular', 'ovulation', 'luteal']);
    expect(result[0]).toMatchObject({ average: 3, count: 2 });
    expect(result[1]).toMatchObject({ average: 5, count: 1 });
    expect(result[2].average).toBeNull();
    expect(result[3].average).toBeNull();
  });
});

describe('topSymptoms / topMoods', () => {
  it('ranks by frequency and respects the limit', () => {
    const logs = [
      log('2026-01-01', 3, ['tired'], ['cramps', 'headache']),
      log('2026-01-02', 3, ['tired', 'sad'], ['cramps']),
      log('2026-01-03', 3, ['happy'], ['bloating']),
    ];

    expect(topSymptoms(logs, 2)).toEqual([
      { value: 'cramps', count: 2 },
      { value: 'bloating', count: 1 },
    ]);
    expect(topMoods(logs)[0]).toEqual({ value: 'tired', count: 2 });
  });

  it('returns an empty list with no logs', () => {
    expect(topSymptoms([])).toEqual([]);
    expect(topMoods([])).toEqual([]);
  });
});
