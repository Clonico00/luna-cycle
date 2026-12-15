/**
 * @module share
 *
 * Pure helpers for the partner share link: token generation and the minimal
 * view model shown on the public page. Nothing here reads personal logs.
 */

import { calculatePrediction } from '@/lib/cycle-engine';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH, PHASES } from '@/lib/constants';
import type { CyclePhase, PhaseInfo } from '@/types';

export const SHARE_TOKEN_LENGTH = 32;

/** What the database function returns for a valid token. */
export interface SharedCycleRow {
  name: string | null;
  last_period_start: string | null;
  average_cycle_length: number | null;
  average_period_length: number | null;
}

export interface SharedView {
  firstName: string;
  phase: PhaseInfo;
  cycleDay: number;
  daysUntilNextPeriod: number;
}

/** 32 URL-safe characters from 24 random bytes (192 bits). */
export function generateShareToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function isPlausibleToken(token: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(token) && token.length >= SHARE_TOKEN_LENGTH && token.length <= 64;
}

/** Only the first word of the name is ever shown. */
export function firstName(name: string | null | undefined): string {
  const first = (name ?? '').trim().split(/\s+/)[0];
  return first || 'Tu pareja';
}

/** Build the public view; returns null when there is no period data yet. */
export function buildSharedView(row: SharedCycleRow): SharedView | null {
  if (!row.last_period_start) return null;
  const prediction = calculatePrediction(
    row.last_period_start,
    row.average_cycle_length ?? DEFAULT_CYCLE_LENGTH,
    row.average_period_length ?? DEFAULT_PERIOD_LENGTH,
  );
  return {
    firstName: firstName(row.name),
    phase: PHASES[prediction.currentPhase],
    cycleDay: prediction.currentDay,
    daysUntilNextPeriod: prediction.daysUntilNextPeriod,
  };
}

/** Practical, non-stereotyped ways to be there for someone in each phase. */
export const PARTNER_TIPS: Record<CyclePhase, { feeling: string; tips: string[] }> = {
  menstrual: {
    feeling:
      'Puede notar cansancio, molestias o ganas de estar tranquila. Cada persona lo vive distinto: lo mejor es preguntar.',
    tips: [
      'Pregunta qué le vendría bien hoy, sin dar por hecho nada',
      'Ofrece compañía tranquila: una manta, una infusión, una peli',
      'Encárgate de algún recado o tarea para que descanse',
      'Evita comentarios sobre su estado de ánimo',
    ],
  },
  follicular: {
    feeling: 'Suele haber más energía y ganas de hacer cosas. Buen momento para planes juntos.',
    tips: [
      'Propón un plan: una salida, deporte o algo nuevo',
      'Apoya sus proyectos e ideas, escúchalos con interés',
      'Aprovecha para conversaciones o decisiones pendientes',
    ],
  },
  ovulation: {
    feeling: 'La energía y las ganas de socializar suelen estar en su punto más alto.',
    tips: [
      'Planea algo especial o una cita',
      'Dile algo bonito, a muchas personas les sienta especialmente bien ahora',
      'Si no buscáis un embarazo, hablad de la protección con tiempo',
    ],
  },
  luteal: {
    feeling:
      'Hacia el final del ciclo puede haber más sensibilidad, cansancio o cambios de humor. No es nada personal.',
    tips: [
      'Ten paciencia y no te tomes los cambios de humor como algo personal',
      'Ofrécele tranquilidad y planes sencillos en casa',
      'Pregunta cómo puedes ayudar, y escucha antes de dar soluciones',
      'Un detalle (su comida favorita, un mensaje) se agradece mucho',
    ],
  },
};
