'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PeriodQuickAction from '@/components/PeriodQuickAction';
import Welcome from '@/components/Welcome';
import InstallHint from '@/components/InstallHint';
import WeekStrip from '@/components/WeekStrip';
import CycleBar from '@/components/CycleBar';
import { useUser } from '@/context/UserContext';
import { calculatePrediction, formatDateEs, todayISO } from '@/lib/cycle-engine';
import { PHASES, DEMO_LAST_PERIOD, DEMO_CYCLE_LENGTH, DEMO_PERIOD_LENGTH } from '@/lib/constants';

const LABEL = 'text-xs uppercase tracking-[0.14em] text-luna-text-muted';

export default function HomePage() {
  const { user, loading } = useUser();
  const router = useRouter();
  // False on the server and during hydration, true afterwards: "today" only exists in the browser.
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Use real data if logged in, demo data otherwise
  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEMO_CYCLE_LENGTH;
  const periodLength = user?.averagePeriodLength ?? DEMO_PERIOD_LENGTH;

  const prediction = useMemo(
    () => (isClient ? calculatePrediction(lastPeriodStart, cycleLength, periodLength) : null),
    [isClient, lastPeriodStart, cycleLength, periodLength],
  );
  const today = isClient ? todayISO() : null;

  const phaseInfo = prediction ? PHASES[prediction.currentPhase] : null;

  // Redirect to onboarding if needed
  useEffect(() => {
    if (!loading && user && !user.onboardingCompleted) {
      router.push('/onboarding');
    }
  }, [loading, user, router]);

  // Signed-out visitors see the landing page, not the app
  if (!loading && !user) return <Welcome />;

  // Show a quiet placeholder until the client-side prediction is ready
  if (!prediction || !phaseInfo || !today) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-6">
        <p className="text-sm text-luna-text-muted">Cargando…</p>
      </div>
    );
  }

  const days = prediction.daysUntilNextPeriod;

  return (
    <div className="max-w-lg mx-auto px-6 pt-4 flex flex-col min-h-[calc(100dvh-10rem-env(safe-area-inset-bottom))]">
      {user && <InstallHint />}

      <div className="pt-2">
        <WeekStrip today={today} />
      </div>

      <div data-tour="day" className="mt-9 flex flex-wrap justify-between gap-x-6 gap-y-6">
        <div>
          <p className={LABEL}>Día del ciclo</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-serif font-light text-[112px] leading-none">
              {prediction.currentDay}
            </span>
            <span className="text-sm text-luna-text-muted">de {cycleLength}</span>
          </p>
        </div>
        <div className="min-w-36 pt-0.5">
          <p className={LABEL}>Fase</p>
          <p className="font-serif font-light text-3xl leading-tight mt-1.5">{phaseInfo.label}</p>
          <p className="mt-3.5 text-[15px] font-medium text-phase-menstrual">
            {days > 0
              ? `Periodo en ${days} ${days === 1 ? 'día' : 'días'}`
              : 'El periodo podría llegar hoy'}
          </p>
          <p className="mt-1 text-sm text-luna-text-muted">
            {formatDateEs(prediction.nextPeriodStart, "EEEE d 'de' MMMM")}
          </p>
        </div>
      </div>

      <div className="mt-9">
        <CycleBar
          cycleLength={cycleLength}
          periodLength={periodLength}
          currentDay={prediction.currentDay}
        />
      </div>

      <div className="flex-1 min-h-8" />

      <div className="pb-2">
        <PeriodQuickAction
          trailing={
            <Link
              href="/log"
              className="min-h-11 inline-flex items-center text-sm text-luna-text-muted"
            >
              Anotar cómo te sientes
            </Link>
          }
        />
      </div>
    </div>
  );
}
