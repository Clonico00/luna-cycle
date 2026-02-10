import { describe, it, expect } from 'vitest';
import {
  getPhaseForDay,
  getCurrentCycleDay,
  calculatePrediction,
  isDateInPeriod,
  isDateFertile,
  todayISO,
} from '@/lib/cycle-engine';

describe('cycle-engine', () => {
  describe('getPhaseForDay', () => {
    it('returns menstrual for days 1-5', () => {
      expect(getPhaseForDay(1)).toBe('menstrual');
      expect(getPhaseForDay(3)).toBe('menstrual');
      expect(getPhaseForDay(5)).toBe('menstrual');
    });

    it('returns follicular for days 6-12', () => {
      expect(getPhaseForDay(6)).toBe('follicular');
      expect(getPhaseForDay(10)).toBe('follicular');
      expect(getPhaseForDay(12)).toBe('follicular');
    });

    it('returns ovulation for days 13-16', () => {
      expect(getPhaseForDay(13)).toBe('ovulation');
      expect(getPhaseForDay(15)).toBe('ovulation');
      expect(getPhaseForDay(16)).toBe('ovulation');
    });

    it('returns luteal for days 17-28', () => {
      expect(getPhaseForDay(17)).toBe('luteal');
      expect(getPhaseForDay(22)).toBe('luteal');
      expect(getPhaseForDay(28)).toBe('luteal');
    });

    it('handles custom cycle lengths', () => {
      // 35-day cycle
      expect(getPhaseForDay(1, 35)).toBe('menstrual');
      expect(getPhaseForDay(10, 35)).toBe('follicular');
      expect(getPhaseForDay(18, 35)).toBe('ovulation');
      expect(getPhaseForDay(25, 35)).toBe('luteal');
    });
  });

  describe('getCurrentCycleDay', () => {
    it('returns 1 when period started today', () => {
      const today = todayISO();
      expect(getCurrentCycleDay(today)).toBe(1);
    });

    it('returns correct day count', () => {
      const today = new Date();
      const fiveDaysAgo = new Date(today);
      fiveDaysAgo.setDate(today.getDate() - 4);
      const dateStr = fiveDaysAgo.toISOString().split('T')[0];
      expect(getCurrentCycleDay(dateStr)).toBe(5);
    });

    it('never returns less than 1', () => {
      // Future date should still return at least 1
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];
      expect(getCurrentCycleDay(dateStr)).toBeGreaterThanOrEqual(1);
    });
  });

  describe('calculatePrediction', () => {
    it('returns valid prediction object', () => {
      const prediction = calculatePrediction('2026-01-15', 28, 5);

      expect(prediction).toHaveProperty('nextPeriodStart');
      expect(prediction).toHaveProperty('nextPeriodEnd');
      expect(prediction).toHaveProperty('fertileWindowStart');
      expect(prediction).toHaveProperty('fertileWindowEnd');
      expect(prediction).toHaveProperty('ovulationDate');
      expect(prediction).toHaveProperty('currentPhase');
      expect(prediction).toHaveProperty('currentDay');
      expect(prediction).toHaveProperty('daysUntilNextPeriod');
      expect(prediction).toHaveProperty('cycleProgress');
    });

    it('cycle progress is between 0 and 1', () => {
      const prediction = calculatePrediction('2026-02-01', 28, 5);
      expect(prediction.cycleProgress).toBeGreaterThanOrEqual(0);
      expect(prediction.cycleProgress).toBeLessThanOrEqual(1);
    });

    it('current day is within cycle length', () => {
      const prediction = calculatePrediction('2026-01-01', 28, 5);
      expect(prediction.currentDay).toBeGreaterThanOrEqual(1);
      expect(prediction.currentDay).toBeLessThanOrEqual(28);
    });

    it('days until next period is non-negative', () => {
      const prediction = calculatePrediction('2026-02-05', 28, 5);
      expect(prediction.daysUntilNextPeriod).toBeGreaterThanOrEqual(0);
    });
  });

  describe('isDateInPeriod', () => {
    it('returns true for dates within period', () => {
      expect(isDateInPeriod('2026-01-15', '2026-01-15', 5, 28)).toBe(true);
      expect(isDateInPeriod('2026-01-17', '2026-01-15', 5, 28)).toBe(true);
      expect(isDateInPeriod('2026-01-19', '2026-01-15', 5, 28)).toBe(true);
    });

    it('returns false for dates outside period', () => {
      expect(isDateInPeriod('2026-01-25', '2026-01-15', 5, 28)).toBe(false);
    });

    it('detects periods in future cycles', () => {
      // Next cycle period (28 days later)
      expect(isDateInPeriod('2026-02-12', '2026-01-15', 5, 28)).toBe(true);
    });
  });

  describe('isDateFertile', () => {
    it('returns true for dates in fertile window', () => {
      // For a 28-day cycle starting Jan 15, ovulation is around day 14 (Jan 28)
      // Fertile window: Jan 23 to Jan 29
      expect(isDateFertile('2026-01-28', '2026-01-15', 28)).toBe(true);
    });

    it('returns false for dates outside fertile window', () => {
      expect(isDateFertile('2026-01-15', '2026-01-15', 28)).toBe(false);
    });
  });

  describe('todayISO', () => {
    it('returns a valid ISO date string', () => {
      const today = todayISO();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
