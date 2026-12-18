/**
 * @module constants
 *
 * Static phase configuration for every cycle phase.
 *
 * Each {@link PhaseInfo} record contains colours, copy, tips and metadata
 * consumed across the entire UI.  Keeping everything here ensures a
 * single source of truth for phase-related data.
 */

import { PhaseInfo, CyclePhase } from '@/types';

/**
 * Complete phase configuration keyed by {@link CyclePhase}.
 *
 * Colours follow the design-system in `globals.css`.
 * `dayRange` is indicative (28-day default); actual boundaries
 * are computed dynamically by getPhaseForDay.
 * All human-facing strings are in **Spanish**.
 */
export const PHASES: Record<CyclePhase, PhaseInfo> = {
  menstrual: {
    phase: 'menstrual',
    label: 'Menstrual',
    summary: 'Tu cuerpo descansa. Es habitual tener menos energía.',
    moon: 'new-moon',
    name: 'Luna Nueva',
    season: 'Invierno Interior',
    dayRange: [1, 5],
    color: '#8B1A4A',
    gradientFrom: '#8B1A4A',
    gradientTo: '#2D0A1E',
    description:
      'Tiempo de soltar, descansar y renovarte. Tu cuerpo se está regenerando. Honra tu necesidad de quietud.',
    energy: 'Baja — introspección y descanso',
    tips: [
      'Descansa más, tu cuerpo lo necesita',
      'Alimentos ricos en hierro: espinacas, lentejas',
      'Infusiones calientes de jengibre o canela',
      'Yoga suave o estiramientos ligeros',
      'Journaling: escribe lo que necesitas soltar',
    ],
  },
  follicular: {
    phase: 'follicular',
    label: 'Folicular',
    summary: 'La energía suele ir subiendo estos días.',
    moon: 'waxing',
    name: 'Luna Creciente',
    season: 'Primavera Interior',
    dayRange: [6, 12],
    color: '#4A90D9',
    gradientFrom: '#4A90D9',
    gradientTo: '#1A2B4A',
    description:
      'Tu energía comienza a despertar. Es momento de planificar, crear y empezar nuevos proyectos. La creatividad florece.',
    energy: 'Creciente — creatividad y planificación',
    tips: [
      'Ideal para empezar proyectos nuevos',
      'Prueba ejercicios más intensos: correr, bailar',
      'Alimentos frescos y ligeros: ensaladas, frutas',
      'Socializa: tu energía social está en aumento',
      'Aprende algo nuevo, tu cerebro está receptivo',
    ],
  },
  ovulation: {
    phase: 'ovulation',
    label: 'Ovulación',
    summary: 'Son los días de mayor fertilidad.',
    moon: 'full-moon',
    name: 'Luna Llena',
    season: 'Verano Interior',
    dayRange: [13, 16],
    color: '#F5C842',
    gradientFrom: '#F5C842',
    gradientTo: '#D4A017',
    description:
      'Tu momento de máximo brillo. Energía, magnetismo y comunicación en su punto más alto. Brilla como la luna llena.',
    energy: 'Máxima — comunicación y magnetismo',
    tips: [
      'Momento ideal para presentaciones y reuniones',
      'Ejercicio de alta intensidad: HIIT, baile',
      'Tu piel brilla más, disfruta el glow natural',
      'Conecta con otros: tu carisma está al máximo',
      'Alimentos ricos en fibra y antioxidantes',
    ],
  },
  luteal: {
    phase: 'luteal',
    label: 'Lútea',
    summary: 'La energía baja poco a poco. Es normal notar cambios.',
    moon: 'waning',
    name: 'Luna Menguante',
    season: 'Otoño Interior',
    dayRange: [17, 28],
    color: '#7B4B94',
    gradientFrom: '#7B4B94',
    gradientTo: '#2E1A47',
    description:
      'Tiempo de completar pendientes y prepararte para el descanso. Tu intuición se agudiza. Escucha tu voz interior.',
    energy: 'Decreciente — completar e introspección',
    tips: [
      'Termina proyectos pendientes, no empieces nuevos',
      'Ejercicio moderado: caminar, pilates, nadar',
      'Alimentos ricos en magnesio: chocolate oscuro, nueces',
      'Prepara tu espacio para el descanso que viene',
      'Limita compromisos sociales si necesitas espacio',
    ],
  },
};

/**
 * Ordered array of phases matching the biological cycle sequence.
 * Used to iterate phases in the correct display order.
 */
export const PHASE_ORDER: CyclePhase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

/**
 * Default cycle length in days (medical average).
 * Used when the user has not configured their own value.
 */
export const DEFAULT_CYCLE_LENGTH = 28;

/**
 * Default menstrual period length in days.
 * Used when the user has not configured their own value.
 */
export const DEFAULT_PERIOD_LENGTH = 5;

/**
 * Demo last period start date (ISO) used when no user is logged in.
 * Centralised here to avoid duplication across pages.
 */
export const DEMO_LAST_PERIOD = '2026-01-28';

/**
 * Demo cycle length used when no user is logged in.
 */
export const DEMO_CYCLE_LENGTH = DEFAULT_CYCLE_LENGTH;

/**
 * Demo period length used when no user is logged in.
 */
export const DEMO_PERIOD_LENGTH = DEFAULT_PERIOD_LENGTH;
