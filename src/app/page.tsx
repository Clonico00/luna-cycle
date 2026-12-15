'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import MoonOrb from '@/components/MoonOrb';
import PhaseCard from '@/components/PhaseCard';
import PeriodQuickAction from '@/components/PeriodQuickAction';
import Welcome from '@/components/Welcome';
import WelcomeTour from '@/components/WelcomeTour';
import InstallHint from '@/components/InstallHint';
import { useUser } from '@/context/UserContext';
import { calculatePrediction, formatDateEs } from '@/lib/cycle-engine';
import {
  PHASES,
  PHASE_ORDER,
  DEMO_LAST_PERIOD,
  DEMO_CYCLE_LENGTH,
  DEMO_PERIOD_LENGTH,
} from '@/lib/constants';
import { CyclePrediction } from '@/types';

export default function HomePage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [prediction, setPrediction] = useState<CyclePrediction | null>(null);

  // Use real data if logged in, demo data otherwise
  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEMO_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEMO_PERIOD_LENGTH;

  // Calculate prediction client-side only to avoid hydration mismatch
  useEffect(() => {
    setPrediction(calculatePrediction(lastPeriodStart, cycleLength, periodLength));
  }, [lastPeriodStart, cycleLength, periodLength]);

  const phaseInfo = prediction ? PHASES[prediction.currentPhase] : null;

  // Redirect to onboarding if needed
  useEffect(() => {
    if (!loading && user && !user.onboardingCompleted) {
      router.push('/onboarding');
    }
  }, [loading, user, router]);

  // Signed-out visitors see the landing page, not the app
  if (!loading && !user) return <Welcome />;

  // Show loading state until client-side prediction is ready
  if (!prediction || !phaseInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <motion.div
          className="text-6xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🌙
        </motion.div>
        <p className="text-sm text-luna-text-muted mt-4">Sincronizando con la luna...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center px-4 pt-8 max-w-lg mx-auto">
      {user?.onboardingCompleted && <WelcomeTour />}
      {user && <InstallHint />}
      {/* Header */}
      <motion.div
        className="text-center mb-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-2xl font-bold text-luna-text">Lunara</h1>
        <p className="text-sm text-luna-text-muted mt-1">
          {user ? `Hola, ${user.name} ✨` : 'Tu ciclo, tu poder ✨'}
        </p>
      </motion.div>

      {/* Moon Orb */}
      <motion.div
        className="my-6"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <MoonOrb
          phase={prediction.currentPhase}
          progress={prediction.cycleProgress}
          currentDay={prediction.currentDay}
          cycleLength={cycleLength}
        />
      </motion.div>

      {/* Phase name & season */}
      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-xl font-bold" style={{ color: phaseInfo.color }}>
          {phaseInfo.name}
        </h2>
        <p className="text-sm text-luna-text-muted">{phaseInfo.season}</p>
        <p className="text-xs text-luna-text-dim mt-2">
          {prediction.daysUntilNextPeriod > 0
            ? `${prediction.daysUntilNextPeriod} días para tu próximo periodo`
            : 'Tu periodo podría comenzar hoy'}
        </p>
      </motion.div>

      {/* Quick stats */}
      <motion.div
        className="grid grid-cols-3 gap-3 w-full mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-phase-ovulation">{prediction.currentDay}</p>
          <p className="text-[10px] text-luna-text-dim">Día del ciclo</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-phase-menstrual-light">
            {prediction.daysUntilNextPeriod}
          </p>
          <p className="text-[10px] text-luna-text-dim">Días restantes</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-phase-follicular">{cycleLength}</p>
          <p className="text-[10px] text-luna-text-dim">Duración ciclo</p>
        </div>
      </motion.div>

      {/* Current phase card */}
      <motion.div
        className="w-full mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <PhaseCard phase={prediction.currentPhase} isActive />
      </motion.div>

      {/* All phases mini */}
      <motion.div
        className="w-full glass rounded-3xl p-4 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-3 px-1">
          Fases del ciclo
        </h3>
        <div className="space-y-1">
          {PHASE_ORDER.map((phase) => (
            <PhaseCard
              key={phase}
              phase={phase}
              isActive={phase === prediction.currentPhase}
              compact
            />
          ))}
        </div>
      </motion.div>

      <PeriodQuickAction />

      {/* Upcoming events */}
      <motion.div
        className="w-full glass rounded-3xl p-5 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-4">
          Próximos eventos
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-phase-ovulation/20 flex items-center justify-center">
              <span className="text-sm">🥚</span>
            </div>
            <div>
              <p className="text-sm text-luna-text">Ovulación</p>
              <p className="text-xs text-luna-text-dim">{formatDateEs(prediction.ovulationDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-phase-follicular/20 flex items-center justify-center">
              <span className="text-sm">💫</span>
            </div>
            <div>
              <p className="text-sm text-luna-text">Ventana fértil</p>
              <p className="text-xs text-luna-text-dim">
                {formatDateEs(prediction.fertileWindowStart)} —{' '}
                {formatDateEs(prediction.fertileWindowEnd)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-phase-menstrual/20 flex items-center justify-center">
              <span className="text-sm">🌑</span>
            </div>
            <div>
              <p className="text-sm text-luna-text">Próximo periodo</p>
              <p className="text-xs text-luna-text-dim">
                {formatDateEs(prediction.nextPeriodStart)}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* CTA if not logged in */}
      {!user && !loading && (
        <motion.div
          className="w-full text-center mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <p className="text-xs text-luna-text-dim mb-3">Estás viendo datos de demostración</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="px-6 py-3 rounded-2xl bg-linear-to-r from-phase-luteal to-phase-follicular text-white text-sm font-semibold shadow-lg shadow-phase-luteal/20 hover:shadow-phase-luteal/40 transition-shadow"
          >
            Comenzar mi viaje lunar ✨
          </button>
        </motion.div>
      )}
    </div>
  );
}
