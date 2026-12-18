import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PeriodQuickAction from '@/components/PeriodQuickAction';
import { todayISO } from '@/lib/cycle-engine';

const useUserMock = vi.fn();
vi.mock('@/context/UserContext', () => ({ useUser: () => useUserMock() }));

const baseUser = {
  id: 'u1',
  name: 'Luna',
  lastPeriodStart: '2026-01-01',
  averageCycleLength: 28,
  averagePeriodLength: 5,
  onboardingCompleted: true,
};

describe('PeriodQuickAction', () => {
  beforeEach(() => useUserMock.mockReset());

  it('renders nothing in demo mode (no user)', () => {
    useUserMock.mockReturnValue({ user: null, startPeriod: vi.fn() });
    const { container } = render(<PeriodQuickAction />);
    expect(container).toBeEmptyDOMElement();
  });

  it('registers today when tapping the main button', async () => {
    const startPeriod = vi.fn().mockResolvedValue(true);
    useUserMock.mockReturnValue({ user: baseUser, startPeriod });
    render(<PeriodQuickAction />);

    await userEvent.click(screen.getByRole('button', { name: /ha empezado hoy/i }));

    expect(startPeriod).toHaveBeenCalledWith(todayISO());
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/registrado/i));
  });

  it('shows an error when saving fails', async () => {
    const startPeriod = vi.fn().mockResolvedValue(false);
    useUserMock.mockReturnValue({ user: baseUser, startPeriod });
    render(<PeriodQuickAction />);

    await userEvent.click(screen.getByRole('button', { name: /ha empezado hoy/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/no se pudo/i));
  });

  it('disables the button if already registered today', () => {
    useUserMock.mockReturnValue({
      user: { ...baseUser, lastPeriodStart: todayISO() },
      startPeriod: vi.fn(),
    });
    render(<PeriodQuickAction />);
    expect(screen.getByRole('button', { name: /registrado hoy/i })).toBeDisabled();
  });
});
