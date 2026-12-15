'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { APP_NAME } from '@/lib/brand';

/** Below this viewport height the tour drops the spotlight. */
const COMPACT_HEIGHT = 600;

export const TOUR_STORAGE_KEY = 'lunara-tour-v2';
export const TOUR_START_EVENT = 'lunara:start-tour';

export interface TourStep {
  route: string;
  /** Value of the `data-tour` attribute to spotlight. Omit for a centred card. */
  target?: string;
  title: string;
  text: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    route: '/',
    title: `Bienvenida a ${APP_NAME}`,
    text: 'Una app sencilla: tu ciclo contado como las fases de la luna. Te lo enseño en medio minuto.',
  },
  {
    route: '/',
    target: 'moon',
    title: 'Tu luna de hoy',
    text: 'Cambia de forma según la fase en la que estás, y debajo ves cuánto falta para tu próximo periodo.',
  },
  {
    route: '/',
    target: 'period',
    title: 'Tu periodo, en un toque',
    text: 'Cuando te llegue, pulsa "Mi periodo empezó hoy". Si se te pasó, elige otro día. Las predicciones se ajustan a ti.',
  },
  {
    route: '/',
    target: 'nav',
    title: 'Todo lo demás',
    text: 'En Registro anotas cómo te sientes, en Calendario ves y corriges tus días, y en Perfil activas los avisos.',
  },
  {
    route: '/',
    title: 'Ponla en tu pantalla de inicio',
    text: 'En iPhone: abre Lunara en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio». En Android: menú ⋮ y «Instalar app». Así se abre a pantalla completa y puedes recibir avisos.',
  },
  {
    route: '/',
    title: '¡Todo listo!',
    text: 'Puedes repetir esta visita cuando quieras desde Perfil.',
  },
];

/** Title of the step that is skipped when the app is already installed. */
const INSTALL_STEP_TITLE = 'Ponla en tu pantalla de inicio';

function isInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches)
  );
}

/** Steps to show on this device (no install tip if already installed). */
export function stepsFor(installed: boolean): TourStep[] {
  return installed ? TOUR_STEPS.filter((st) => st.title !== INSTALL_STEP_TITLE) : TOUR_STEPS;
}

const SPOT_PADDING = 8;
const CARD_HEIGHT = 210;
/** Space reserved for the bottom navigation bar. */
const NAV_SAFE = 88;

function readSeen(): boolean {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}

interface Measured {
  index: number;
  rect: { top: number; left: number; width: number; height: number } | null;
}

/** Where to put the card so it never covers the spotlight or the nav bar. */
export function placeCard(
  rect: { top: number; height: number } | null,
  viewportHeight: number,
  cardHeight = CARD_HEIGHT,
): number {
  const maxTop = viewportHeight - NAV_SAFE - cardHeight;
  if (!rect) return Math.max(16, Math.min(maxTop, (viewportHeight - cardHeight) / 2));

  const below = rect.top + rect.height + SPOT_PADDING + 12;
  const above = rect.top - SPOT_PADDING - 12 - cardHeight;
  const fitsBelow = below <= maxTop;
  const fitsAbove = above >= 16;
  if (fitsBelow) return below;
  if (fitsAbove) return above;
  // Tall target: pin the card to the free edge nearest to it.
  return Math.max(16, maxTop);
}

