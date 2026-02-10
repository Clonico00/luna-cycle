import { describe, it, expect } from 'vitest';
import { mapProfileRow, mapDayLogRow, ProfileRow, DayLogRow } from '@/lib/mappers';

describe('mapProfileRow', () => {
  const row: ProfileRow = {
    id: 'usr-1',
    email: 'luna@example.com',
    name: 'Luna',
    average_cycle_length: 28,
    average_period_length: 5,
    last_period_start: '2026-01-28',
    onboarding_completed: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-15T00:00:00Z',
  };

  it('maps snake_case keys to camelCase', () => {
    const profile = mapProfileRow(row);
    expect(profile.id).toBe('usr-1');
    expect(profile.email).toBe('luna@example.com');
    expect(profile.name).toBe('Luna');
    expect(profile.averageCycleLength).toBe(28);
    expect(profile.averagePeriodLength).toBe(5);
    expect(profile.lastPeriodStart).toBe('2026-01-28');
    expect(profile.onboardingCompleted).toBe(true);
    expect(profile.createdAt).toBe('2026-01-01T00:00:00Z');
    expect(profile.updatedAt).toBe('2026-01-15T00:00:00Z');
  });

  it('handles null lastPeriodStart', () => {
    const profile = mapProfileRow({ ...row, last_period_start: null });
    expect(profile.lastPeriodStart).toBeNull();
  });
});

describe('mapDayLogRow', () => {
  const row: DayLogRow = {
    id: 'log-1',
    user_id: 'usr-1',
    date: '2026-02-01',
    flow: 'medium',
    moods: ['happy', 'calm'],
    symptoms: ['cramps'],
    energy: 4,
    notes: 'Buen día',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  };

  it('maps snake_case keys to camelCase', () => {
    const log = mapDayLogRow(row);
    expect(log.id).toBe('log-1');
    expect(log.userId).toBe('usr-1');
    expect(log.date).toBe('2026-02-01');
    expect(log.flow).toBe('medium');
    expect(log.moods).toEqual(['happy', 'calm']);
    expect(log.symptoms).toEqual(['cramps']);
    expect(log.energy).toBe(4);
    expect(log.notes).toBe('Buen día');
  });

  it('preserves array types for moods and symptoms', () => {
    const log = mapDayLogRow({ ...row, moods: [], symptoms: [] });
    expect(log.moods).toEqual([]);
    expect(log.symptoms).toEqual([]);
  });
});
