import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Iniciar sesión — Lunara',
  description: 'Accede a tu cuenta de Lunara con tu email.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
