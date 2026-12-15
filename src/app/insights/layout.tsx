import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Insights — Lunara',
  description:
    'Consejos personalizados de alimentación, ejercicio y bienestar según tu fase del ciclo.',
};

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
