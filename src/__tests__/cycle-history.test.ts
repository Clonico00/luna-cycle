import { describe, it, expect } from 'vitest';
import { averageCycleLength, cycleLengthsFromStarts } from '@/lib/cycle-history';

describe('cycleLengthsFromStarts', () => {
  it('returns gaps between consecutive starts, regardless of input order', () => {
    expect(cycleLengthsFromStarts(['2026-02-26', '2026-01-01', '2026-01-29'])).toEqual([28, 28]);
  });

  it('ignores duplicates and implausible gaps', () => {
    expect(
      cycleLengthsFromStarts(['2026-01-01', '2026-01-01', '2026-01-05', '2026-04-01']),
    ).toEqual([]);
  });

  it('returns empty for a single start', () => {
    expect(cycleLengthsFromStarts(['2026-01-01'])).toEqual([]);
  });
});

describe('averageCycleLength', () => {
  it('falls back when there is no history', () => {
    expect(averageCycleLength([], 28)).toBe(28);
    expect(averageCycleLength(['2026-01-01'], 30)).toBe(30);
  });

  it('rounds the mean of the cycles', () => {
    // gaps: 28, 30 -> 29
    expect(averageCycleLength(['2026-01-01', '2026-01-29', '2026-02-28'], 28)).toBe(29);
  });

  it('only uses the 6 most recent cycles', () => {
    const starts = ['2025-01-01', '2025-02-15']; // 45-day cycle, should be dropped
    let d = new Date('2025-02-15T00:00:00Z');
    for (let i = 0; i < 6; i++) {
      d = new Date(d.getTime() + 28 * 86400000);
      starts.push(d.toISOString().slice(0, 10));
    }
    expect(averageCycleLength(starts, 99)).toBe(28);
  });
});
