import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

/** The Supabase project the browser talks to (REST, auth and realtime). */
function supabaseSources(): string[] {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return [];
  try {
    const { host } = new URL(raw);
    return [`https://${host}`, `wss://${host}`, ...(isDev ? [raw] : [])];
  } catch {
    return [];
  }
}

/**
 * Content Security Policy. Next.js and the theme script need inline scripts,
 * so `script-src` allows 'unsafe-inline'; everything else is locked down.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${["'self'", ...supabaseSources()].join(' ')}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Framing is only blocked in production so local layout tests can use iframes.
  ...(isDev ? [] : ["frame-ancestors 'none'", 'upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  ...(isDev ? [] : [{ key: 'X-Frame-Options', value: 'DENY' }]),
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
