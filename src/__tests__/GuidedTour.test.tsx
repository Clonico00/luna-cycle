import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import GuidedTour, {
  TOUR_STEPS,
  TOUR_STORAGE_KEY,
  placeCard,
  stepsFor,
} from '@/components/GuidedTour';

const push = vi.fn();
let pathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push }),
}));

vi.mock('@/context/UserContext', () => ({
  useUser: () => ({ user: { id: 'u1', onboardingCompleted: true } }),
}));

// Node's experimental localStorage can shadow jsdom's, so use an in-memory one.
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

beforeEach(() => {
  push.mockClear();
  pathname = '/';
  const storage = memoryStorage();
  vi.stubGlobal('localStorage', storage);
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
});

describe('GuidedTour', () => {
  it('starts with the welcome step and can be skipped at any time', () => {
    render(<GuidedTour />);
    expect(screen.getByText(`Paso 1 de ${TOUR_STEPS.length}`)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    fireEvent.click(screen.getByRole('button', { name: 'Saltar visita' }));

    expect(screen.queryByTestId('guided-tour')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('1');
  });

  it('does not show once it has been seen', () => {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    render(<GuidedTour />);
    expect(screen.queryByTestId('guided-tour')).not.toBeInTheDocument();
  });

  it('spotlights the real element of the step', async () => {
    const target = document.createElement('div');
    target.setAttribute('data-tour', 'moon');
    target.scrollIntoView = vi.fn();
    target.getBoundingClientRect = () =>
      ({ top: 120, left: 40, width: 200, height: 200, bottom: 320, right: 240 }) as DOMRect;
    document.body.appendChild(target);

    render(<GuidedTour />);
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(screen.getByText('Tu luna de hoy')).toBeInTheDocument();
    const spot = document.querySelector<HTMLElement>('[aria-hidden="true"].rounded-2xl');
    expect(spot).not.toBeNull();
    expect(spot!.style.top).toBe('112px'); // 120 - padding 8
    target.remove();
  });

  it('is short and stays on the home screen', () => {
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(6);
    expect(TOUR_STEPS.every((st) => st.route === '/')).toBe(true);
    render(<GuidedTour />);
    for (let i = 0; i < TOUR_STEPS.length - 1; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    }
    expect(push).not.toHaveBeenCalled();
  });

  it('finishes on the last step', () => {
    render(<GuidedTour />);
    for (let i = 0; i < TOUR_STEPS.length - 1; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    }
    fireEvent.click(screen.getByRole('button', { name: '¡Empezar!' }));
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('1');
  });
});

describe('placeCard', () => {
  const vh = 800;

  it('puts the card below a target near the top', () => {
    expect(placeCard({ top: 100, height: 100 }, vh)).toBe(100 + 100 + 8 + 12);
  });

  it('puts the card above a target near the bottom', () => {
    const top = placeCard({ top: 600, height: 60 }, vh);
    expect(top + 210).toBeLessThanOrEqual(600 - 8);
  });

  it('never lets the card overlap the bottom navigation bar', () => {
    for (const rect of [null, { top: 50, height: 700 }, { top: 300, height: 80 }]) {
      expect(placeCard(rect, vh) + 210).toBeLessThanOrEqual(vh - 88);
    }
  });
});

describe('install tip', () => {
  it('is part of the tour only when the app is not installed', () => {
    expect(stepsFor(false).some((s) => /pantalla de inicio/.test(s.title))).toBe(true);
    expect(stepsFor(true).some((s) => /pantalla de inicio/.test(s.title))).toBe(false);
    expect(stepsFor(true)).toHaveLength(stepsFor(false).length - 1);
  });
});
