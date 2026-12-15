import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  PARTNER_TIPS,
  buildSharedView,
  firstName,
  generateShareToken,
  isPlausibleToken,
  SHARE_TOKEN_LENGTH,
} from '@/lib/share';
import { PHASE_ORDER } from '@/lib/constants';

afterEach(() => vi.useRealTimers());

describe('share token', () => {
  it('is long, URL-safe and different every time', () => {
    const a = generateShareToken();
    const b = generateShareToken();
    expect(a).toHaveLength(SHARE_TOKEN_LENGTH);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(a).not.toBe(b);
    expect(isPlausibleToken(a)).toBe(true);
  });

  it('rejects short or odd tokens', () => {
    expect(isPlausibleToken('abc')).toBe(false);
    expect(isPlausibleToken('x'.repeat(40) + '/..')).toBe(false);
    expect(isPlausibleToken('x'.repeat(65))).toBe(false);
  });
});

describe('firstName', () => {
  it('keeps only the first word', () => {
    expect(firstName('Ana María García')).toBe('Ana');
    expect(firstName('  Lucía ')).toBe('Lucía');
  });
  it('falls back when empty', () => {
    expect(firstName('')).toBe('Tu pareja');
    expect(firstName(null)).toBe('Tu pareja');
  });
});

describe('buildSharedView', () => {
  it('returns null without period data', () => {
    expect(
      buildSharedView({
        name: 'Ana',
        last_period_start: null,
        average_cycle_length: 28,
        average_period_length: 5,
      }),
    ).toBeNull();
  });

  it('computes phase, day and days to next period, exposing nothing else', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-12T12:00:00'));
    const view = buildSharedView({
      name: 'Ana García',
      last_period_start: '2026-03-01',
      average_cycle_length: 28,
      average_period_length: 5,
    });
    expect(view).not.toBeNull();
    expect(view!.firstName).toBe('Ana');
    expect(view!.cycleDay).toBe(12);
    expect(view!.phase.phase).toBe('follicular');
    expect(view!.daysUntilNextPeriod).toBe(17);
    expect(Object.keys(view!).sort()).toEqual(
      ['cycleDay', 'daysUntilNextPeriod', 'firstName', 'phase'].sort(),
    );
  });
});

describe('PARTNER_TIPS', () => {
  it('has guidance for every phase', () => {
    for (const phase of PHASE_ORDER) {
      expect(PARTNER_TIPS[phase].feeling.length).toBeGreaterThan(10);
      expect(PARTNER_TIPS[phase].tips.length).toBeGreaterThan(1);
    }
  });
});
