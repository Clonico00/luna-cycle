'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import MoonOrb from '@/components/MoonOrb';
import PeriodQuickAction from '@/components/PeriodQuickAction';
import Welcome from '@/components/Welcome';
import InstallHint from '@/components/InstallHint';
import { useUser } from '@/context/UserContext';
import { calculatePrediction, formatDateEs } from '@/lib/cycle-engine';
import { PHASES, DEMO_LAST_PERIOD, DEMO_CYCLE_LENGTH, DEMO_PERIOD_LENGTH } from '@/lib/constants';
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
          {user ? `Hola, ${user.name} ✨` : 'Tu ciclo, en sintonía con la luna ✨'}
        </p>
      </motion.div>

      {/* Moon Orb */}
      <motion.div
        data-tour="moon"
        className="my-6"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="max-[300px]:-my-7 max-[300px]:scale-[0.8]">
          <MoonOrb
            phase={prediction.currentPhase}
            progress={prediction.cycleProgress}
            currentDay={prediction.currentDay}
            cycleLength={cycleLength}
          />
        </div>
      </motion.div>

      {/* Phase name and the one number that matters */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-xl font-bold" style={{ color: phaseInfo.color }}>
          {phaseInfo.name}
        </h2>
        <p className="text-sm text-luna-text-muted mt-2">
          {prediction.daysUntilNextPeriod > 0
            ? `Tu próximo periodo llega en ${prediction.daysUntilNextPeriod} ${
                prediction.daysUntilNextPeriod === 1 ? 'día' : 'días'
              }`
            : 'Tu periodo podría comenzar hoy'}
        </p>
        <p className="text-xs text-luna-text-dim mt-1">
          {formatDateEs(prediction.nextPeriodStart)}
        </p>
      </motion.div>

      <PeriodQuickAction />
    </div>
  );
}
