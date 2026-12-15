import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import AppLock from '@/components/AppLock';
import {
  RELOCK_AFTER_MS,
  createLockConfig,
  isValidPin,
  lockStore,
  saveLockConfig,
  shouldRelock,
  verifyPin,
  LOCK_STORAGE_KEY,
} from '@/lib/app-lock';

vi.mock('@/context/UserContext', () => ({
  useUser: () => ({ signOut: vi.fn() }),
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
  const storage = memoryStorage();
  vi.stubGlobal('localStorage', storage);
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
  lockStore.reset();
});

const press = (digits: string) =>
  digits.split('').forEach((d) => fireEvent.click(screen.getByRole('button', { name: d })));

describe('PIN helpers', () => {
  it('validates 4-digit PINs only', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
  });

  it('verifies the right PIN and rejects a wrong one, without storing the PIN', async () => {
    const config = await createLockConfig('4821');
    expect(await verifyPin('4821', config)).toBe(true);
    expect(await verifyPin('1111', config)).toBe(false);
    expect(JSON.stringify(config)).not.toContain('4821');
  });

  it('relocks only after the app was away long enough', () => {
    expect(shouldRelock(null, 100000)).toBe(false);
    expect(shouldRelock(1000, 1000 + RELOCK_AFTER_MS - 1)).toBe(false);
    expect(shouldRelock(1000, 1000 + RELOCK_AFTER_MS)).toBe(true);
  });
});

describe('AppLock', () => {
  it('does nothing when no lock is configured', () => {
    render(<AppLock />);
    expect(screen.queryByTestId('app-lock')).not.toBeInTheDocument();
  });

  it('asks for the PIN, rejects a wrong one and unlocks with the right one', async () => {
    saveLockConfig(await createLockConfig('2468'));
    expect(window.localStorage.getItem(LOCK_STORAGE_KEY)).not.toBeNull();
    lockStore.lock();

    render(<AppLock />);
    expect(await screen.findByTestId('app-lock')).toBeInTheDocument();

    press('1111');
    expect(await screen.findByText('PIN incorrecto')).toBeInTheDocument();
    expect(screen.getByTestId('app-lock')).toBeInTheDocument();

    press('2468');
    await waitFor(() => expect(screen.queryByTestId('app-lock')).not.toBeInTheDocument());
  });

  it('locks again when the app returns after being in the background', async () => {
    saveLockConfig(await createLockConfig('2468'));
    lockStore.getSnapshot(); // initialise from storage (locked on open)
    lockStore.unlock();
    render(<AppLock />);
    expect(screen.queryByTestId('app-lock')).not.toBeInTheDocument();

    const now = vi.spyOn(Date, 'now');
    const setVisibility = (state: 'hidden' | 'visible') => {
      Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    now.mockReturnValue(1_000);
    act(() => setVisibility('hidden'));
    now.mockReturnValue(1_000 + RELOCK_AFTER_MS + 1);
    act(() => setVisibility('visible'));

    expect(await screen.findByTestId('app-lock')).toBeInTheDocument();
    now.mockRestore();
  });
});
