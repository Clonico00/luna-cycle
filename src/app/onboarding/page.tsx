'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { OnboardingData } from '@/types';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '@/lib/constants';
import { onboardingSchema } from '@/lib/validation';
import { formatDateEs, todayISO } from '@/lib/cycle-engine';

const STEPS = ['name', 'cycle', 'period', 'lastPeriod', 'complete'] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingPage() {
  const { completeOnboarding } = useUser();
  const router = useRouter();

  const [step, setStep] = useState<Step>('name');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [data, setData] = useState<OnboardingData>({
    name: '',
    averageCycleLength: DEFAULT_CYCLE_LENGTH,
    averagePeriodLength: DEFAULT_PERIOD_LENGTH,
    lastPeriodStart: '',
  });

  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex + 1) / STEPS.length;

  const next = () => {
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) {
      setStep(STEPS[idx + 1]);
    }
  };

  const back = () => {
    const idx = STEPS.indexOf(step);
    if (idx > 0) {
      setStep(STEPS[idx - 1]);
    }
  };

  const handleComplete = async () => {
    const result = onboardingSchema.safeParse(data);
    if (!result.success) {
      setValidationError(result.error.issues[0]?.message ?? 'Datos inválidos');
      return;
    }
    setValidationError(null);
    await completeOnboarding(data);
    router.push('/');
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6">
      {/* Background */}
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
        <motion.div
          className="w-125 h-125 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(123, 75, 148, 0.1), transparent 70%)',
          }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="h-1 bg-luna-surface rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-linear-to-r from-phase-luteal to-phase-ovulation rounded-full"
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-[10px] text-luna-text-dim text-center mt-2">
            Paso {stepIndex + 1} de {STEPS.length}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {/* Step: Name */}
          {step === 'name' && (
            <motion.div
              key="name"
              className="glass rounded-3xl p-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="text-center mb-6">
                <span className="text-4xl mb-3 block">🌙</span>
                <h2 className="text-xl font-bold text-luna-text">Bienvenida a Lunara</h2>
                <p className="text-sm text-luna-text-muted mt-1">¿Cómo te llamas?</p>
              </div>
              <input
                type="text"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Tu nombre"
                className="w-full bg-luna-surface/50 border border-luna-border rounded-xl px-4 py-3 text-sm text-luna-text placeholder:text-luna-text-dim focus:outline-none focus:border-phase-luteal/50 transition-colors mb-4 text-center"
                autoFocus
              />
              <motion.button
                onClick={next}
                disabled={!data.name.trim()}
                className="w-full py-3.5 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white disabled:opacity-50"
                whileTap={{ scale: 0.98 }}
              >
                Continuar ✨
              </motion.button>
            </motion.div>
          )}

          {/* Step: Cycle Length */}
          {step === 'cycle' && (
            <motion.div
              key="cycle"
              className="glass rounded-3xl p-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="text-center mb-6">
                <span className="text-4xl mb-3 block">🔄</span>
                <h2 className="text-xl font-bold text-luna-text">Duración de tu ciclo</h2>
                <p className="text-sm text-luna-text-muted mt-1">
                  ¿Cuántos días dura normalmente tu ciclo completo?
                </p>
              </div>

              <div className="flex items-center justify-center gap-6 mb-6">
                <motion.button
                  onClick={() =>
                    setData({
                      ...data,
                      averageCycleLength: Math.max(21, data.averageCycleLength - 1),
                    })
                  }
                  className="w-12 h-12 rounded-full bg-luna-surface-light flex items-center justify-center text-luna-text text-xl"
                  whileTap={{ scale: 0.9 }}
                >
                  −
                </motion.button>
                <div className="text-center">
                  <span className="text-4xl font-bold text-phase-ovulation">
                    {data.averageCycleLength}
                  </span>
                  <p className="text-xs text-luna-text-dim">días</p>
                </div>
                <motion.button
                  onClick={() =>
                    setData({
                      ...data,
                      averageCycleLength: Math.min(40, data.averageCycleLength + 1),
                    })
                  }
                  className="w-12 h-12 rounded-full bg-luna-surface-light flex items-center justify-center text-luna-text text-xl"
                  whileTap={{ scale: 0.9 }}
                >
                  +
                </motion.button>
              </div>

              <p className="text-[10px] text-luna-text-dim text-center mb-4">
                El promedio es 28 días. No te preocupes si no estás segura, puedes cambiarlo
                después.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={back}
                  className="flex-1 py-3 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
                >
                  Atrás
                </button>
                <motion.button
                  onClick={next}
                  className="flex-1 py-3 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
                  whileTap={{ scale: 0.98 }}
                >
                  Continuar
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step: Period Length */}
          {step === 'period' && (
            <motion.div
              key="period"
              className="glass rounded-3xl p-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="text-center mb-6">
                <span className="text-4xl mb-3 block">🌑</span>
                <h2 className="text-xl font-bold text-luna-text">Duración de tu periodo</h2>
                <p className="text-sm text-luna-text-muted mt-1">
                  ¿Cuántos días suele durar tu menstruación?
                </p>
              </div>

              <div className="flex items-center justify-center gap-6 mb-6">
                <motion.button
                  onClick={() =>
                    setData({
                      ...data,
                      averagePeriodLength: Math.max(2, data.averagePeriodLength - 1),
                    })
                  }
                  className="w-12 h-12 rounded-full bg-luna-surface-light flex items-center justify-center text-luna-text text-xl"
                  whileTap={{ scale: 0.9 }}
                >
                  −
                </motion.button>
                <div className="text-center">
                  <span className="text-4xl font-bold text-phase-menstrual-light">
                    {data.averagePeriodLength}
                  </span>
                  <p className="text-xs text-luna-text-dim">días</p>
                </div>
                <motion.button
                  onClick={() =>
                    setData({
                      ...data,
                      averagePeriodLength: Math.min(10, data.averagePeriodLength + 1),
                    })
                  }
                  className="w-12 h-12 rounded-full bg-luna-surface-light flex items-center justify-center text-luna-text text-xl"
                  whileTap={{ scale: 0.9 }}
                >
                  +
                </motion.button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={back}
                  className="flex-1 py-3 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
                >
                  Atrás
                </button>
                <motion.button
                  onClick={next}
                  className="flex-1 py-3 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
                  whileTap={{ scale: 0.98 }}
                >
                  Continuar
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step: Last Period */}
          {step === 'lastPeriod' && (
            <motion.div
              key="lastPeriod"
              className="glass rounded-3xl p-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="text-center mb-6">
                <span className="text-4xl mb-3 block">📅</span>
                <h2 className="text-xl font-bold text-luna-text">Último periodo</h2>
                <p className="text-sm text-luna-text-muted mt-1">
                  ¿Cuándo comenzó tu último periodo?
                </p>
              </div>

              <input
                type="date"
                value={data.lastPeriodStart}
                max={todayISO()}
                onChange={(e) => setData({ ...data, lastPeriodStart: e.target.value })}
                className="w-full bg-luna-surface/50 border border-luna-border rounded-xl px-4 py-3 text-sm text-luna-text focus:outline-none focus:border-phase-luteal/50 transition-colors mb-4 scheme-dark"
              />

              <div className="flex gap-3">
                <button
                  onClick={back}
                  className="flex-1 py-3 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
                >
                  Atrás
                </button>
                <motion.button
                  onClick={next}
                  disabled={!data.lastPeriodStart}
                  className="flex-1 py-3 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  Continuar
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step: Complete */}
          {step === 'complete' && (
            <motion.div
              key="complete"
              className="glass rounded-3xl p-6 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="text-6xl mb-4"
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🌕
              </motion.div>
              <h2 className="text-xl font-bold text-luna-text mb-2">¡Todo listo, {data.name}!</h2>
              <p className="text-sm text-luna-text-muted mb-6">
                Tu viaje lunar comienza ahora. Estamos listas para sincronizarnos con tu ciclo.
              </p>

              <div className="space-y-2 mb-6 text-left">
                <div className="flex justify-between text-xs px-2">
                  <span className="text-luna-text-dim">Ciclo</span>
                  <span className="text-luna-text">{data.averageCycleLength} días</span>
                </div>
                <div className="flex justify-between text-xs px-2">
                  <span className="text-luna-text-dim">Periodo</span>
                  <span className="text-luna-text">{data.averagePeriodLength} días</span>
                </div>
                <div className="flex justify-between text-xs px-2">
                  <span className="text-luna-text-dim">Último periodo</span>
                  <span className="text-luna-text">{formatDateEs(data.lastPeriodStart)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={back}
                  className="flex-1 py-3 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
                >
                  Atrás
                </button>
                <motion.button
                  onClick={handleComplete}
                  className="flex-1 py-3.5 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-ovulation to-phase-ovulation-light text-luna-bg shadow-lg shadow-phase-ovulation/20"
                  whileTap={{ scale: 0.98 }}
                >
                  Comenzar 🌙
                </motion.button>
              </div>
              {validationError && (
                <p className="text-xs text-phase-menstrual-light text-center mt-3">
                  {validationError}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