export default function GuidedTour() {
  const { user } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const [seen, setSeen] = useState(readSeen);
  const [index, setIndex] = useState(0);
  const [measured, setMeasured] = useState<Measured | null>(null);

  const eligible =
    !!user?.onboardingCompleted &&
    !pathname.startsWith('/auth') &&
    !pathname.startsWith('/onboarding') &&
    !pathname.startsWith('/privacy') &&
    !pathname.startsWith('/p/');
  const active = eligible && !seen;
  const [steps] = useState(() => stepsFor(isInstalled()));
  const step = steps[index];

  // Allow Settings to restart the tour.
  useEffect(() => {
    const start = () => {
      setIndex(0);
      setMeasured(null);
      setSeen(false);
    };
    window.addEventListener(TOUR_START_EVENT, start);
    return () => window.removeEventListener(TOUR_START_EVENT, start);
  }, []);

  // Go to the screen the current step belongs to.
  useEffect(() => {
    if (active && pathname !== step.route) router.push(step.route);
  }, [active, pathname, step.route, router]);

  // Find the real element and keep the spotlight on it.
  useEffect(() => {
    if (!active || pathname !== step.route) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;

    const measure = (scroll: boolean) => {
      if (cancelled) return;
      if (!step.target) {
        setMeasured({ index, rect: null });
        return;
      }
      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      if (!el) {
        if (tries++ < 50) timer = setTimeout(() => measure(scroll), 100);
        else setMeasured({ index, rect: null });
        return;
      }
      if (scroll && step.target !== 'nav') {
        const tall = el.getBoundingClientRect().height > window.innerHeight * 0.55;
        el.scrollIntoView({ block: tall ? 'start' : 'center' });
      }
      const r = el.getBoundingClientRect();
      setMeasured({ index, rect: { top: r.top, left: r.left, width: r.width, height: r.height } });
    };

    timer = setTimeout(() => measure(true), 0);
    const refresh = () => measure(false);
    window.addEventListener('resize', refresh);
    window.addEventListener('scroll', refresh, true);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('scroll', refresh, true);
    };
  }, [active, pathname, step.route, step.target, index]);

  if (!active) return null;

  const finish = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      /* storage unavailable: the tour may show again, which is harmless */
    }
    setSeen(true);
    if (pathname !== '/') router.push('/');
  };

  const isLast = index === steps.length - 1;
  const ready = measured?.index === index && pathname === step.route;
  // On short screens (small phones, landscape) the card and the spotlight cannot
  // both fit, so the page is simply dimmed and the card stays fully visible.
  const compact = typeof window !== 'undefined' && window.innerHeight < COMPACT_HEIGHT;
  const rect = ready && !compact ? measured.rect : null;
  const viewportHeight = typeof window === 'undefined' ? 700 : window.innerHeight;
  const viewportWidth = typeof window === 'undefined' ? 400 : window.innerWidth;
  const cardWidth = Math.min(360, viewportWidth - 32);
  const cardTop = compact ? 8 : placeCard(rect, viewportHeight);
  const cardLeft = (viewportWidth - cardWidth) / 2;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visita guiada"
      className="fixed inset-0 z-[70]"
      data-testid="guided-tour"
    >
      {/* Blocks interaction with the page and dims it (or dims around the spotlight). */}
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-2xl pointer-events-none transition-all duration-300"
          style={{
            top: rect.top - SPOT_PADDING,
            left: rect.left - SPOT_PADDING,
            width: rect.width + SPOT_PADDING * 2,
            height: rect.height + SPOT_PADDING * 2,
            boxShadow: '0 0 0 9999px rgba(8, 4, 16, 0.8)',
            outline: '2px solid rgba(245, 200, 66, 0.7)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-black/80" />
      )}
      <div className="absolute inset-0" aria-hidden="true" />

      <button
        type="button"
        onClick={finish}
        className="fixed top-4 right-4 z-[71] px-3 py-1.5 rounded-full text-xs text-luna-text bg-luna-surface/90 border border-luna-border"
      >
        Saltar visita
      </button>

      <div
        className="fixed z-[71] rounded-3xl p-5 bg-luna-surface border border-luna-border shadow-2xl"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          minHeight: compact ? undefined : CARD_HEIGHT - 40,
          maxHeight: viewportHeight - cardTop - 8,
          overflowY: 'auto',
        }}
      >
        <p className="text-[10px] uppercase tracking-wider text-luna-text-dim">
          Paso {index + 1} de {steps.length}
        </p>
        <h2 className="text-base font-bold text-luna-text mt-1">{step.title}</h2>
        <p className="text-sm text-luna-text-muted leading-relaxed mt-2">{step.text}</p>

        <div className="flex gap-3 mt-4">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              className="flex-1 py-2.5 rounded-2xl text-sm text-luna-text-muted border border-luna-border"
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            onClick={isLast ? finish : () => setIndex(index + 1)}
            className="flex-1 py-2.5 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
          >
            {isLast ? '¡Empezar!' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
