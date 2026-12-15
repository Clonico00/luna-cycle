'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { APP_NAME } from '@/lib/brand';

export const TOUR_STORAGE_KEY = 'lunara-tour-v1';

interface Step {
  icon: string;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  {
    icon: '🌙',
    title: `Bienvenida a ${APP_NAME}`,
    text: 'No es un calendario más. Aquí tu ciclo se cuenta como las fases de la luna, para que entiendas cómo te sientes y por qué.',
  },
  {
    icon: '🌑',
    title: 'Cuatro lunas, cuatro energías',
    text: 'Luna nueva (tu periodo): descanso. Creciente: ganas de empezar. Llena: tu momento de brillo. Menguante: calma y cierre. Cada fase trae consejos propios.',
  },
  {
    icon: '👆',
    title: 'Tu periodo, en un toque',
    text: 'En Inicio pulsa "Mi periodo empezó hoy". Si se te pasó, elige otro día. Con cada registro, las predicciones se ajustan a ti.',
  },
  {
    icon: '✨',
    title: 'Registra cómo estás',
    text: 'En Registro anota ánimo, energía y síntomas. En el Calendario toca cualquier día para añadir o corregir; los días con registro llevan un punto.',
  },
  {
    icon: '🔮',
    title: 'Aprende de tu cuerpo',
    text: 'En Insights verás tendencias de energía, síntomas y ánimo por fase. Los colores de la app cambian con tu fase actual.',
  },
  {
    icon: '🔔',
    title: 'Avisos y apps',
    text: 'En Ajustes activa los avisos antes de tu periodo. En iPhone, añade Lunara a la pantalla de inicio para usarla como una app.',
  },
];

/** True when the tour has not been seen on this device. */
export function shouldShowTour(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === null;
  } catch {
    return false;
  }
}

export default function WelcomeTour() {
  const [open, setOpen] = useState(shouldShowTour);
  const [index, setIndex] = useState(0);

  if (!open) return null;

  const close = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      /* storage unavailable: the tour may show again, which is harmless */
    }
    setOpen(false);
  };

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial de bienvenida"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="glass w-full max-w-sm rounded-3xl p-6 relative bg-luna-surface">
        <button
          type="button"
          onClick={close}
          className="absolute top-4 right-5 text-xs text-luna-text-muted underline"
        >
          Saltar
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            className="text-center pt-6"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-5xl mb-4" aria-hidden="true">
              {step.icon}
            </div>
            <h2 className="text-lg font-bold text-luna-text">{step.title}</h2>
            <p className="text-sm text-luna-text-muted leading-relaxed mt-3 min-h-28">
              {step.text}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-1.5 my-4" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-5 bg-phase-ovulation' : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </div>
        <p className="sr-only">
          Paso {index + 1} de {STEPS.length}
        </p>

        <div className="flex gap-3">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              className="flex-1 py-3 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            onClick={isLast ? close : () => setIndex(index + 1)}
            className="flex-1 py-3 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
          >
            {isLast ? '¡Empezar!' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
