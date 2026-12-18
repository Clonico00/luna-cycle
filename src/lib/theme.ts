/**
 * @module theme
 *
 * Light / dark / system theme. The preference lives in localStorage; the
 * resolved theme is written to `<html data-theme>` (styles in globals.css).
 */

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

/** Light is the default; carbon (dark) and automatic are opt-in. */
export const DEFAULT_THEME: ThemePreference = 'light';

export const THEME_STORAGE_KEY = 'lunara-theme';
export const THEME_COLORS: Record<ResolvedTheme, string> = {
  dark: '#282623',
  light: '#FCFBF9',
};

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function readThemePreference(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function resolveTheme(pref: ThemePreference, systemPrefersLight: boolean): ResolvedTheme {
  if (pref === 'system') return systemPrefersLight ? 'light' : 'dark';
  return pref;
}

function systemPrefersLight(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: light)').matches
    : false;
}

/** Apply a preference to the document (and the browser UI colour). */
export function applyTheme(pref: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(pref, systemPrefersLight());
  document.documentElement.setAttribute('data-theme', resolved);
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute('content', THEME_COLORS[resolved]));
  return resolved;
}

export function saveThemePreference(pref: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* ignore */
  }
  applyTheme(pref);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export const THEME_CHANGE_EVENT = 'lunara:theme-change';

export function subscribeThemePreference(listener: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

/**
 * Inline script run before first paint so there is no dark flash for people
 * using the light theme. Keep it tiny and dependency-free.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}');var l=p==='dark'?false:(p==='system'?!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches):true);document.documentElement.setAttribute('data-theme',l?'light':'dark');}catch(e){}})();`;
