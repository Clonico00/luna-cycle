import { describe, it, expect } from 'vitest';
import { PHASES, PHASE_ORDER, DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '@/lib/constants';

describe('constants', () => {
  describe('PHASES', () => {
    it('has all four phases defined', () => {
      expect(PHASES.menstrual).toBeDefined();
      expect(PHASES.follicular).toBeDefined();
      expect(PHASES.ovulation).toBeDefined();
      expect(PHASES.luteal).toBeDefined();
    });

    it('each phase has required fields', () => {
      for (const phase of Object.values(PHASES)) {
        expect(phase.phase).toBeDefined();
        expect(phase.moon).toBeDefined();
        expect(phase.name).toBeTruthy();
        expect(phase.season).toBeTruthy();
        expect(phase.label).toBeTruthy();
        expect(phase.summary).toBeTruthy();
        expect(phase.color).toMatch(/^#/);
        expect(phase.gradientFrom).toMatch(/^#/);
        expect(phase.gradientTo).toMatch(/^#/);
        expect(phase.description).toBeTruthy();
        expect(phase.energy).toBeTruthy();
        expect(phase.tips.length).toBeGreaterThan(0);
        expect(phase.dayRange).toHaveLength(2);
      }
    });

    it('phases have Spanish names', () => {
      expect(PHASES.menstrual.name).toBe('Luna Nueva');
      expect(PHASES.follicular.name).toBe('Luna Creciente');
      expect(PHASES.ovulation.name).toBe('Luna Llena');
      expect(PHASES.luteal.name).toBe('Luna Menguante');
    });

    it('each phase has at least 3 tips', () => {
      for (const phase of Object.values(PHASES)) {
        expect(phase.tips.length).toBeGreaterThanOrEqual(3);
      }
    });
  });

  describe('PHASE_ORDER', () => {
    it('has four phases in correct order', () => {
      expect(PHASE_ORDER).toEqual(['menstrual', 'follicular', 'ovulation', 'luteal']);
    });
  });

  describe('defaults', () => {
    it('has sensible default values', () => {
      expect(DEFAULT_CYCLE_LENGTH).toBe(28);
      expect(DEFAULT_PERIOD_LENGTH).toBe(5);
    });
  });
});
