/**
 * @module UserContext
 *
 * Global authentication & profile context.
 *
 * `UserProvider` wraps the app in `layout.tsx` and exposes:
 * - `user` – the current {@link UserProfile} (or `null`).
 * - `loading` – `true` while the initial session is being resolved.
 * - `signInWithEmail` – trigger a Supabase magic-link OTP.
 * - `signOut` – destroy the session.
 * - `updateProfile` – partial update to the user’s profile.
 * - `completeOnboarding` – persist onboarding data and flag.
 *
 * Consuming components use the {@link useUser} hook which throws
 * if called outside the provider (fail-fast pattern).
 */

'use client';

import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile, OnboardingData } from '@/types';
import { mapProfileRow, ProfileRow } from '@/lib/mappers';

export interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  signInWithEmail: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: OnboardingData) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Singleton — avoid re-creating the client on every render
  const supabaseRef = useRef(createClient());
  const supabase = supabaseRef.current;

  useEffect(() => {
    const getUser = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profileError) {
            console.error('Error fetching profile:', profileError.message);
            setError('No se pudo cargar tu perfil.');
          } else if (profile) {
            setUser(mapProfileRow(profile as unknown as ProfileRow));
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error desconocido';
        console.error('Error loading user:', message);
        setError('Error al conectar con el servidor.');
      } finally {
        setLoading(false);
      }
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile on sign in:', profileError.message);
          setError('No se pudo cargar tu perfil.');
        } else if (profile) {
          setUser(mapProfileRow(profile as unknown as ProfileRow));
          setError(null);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setError(null);
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithEmail = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;

    const updates: Record<string, unknown> = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.averageCycleLength !== undefined)
      updates.average_cycle_length = data.averageCycleLength;
    if (data.averagePeriodLength !== undefined)
      updates.average_period_length = data.averagePeriodLength;
    if (data.lastPeriodStart !== undefined) updates.last_period_start = data.lastPeriodStart;
    if (data.onboardingCompleted !== undefined)
      updates.onboarding_completed = data.onboardingCompleted;

    const { error: updateError } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (updateError) {
      console.error('Error updating profile:', updateError.message);
      setError('No se pudieron guardar los cambios.');
      return;
    }

    setUser((prev) => (prev ? { ...prev, ...data } : null));
    setError(null);
  };

  const completeOnboarding = async (data: OnboardingData) => {
    if (!user) return;

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        name: data.name,
        average_cycle_length: data.averageCycleLength,
        average_period_length: data.averagePeriodLength,
        last_period_start: data.lastPeriodStart,
        onboarding_completed: true,
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error completing onboarding:', updateError.message);
      setError('No se pudo completar el onboarding.');
      return;
    }

    setUser((prev) =>
      prev
        ? {
            ...prev,
            name: data.name,
            averageCycleLength: data.averageCycleLength,
            averagePeriodLength: data.averagePeriodLength,
            lastPeriodStart: data.lastPeriodStart,
            onboardingCompleted: true,
          }
        : null,
    );
    setError(null);
  };

  return (
    <UserContext.Provider
      value={{ user, loading, error, signInWithEmail, signOut, updateProfile, completeOnboarding }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
