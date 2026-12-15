import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Welcome from '@/components/Welcome';
import WelcomeTour, { TOUR_STORAGE_KEY } from '@/components/WelcomeTour';

describe('Welcome', () => {
  it('offers a way in and mentions the brand', () => {
    render(<Welcome />);
    expect(screen.getByRole('heading', { level: 1, name: 'Lunara' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Empezar' })).toHaveAttribute('href', '/auth/login');
  });
});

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

describe('WelcomeTour', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    Object.defineProperty(window, 'localStorage', {
      value: globalThis.localStorage,
      configurable: true,
    });
  });

  it('walks through the steps and remembers it was seen', () => {
    render(<WelcomeTour />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    let guard = 0;
    while (!screen.queryByRole('button', { name: '¡Empezar!' }) && guard++ < 10) {
      fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    }
    fireEvent.click(screen.getByRole('button', { name: '¡Empezar!' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('1');
  });

  it('can be skipped at any step', () => {
    render(<WelcomeTour />);
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    fireEvent.click(screen.getByRole('button', { name: 'Saltar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('1');
  });

  it('does not show again once seen', () => {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    render(<WelcomeTour />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
