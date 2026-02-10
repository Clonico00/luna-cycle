import { describe, it, expect } from 'vitest';
import { onboardingSchema, cycleSettingsSchema } from '@/lib/validation';

describe('onboardingSchema', () => {
  const validData = {
    name: 'Luna',
    averageCycleLength: 28,
    averagePeriodLength: 5,
    lastPeriodStart: '2026-01-28',
  };

  it('accepts valid onboarding data', () => {
    const result = onboardingSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = onboardingSchema.safeParse({ ...validData, name: '' });
    expect(result.success).toBe(false);
  });

  it('rejects name longer than 50 chars', () => {
    const result = onboardingSchema.safeParse({ ...validData, name: 'A'.repeat(51) });
    expect(result.success).toBe(false);
  });

  it('rejects cycle length below 21', () => {
    const result = onboardingSchema.safeParse({ ...validData, averageCycleLength: 20 });
    expect(result.success).toBe(false);
  });

  it('rejects cycle length above 45', () => {
    const result = onboardingSchema.safeParse({ ...validData, averageCycleLength: 46 });
    expect(result.success).toBe(false);
  });

  it('rejects period length below 1', () => {
    const result = onboardingSchema.safeParse({ ...validData, averagePeriodLength: 0 });
    expect(result.success).toBe(false);
  });

  it('rejects period length above 10', () => {
    const result = onboardingSchema.safeParse({ ...validData, averagePeriodLength: 11 });
    expect(result.success).toBe(false);
  });

  it('rejects invalid date format', () => {
    const result = onboardingSchema.safeParse({ ...validData, lastPeriodStart: 'not-a-date' });
    expect(result.success).toBe(false);
  });

  it('trims whitespace from name', () => {
    const result = onboardingSchema.safeParse({ ...validData, name: '  Luna  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Luna');
    }
  });
});

describe('cycleSettingsSchema', () => {
  it('accepts valid settings', () => {
    const result = cycleSettingsSchema.safeParse({
      averageCycleLength: 30,
      averagePeriodLength: 4,
    });
    expect(result.success).toBe(true);
  });

  it('rejects non-integer values', () => {
    const result = cycleSettingsSchema.safeParse({
      averageCycleLength: 28.5,
      averagePeriodLength: 5,
    });
    expect(result.success).toBe(false);
  });

  it('rejects out-of-range cycle length', () => {
    const result = cycleSettingsSchema.safeParse({
      averageCycleLength: 50,
      averagePeriodLength: 5,
    });
    expect(result.success).toBe(false);
  });
});
