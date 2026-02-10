import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Calendario — Luna Cycle',
  description: 'Visualiza tus fases del ciclo y predicciones en el calendario.',
};

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
