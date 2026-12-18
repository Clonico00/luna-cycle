/**
 * @module AppHeader
 *
 * Thin top bar for signed-in pages: the app name and a link to Ajustes.
 * Hidden on auth, onboarding, privacy and the public partner page.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { APP_NAME } from '@/lib/brand';

const LABEL = 'text-xs uppercase tracking-[0.14em] text-luna-text-muted';

export default function AppHeader() {
  const pathname = usePathname();
  const { user, loading } = useUser();

  if (
    pathname.startsWith('/auth') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/privacy') ||
    pathname.startsWith('/p/') ||
    (!loading && !user)
  ) {
    return null;
  }

  return (
    <header className="relative z-10 max-w-lg mx-auto px-6 pt-6">
      <div className="h-11 flex items-center justify-between border-b border-luna-line pb-3">
        <Link href="/" className={`${LABEL} min-h-11 inline-flex items-center`}>
          {APP_NAME}
        </Link>
        {pathname !== '/settings' && (
          <Link href="/settings" className={`${LABEL} min-h-11 inline-flex items-center`}>
            Ajustes
          </Link>
        )}
      </div>
    </header>
  );
}
