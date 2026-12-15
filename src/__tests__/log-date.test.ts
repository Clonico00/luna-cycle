import { describe, it, expect } from 'vitest';
import { getCycleDayForDate, resolveLogDate } from '@/lib/cycle-engine';

describe('resolveLogDate', () => {
  const today = '2026-12-15';

  it('accepts a valid past date', () => {
    expect(resolveLogDate('2026-12-01', today)).toBe('2026-12-01');
  });

  it('accepts today', () => {
    expect(resolveLogDate(today, today)).toBe(today);
  });

  it('falls back to today for future dates', () => {
    expect(resolveLogDate('2027-01-01', today)).toBe(today);
  });

  it('falls back to today for missing or malformed values', () => {
    expect(resolveLogDate(null, today)).toBe(today);
    expect(resolveLogDate(undefined, today)).toBe(today);
    expect(resolveLogDate('', today)).toBe(today);
    expect(resolveLogDate('hola', today)).toBe(today);
    expect(resolveLogDate('2026-1-5', today)).toBe(today);
  });

  it('falls back to today for impossible dates', () => {
    expect(resolveLogDate('2026-02-30', today)).toBe(today);
    expect(resolveLogDate('2026-13-01', today)).toBe(today);
  });
});

describe('getCycleDayForDate', () => {
  it('is day 1 on the period start', () => {
    expect(getCycleDayForDate('2026-01-01', '2026-01-01', 28)).toBe(1);
  });

  it('counts days within the cycle', () => {
    expect(getCycleDayForDate('2026-01-14', '2026-01-01', 28)).toBe(14);
  });

  it('wraps into the next cycle', () => {
    expect(getCycleDayForDate('2026-01-29', '2026-01-01', 28)).toBe(1);
    expect(getCycleDayForDate('2026-02-03', '2026-01-01', 28)).toBe(6);
  });

  it('handles dates before the known period start', () => {
    expect(getCycleDayForDate('2025-12-31', '2026-01-01', 28)).toBe(28);
  });
});
