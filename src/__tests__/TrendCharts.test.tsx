import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import TrendCharts from '@/components/TrendCharts';
import { DayLog } from '@/types';

const logs: DayLog[] = [
  ['2026-01-01', 2, ['tired'], ['cramps']],
  ['2026-01-02', 3, ['tired'], ['cramps', 'headache']],
  ['2026-01-08', 5, ['happy'], []],
].map(([date, energy, moods, symptoms]) => ({
  id: date as string,
  userId: 'u1',
  date: date as string,
  flow: 'none',
  moods: moods as DayLog['moods'],
  symptoms: symptoms as DayLog['symptoms'],
  energy: energy as DayLog['energy'],
  notes: '',
  createdAt: '',
  updatedAt: '',
}));

let currentLogs: DayLog[] = logs;

vi.mock('@/context/UserContext', () => ({
  useUser: () => ({
    user: {
      id: 'u1',
      lastPeriodStart: '2026-01-01',
      averageCycleLength: 28,
      averagePeriodLength: 5,
    },
  }),
}));

vi.mock('@/hooks/useDayLog', () => {
  const fetchLogsForRange = () => Promise.resolve(currentLogs);
  return { useDayLog: () => ({ fetchLogsForRange }) };
});

describe('TrendCharts', () => {
  it('renders phase energy, symptoms and moods from the logs', async () => {
    currentLogs = logs;
    render(<TrendCharts />);

    expect(await screen.findByText(/3 registros/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Nueva: 2\.5/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Creciente: 5\.0/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Dolor de cabeza|Calambres/ })).toBeInTheDocument();
  });

  it('asks for more logs when there are too few', async () => {
    currentLogs = logs.slice(0, 1);
    render(<TrendCharts />);

    expect(await screen.findByText(/Registra al menos 3 días/)).toBeInTheDocument();
  });
});
