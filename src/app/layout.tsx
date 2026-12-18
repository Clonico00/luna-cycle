import type { Metadata, Viewport } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';
import { UserProvider } from '@/context/UserContext';
import { APP_URL } from '@/lib/brand';
import BottomNav from '@/components/BottomNav';
import AppHeader from '@/components/AppHeader';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import GuidedTour from '@/components/GuidedTour';
import AppLock from '@/components/AppLock';
import ThemeSync from '@/components/ThemeSync';
import { THEME_INIT_SCRIPT } from '@/lib/theme';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  weight: ['300', '400'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: 'Lunara',
    title: 'Lunara — Tu ciclo, en sintonía con la luna',
    description: 'Sigue tu ciclo con las fases de la luna. Sencilla, clara y sin ruido.',
  },
  twitter: { card: 'summary_large_image' },
  title: 'Lunara — Tu ciclo, en sintonía con la luna',
  description: 'Sigue tu ciclo menstrual con las fases de la luna. Sencilla, clara y sin ruido.',
  manifest: '/manifest.json',
  icons: {
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Lunara',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  themeColor: '#FCFBF9',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="light"
      className={`${inter.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ServiceWorkerRegister />
        <ThemeSync />
        <UserProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-100 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-luna-primary focus:text-luna-on-primary focus:text-sm"
          >
            Saltar al contenido
          </a>
          <AppHeader />
          <main
            id="main-content"
            className="relative z-10 min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))]"
          >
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
