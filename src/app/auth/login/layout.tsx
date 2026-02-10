import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Iniciar sesión — Luna Cycle',
  description: 'Accede a tu cuenta de Luna Cycle con tu email.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
