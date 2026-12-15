'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PhaseCard from '@/components/PhaseCard';
import PhaseRing from '@/components/PhaseRing';
import TrendCharts from '@/components/TrendCharts';
import { useUser } from '@/context/UserContext';
import { calculatePrediction } from '@/lib/cycle-engine';
import {
  PHASES,
  DEFAULT_CYCLE_LENGTH,
  DEFAULT_PERIOD_LENGTH,
  DEMO_LAST_PERIOD,
} from '@/lib/constants';
import { CyclePrediction } from '@/types';

const FOOD_TIPS: Record<string, { title: string; items: string[] }> = {
  menstrual: {
    title: 'Alimentos reconfortantes',
    items: ['Espinacas y hierro', 'Chocolate oscuro', 'Infusión de jengibre', 'Salmón o sardinas'],
  },
  follicular: {
    title: 'Alimentos energizantes',
    items: ['Ensaladas frescas', 'Frutas cítricas', 'Huevos y proteína', 'Fermentados (kimchi)'],
  },
  ovulation: {
    title: 'Alimentos de plenitud',
    items: ['Quinoa y granos', 'Frutas rojas', 'Verduras crucíferas', 'Fibra y antioxidantes'],
  },
  luteal: {
    title: 'Alimentos equilibrantes',
    items: [
      'Nueces y semillas',
      'Camote y carbohidratos',
      'Magnesio (cacao)',
      'Infusión de manzanilla',
    ],
  },
};

const EXERCISE_TIPS: Record<string, { title: string; items: string[] }> = {
  menstrual: {
    title: 'Movimiento suave',
    items: ['Yoga restaurativo', 'Caminata ligera', 'Estiramientos', 'Meditación en movimiento'],
  },
  follicular: {
    title: 'Ejercicio dinámico',
    items: ['Correr o trotar', 'Cardio moderado', 'Clases de baile', 'Explorar nuevas rutinas'],
  },
  ovulation: {
    title: 'Alta intensidad',
    items: ['HIIT', 'CrossFit', 'Spinning', 'Deportes de equipo'],
  },
  luteal: {
    title: 'Ejercicio moderado',
    items: ['Pilates', 'Nadar', 'Bicicleta suave', 'Caminata en naturaleza'],
  },
};

export default function InsightsPage() {
  const { user } = useUser();
  const [prediction, setPrediction] = useState<CyclePrediction | null>(null);

  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEFAULT_PERIOD_LENGTH;

  // Calculate prediction client-side only to avoid hydration mismatch
  useEffect(() => {
    setPrediction(calculatePrediction(lastPeriodStart, cycleLength, periodLength));
  }, [lastPeriodStart, cycleLength, periodLength]);

  if (!prediction) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          className="text-4xl"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🔮
        </motion.div>
        <p className="text-sm text-luna-text-muted mt-4">Leyendo las estrellas...</p>
      </div>
    );
  }

  const phaseInfo = PHASES[prediction.currentPhase];
  const food = FOOD_TIPS[prediction.currentPhase];
  const exercise = EXERCISE_TIPS[prediction.currentPhase];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-luna-text">Insights</h1>
        <p className="text-sm text-luna-text-muted mt-1">
          Sabiduría personalizada para tu fase actual 🔮
        </p>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
        {/* Phase Ring */}
        <motion.div variants={item} data-tour="phase-ring" className="flex justify-center">
          <PhaseRing currentPhase={prediction.currentPhase} />
        </motion.div>

        {/* Current Phase Card */}
        <motion.div variants={item}>
          <PhaseCard phase={prediction.currentPhase} isActive />
        </motion.div>

        <motion.div variants={item}>
          <TrendCharts />
        </motion.div>

        {/* Energy message */}
        <motion.div variants={item} className="glass rounded-3xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">⚡</span>
            <h3 className="text-sm font-semibold text-luna-text">Tu energía hoy</h3>
          </div>
          <p className="text-sm text-luna-text-muted leading-relaxed">{phaseInfo.energy}</p>
          <div className="mt-3 flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => {
              const energyLevel =
                prediction.currentPhase === 'menstrual'
                  ? 2
                  : prediction.currentPhase === 'follicular'
                    ? 3.5
                    : prediction.currentPhase === 'ovulation'
                      ? 5
                      : 2.5;
              return (
                <div
                  key={i}
                  className="flex-1 h-2 rounded-full transition-all"
                  style={{
                    backgroundColor: i < energyLevel ? phaseInfo.color : 'rgba(255,255,255,0.06)',
                    opacity: i < energyLevel ? 0.4 + (i / 5) * 0.6 : 0.3,
                  }}
                />
              );
            })}
          </div>
        </motion.div>

        {/* Food tips */}
        <motion.div variants={item} className="glass rounded-3xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">🍽️</span>
            <div>
              <h3 className="text-sm font-semibold text-luna-text">{food.title}</h3>
              <p className="text-xs text-luna-text-dim">Nutrición para tu fase</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {food.items.map((tip, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-luna-surface/50 rounded-xl px-3 py-2"
              >
                <span className="text-luna-text-dim text-xs">✦</span>
                <span className="text-xs text-luna-text-muted">{tip}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Exercise tips */}
        <motion.div variants={item} className="glass rounded-3xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">🏃‍♀️</span>
            <div>
              <h3 className="text-sm font-semibold text-luna-text">{exercise.title}</h3>
              <p className="text-xs text-luna-text-dim">Ejercicio recomendado</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {exercise.items.map((tip, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-luna-surface/50 rounded-xl px-3 py-2"
              >
                <span className="text-luna-text-dim text-xs">✦</span>
                <span className="text-xs text-luna-text-muted">{tip}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
