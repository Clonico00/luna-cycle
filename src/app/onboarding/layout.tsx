import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Onboarding — Luna Cycle',
  description: 'Configura tu perfil para comenzar a usar Luna Cycle.',
};

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
