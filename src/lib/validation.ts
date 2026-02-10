/**
 * @module validation
 *
 * Zod schemas for validating user input across
 * onboarding, settings and any future forms.
 *
 * Using Zod guarantees runtime safety on top of TypeScript
 * compile-time checks — important because user input is untyped.
 */

import { z } from 'zod/v4';

/**
 * Schema for the onboarding wizard data.
 *
 * - `name` must be 1–50 chars after trimming.
 * - `averageCycleLength` must be 21–45 (medical range).
 * - `averagePeriodLength` must be 1–10.
 * - `lastPeriodStart` must be a valid ISO date string.
 */
export const onboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(50, 'El nombre no puede superar 50 caracteres'),
  averageCycleLength: z
    .number()
    .int()
    .min(21, 'El ciclo debe ser al menos 21 días')
    .max(45, 'El ciclo no puede superar 45 días'),
  averagePeriodLength: z
    .number()
    .int()
    .min(1, 'El periodo debe ser al menos 1 día')
    .max(10, 'El periodo no puede superar 10 días'),
  lastPeriodStart: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida'),
});

/**
 * Schema for cycle settings update (settings page).
 */
export const cycleSettingsSchema = z.object({
  averageCycleLength: z
    .number()
    .int()
    .min(21, 'El ciclo debe ser al menos 21 días')
    .max(45, 'El ciclo no puede superar 45 días'),
  averagePeriodLength: z
    .number()
    .int()
    .min(1, 'El periodo debe ser al menos 1 día')
    .max(10, 'El periodo no puede superar 10 días'),
});

/** Inferred types from schemas */
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type CycleSettingsInput = z.infer<typeof cycleSettingsSchema>;
