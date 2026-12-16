import { createContext, useContext } from 'react';

export type SignOutScope = 'local' | 'global';

export interface AuthState {
  /** La synchronisation (Supabase) est-elle configurée ? */
  enabled: boolean;
  loading: boolean;
  userId: string | null;
  email: string | null;
  /** Erreur rapportée par un lien de connexion ouvert (lien expiré…), déjà traduite. */
  linkError: string | null;
  dismissLinkError(): void;
  /** Envoie un e-mail contenant un code (et un lien) de connexion. */
  requestCode(email: string): Promise<void>;
  /** Vérifie le code reçu par e-mail et ouvre la session. */
  verifyCode(email: string, code: string): Promise<void>;
  /** `local` : cet appareil ; `global` : tous les appareils. */
  signOut(scope?: SignOutScope): Promise<void>;
  /** Supprime définitivement le compte et toutes ses données sur le serveur. */
  deleteAccount(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
