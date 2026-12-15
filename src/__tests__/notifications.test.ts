import { describe, it, expect } from 'vitest';
import { buildNotification, todayInTimeZone } from '@/lib/notifications';

// Cycle length 28, last period 2026-01-01 → next period 2026-01-29,
// fertile window starts on cycle day 9 (2026-01-09).
describe('buildNotification', () => {
  it('warns 2 days before the period', () => {
    expect(buildNotification('2026-01-01', 28, '2026-01-27')?.title).toMatch(/se acerca/);
  });

  it('notifies on the expected period day, also in later cycles', () => {
    expect(buildNotification('2026-01-01', 28, '2026-01-29')?.title).toMatch(/Hoy/);
    expect(buildNotification('2026-01-01', 28, '2026-03-26')?.title).toMatch(/Hoy/);
  });

  it('notifies when the fertile window starts', () => {
    expect(buildNotification('2026-01-01', 28, '2026-01-09')?.title).toMatch(/fértil/);
  });

  it('stays quiet on other days and without data', () => {
    expect(buildNotification('2026-01-01', 28, '2026-01-15')).toBeNull();
    expect(buildNotification(null, 28, '2026-01-27')).toBeNull();
    expect(buildNotification('2026-01-01', 0, '2026-01-27')).toBeNull();
  });
});

describe('todayInTimeZone', () => {
  it('uses the Madrid calendar day', () => {
    expect(todayInTimeZone(new Date('2026-06-10T22:30:00Z'))).toBe('2026-06-11');
    expect(todayInTimeZone(new Date('2026-12-10T22:30:00Z'))).toBe('2026-12-10');
  });
});
