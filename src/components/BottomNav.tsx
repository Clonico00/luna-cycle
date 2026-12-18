/**
 * @module BottomNav
 *
 * Fixed bottom bar with three text tabs: Hoy, Fases and Calendario.
 *
 * Hides automatically on `/auth/*`, `/onboarding`, `/privacy` and the public
 * partner page, and for signed-out visitors. The daily log and settings are
 * reached from Hoy, the calendar and the header.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';

const NAV_ITEMS = [
  { href: '/', label: 'Hoy' },
  { href: '/phases', label: 'Fases' },
  { href: '/calendar', label: 'Calendario' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user, loading } = useUser();

  // No nav on auth, onboarding, privacy, or for signed-out visitors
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
    <nav
      data-tour="nav"
      className="fixed bottom-0 left-0 right-0 z-50 bg-luna-bg border-t border-luna-line"
      role="navigation"
      aria-label="Navegación principal"
    >
      <div className="max-w-lg mx-auto flex px-6">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 h-16 -mt-px flex items-center justify-center text-sm tracking-wide border-t-2 ${
                isActive
                  ? 'border-luna-text text-luna-text font-medium'
                  : 'border-transparent text-luna-text-muted'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      {/* Safe area for mobile */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
