import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Onboarding — Lunara',
  description: 'Configura tu perfil para comenzar a usar Lunara.',
};

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
