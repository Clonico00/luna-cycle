import { describe, it, expect } from 'vitest';
import { moonIllumination, moonLitPath } from '@/lib/moon';

describe('moon', () => {
  it('is dark on day 1 and fully lit in the middle of the cycle', () => {
    expect(moonIllumination(1, 28)).toBeCloseTo(0, 5);
    expect(moonIllumination(15, 28)).toBeCloseTo(1, 5);
  });

  it('is symmetrical around the full moon', () => {
    expect(moonIllumination(8, 28)).toBeCloseTo(moonIllumination(22, 28), 5);
  });

  it('lights the right side while waxing and the left while waning', () => {
    expect(moonLitPath(8, 28)).toContain('A100 100 0 0 1 100 200');
    expect(moonLitPath(22, 28)).toContain('A100 100 0 0 0 100 200');
  });

  it('draws a gibbous shape past the first quarter and a crescent before it', () => {
    // Waxing: terminator on the left (sweep 1) once more than half is lit.
    expect(moonLitPath(10, 28)).toMatch(/A[\d.]+ 100 0 0 1 100 0 Z$/);
    expect(moonLitPath(4, 28)).toMatch(/A[\d.]+ 100 0 0 0 100 0 Z$/);
  });

  it('clamps days outside the cycle', () => {
    expect(moonLitPath(0, 28)).toBe(moonLitPath(1, 28));
    expect(moonLitPath(40, 28)).toBe(moonLitPath(28, 28));
  });

  it('works for other cycle lengths', () => {
    expect(moonIllumination(18, 35)).toBeGreaterThan(0.99);
  });
});
