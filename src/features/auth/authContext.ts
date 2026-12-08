import { createContext, useContext } from 'react';

export interface AuthState {
  /** La synchronisation (Supabase) est-elle configurée ? */
  enabled: boolean;
  loading: boolean;
  userId: string | null;
  email: string | null;
  signInWithEmail(email: string): Promise<void>;
  signOut(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
