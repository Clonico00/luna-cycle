import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Registro diario — Luna Cycle',
  description: 'Registra tu flujo, estado de ánimo, síntomas y energía del día.',
};

export default function LogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
