/**
 * @module supabase/server
 *
 * Server-side Supabase client factory for Route Handlers
 * and Server Components.
 *
 * Uses `next/headers` cookies for session management so that
 * Supabase RLS policies work correctly on the server.
 */

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Create a Supabase client for use on the **server** (Route Handlers,
 * Server Components, Middleware).
 *
 * @returns A configured Supabase server client with cookie-based auth.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component — can't set cookies, handled by middleware
          }
        },
      },
    },
  );
}
