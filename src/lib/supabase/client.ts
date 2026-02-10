/**
 * @module supabase/client
 *
 * Browser-side Supabase client factory.
 *
 * Returns a `@supabase/ssr` browser client configured from
 * `NEXT_PUBLIC_SUPABASE_*` environment variables.
 *
 * When the env vars are **missing** (local dev without Supabase)
 * a placeholder client is returned so the app boots with demo data.
 */

import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Create a Supabase client for use in **browser** (Client Components).
 *
 * @returns A configured Supabase browser client.
 */
export function createClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a mock-like client that won't crash the app
    // In development without Supabase, the app works with demo data
    return createBrowserClient(
      'https://placeholder.supabase.co',
      'placeholder-key',
    );
  }
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
