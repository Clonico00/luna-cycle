/**
 * @module BottomNav
 *
 * Fixed bottom navigation bar rendered on all authenticated pages.
 *
 * Hides automatically on `/auth/*` and `/onboarding` routes.
 * Uses Framer Motion `layoutId` for a smooth active-tab indicator.
 *
 * Navigation items are defined in the local `NAV_ITEMS` array.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUser } from '@/context/UserContext';

const NAV_ITEMS = [
  { href: '/', label: 'Luna', icon: '🌙' },
  { href: '/log', label: 'Registro', icon: '✨' },
  { href: '/calendar', label: 'Calendario', icon: '📅' },
  { href: '/insights', label: 'Insights', icon: '🔮' },
  { href: '/settings', label: 'Perfil', icon: '⚙️' },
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
      className="fixed bottom-0 left-0 right-0 z-50 glass"
      role="navigation"
      aria-label="Navegación principal"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around py-2 px-4">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className="relative flex flex-col items-center gap-0.5 py-1 px-3"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-phase-ovulation"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span
                className={`text-xl transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}
              >
                {item.icon}
              </span>
              <span
                className={`text-[10px] transition-colors duration-200 ${
                  isActive ? 'text-luna-text' : 'text-luna-text-dim'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* Safe area for mobile */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
