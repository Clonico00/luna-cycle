'use client';

import { useEffect } from 'react';
import { applyTheme, readThemePreference } from '@/lib/theme';

/** Keeps the theme in step with the system setting while preference is "system". */
export default function ThemeSync() {
  useEffect(() => {
    applyTheme(readThemePreference());
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => {
      if (readThemePreference() === 'system') applyTheme('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return null;
}
