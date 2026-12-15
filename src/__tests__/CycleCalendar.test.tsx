import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import CycleCalendar from '@/components/CycleCalendar';

const now = new Date();
const monthKey = format(now, 'yyyy-MM');
const baseProps = { lastPeriodStart: `${monthKey}-01`, cycleLength: 28, periodLength: 5 };

describe('CycleCalendar logged days', () => {
  it('marks only the days that have a log', () => {
    render(<CycleCalendar {...baseProps} loggedDates={[`${monthKey}-10`]} />);

    const logged = screen.getAllByRole('button', { name: /con registro/i });
    expect(logged).toHaveLength(1);
    expect(logged[0]).toHaveAttribute('aria-label', expect.stringMatching(/^10 de /));
  });

  it('shows no markers when there are no logs', () => {
    render(<CycleCalendar {...baseProps} />);
    expect(screen.queryAllByRole('button', { name: /con registro/i })).toHaveLength(0);
  });

  it('reports the visible month range on mount', () => {
    const onMonthChange = vi.fn();
    render(<CycleCalendar {...baseProps} onMonthChange={onMonthChange} />);

    expect(onMonthChange).toHaveBeenCalledWith(
      format(startOfMonth(now), 'yyyy-MM-dd'),
      format(endOfMonth(now), 'yyyy-MM-dd'),
    );
  });
});
