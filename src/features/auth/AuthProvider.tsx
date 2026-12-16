import type { Session } from '@supabase/supabase-js';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { env } from '../../config/env';
import { supabase } from '../../data/supabaseClient';
import { AuthContext, type AuthState } from './authContext';
import { authErrorMessage } from './authErrors';

const AUTH_PARAMS = ['code', 'error', 'error_code', 'error_description', 'type'];

/**
 * Lit l'erreur éventuelle laissée par un lien de connexion (?error=… ou #error=…)
 * puis retire de l'adresse tout paramètre de connexion, pour qu'il ne reste ni
 * dans l'historique ni dans un lien partagé.
 */
function takeLinkError(): string | null {
  if (typeof window === 'undefined') return null;
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.startsWith('#') && url.hash.includes('=') ? url.hash.slice(1) : '');
  const description = url.searchParams.get('error_description') ?? hash.get('error_description');
  const code = url.searchParams.get('error_code') ?? hash.get('error_code');
  return description || code ? authErrorMessage({ message: description ?? '', code: code ?? '' }) : null;
}

function cleanAuthParams() {
  const url = new URL(window.location.href);
  let changed = false;
  for (const p of AUTH_PARAMS) {
    if (url.searchParams.has(p)) {
      url.searchParams.delete(p);
      changed = true;
    }
  }
  if (url.hash.includes('error=') || url.hash.includes('access_token=')) {
    url.hash = '';
    changed = true;
  }
  if (changed) window.history.replaceState(window.history.state, '', url.toString());
}

/** Fournit la session Supabase : connexion par code (ou lien) reçu par e-mail. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [linkError, setLinkError] = useState<string | null>(() => takeLinkError());

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    // getSession attend l'échange du code d'un lien de connexion (PKCE) s'il y en a un.
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setLinkError(authErrorMessage(error));
        setSession(data.session);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        cleanAuthParams();
      });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      enabled: Boolean(supabase),
      loading,
      userId: session?.user.id ?? null,
      email: session?.user.email ?? null,
      linkError,
      dismissLinkError: () => setLinkError(null),
      async requestCode(email) {
        if (!supabase) throw new Error('Synchronisation non configurée');
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim().toLowerCase(),
          options: { emailRedirectTo: env.siteUrl || window.location.origin, shouldCreateUser: true },
        });
        if (error) throw new Error(authErrorMessage(error));
      },
      async verifyCode(email, code) {
        if (!supabase) throw new Error('Synchronisation non configurée');
        const { error } = await supabase.auth.verifyOtp({
          email: email.trim().toLowerCase(),
          token: code.replace(/\s+/g, ''),
          type: 'email',
        });
        if (error) throw new Error(authErrorMessage(error));
        setLinkError(null);
      },
      async signOut(scope = 'local') {
        if (!supabase) return;
        const { error } = await supabase.auth.signOut({ scope });
        // Hors ligne, la session locale est fermée malgré l'échec côté serveur.
        if (error && scope === 'global') throw new Error(authErrorMessage(error));
      },
      async deleteAccount() {
        if (!supabase) throw new Error('Synchronisation non configurée');
        const { error } = await supabase.rpc('delete_my_account');
        if (error) throw new Error(authErrorMessage(error));
        await supabase.auth.signOut({ scope: 'local' });
      },
    }),
    [session, loading, linkError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
