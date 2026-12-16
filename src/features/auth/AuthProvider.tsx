import type { Session } from '@supabase/supabase-js';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { env } from '../../config/env';
import { supabase } from '../../data/supabaseClient';
import { AuthContext, type AuthState } from './authContext';

/** Fournit la session Supabase (connexion par lien e-mail). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      enabled: Boolean(supabase),
      loading,
      userId: session?.user.id ?? null,
      email: session?.user.email ?? null,
      async signInWithEmail(email: string) {
        if (!supabase) throw new Error('Synchronisation non configurée');
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: env.siteUrl || window.location.origin },
        });
        if (error) throw error;
      },
      async signOut() {
        await supabase?.auth.signOut();
      },
    }),
    [session, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
