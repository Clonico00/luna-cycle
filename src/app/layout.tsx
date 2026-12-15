import type { Metadata, Viewport } from 'next';
import './globals.css';
import { UserProvider } from '@/context/UserContext';
import BottomNav from '@/components/BottomNav';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import PhaseTheme from '@/components/PhaseTheme';
import GuidedTour from '@/components/GuidedTour';
import AppLock from '@/components/AppLock';
import ThemeSync from '@/components/ThemeSync';
import { THEME_INIT_SCRIPT } from '@/lib/theme';

export const metadata: Metadata = {
  title: 'Lunara — Tu ciclo, en sintonía con la luna',
  description:
    'Sigue tu ciclo menstrual con la metáfora de las fases lunares. Intuitiva, hermosa y empoderante.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Lunara',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F0A1A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ServiceWorkerRegister />
        <ThemeSync />
        <UserProvider>
          <PhaseTheme />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-100 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-phase-luteal focus:text-white focus:text-sm"
          >
            Saltar al contenido
          </a>
          <main id="main-content" className="relative z-10 min-h-dvh pb-20">
            {children}
          </main>
          <BottomNav />
          <GuidedTour />
          <AppLock />
        </UserProvider>
      </body>
    </html>
  );
}
