import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PhaseCard from '@/components/PhaseCard';

const MOTION_KEYS_TO_STRIP = ['whileHover', 'whileTap', 'layoutId'];

function stripMotionProps(props: Record<string, unknown>) {
  const filtered = { ...props };
  for (const key of MOTION_KEYS_TO_STRIP) delete filtered[key];
  return filtered;
}

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      return (
        <div {...(stripMotionProps(props) as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
      );
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      return (
        <button {...(stripMotionProps(props) as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
          {children}
        </button>
      );
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => children,
}));

describe('PhaseCard', () => {
  it('renders phase name and season', () => {
    render(<PhaseCard phase="menstrual" />);
    expect(screen.getByText('Luna Nueva')).toBeInTheDocument();
    expect(screen.getByText('Invierno Interior')).toBeInTheDocument();
  });

  it('renders phase emoji', () => {
    render(<PhaseCard phase="ovulation" />);
    expect(screen.getByText('🌕')).toBeInTheDocument();
  });

  it('renders description in full mode', () => {
    render(<PhaseCard phase="follicular" />);
    expect(screen.getByText(/Tu energía comienza a despertar/)).toBeInTheDocument();
  });

  it('renders compact version', () => {
    render(<PhaseCard phase="luteal" compact />);
    expect(screen.getByText('Luna Menguante')).toBeInTheDocument();
    expect(screen.getByText('Otoño Interior')).toBeInTheDocument();
  });

  it('renders all four phases without errors', () => {
    const phases = ['menstrual', 'follicular', 'ovulation', 'luteal'] as const;
    for (const phase of phases) {
      const { unmount } = render(<PhaseCard phase={phase} />);
      unmount();
    }
  });
});
