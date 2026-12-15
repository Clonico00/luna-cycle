import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Configuración — Lunara',
  description: 'Configura tu perfil y ajustes del ciclo menstrual.',
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
