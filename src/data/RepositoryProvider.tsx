import { useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../features/auth/authContext';
import { createRepository } from './createRepository';
import { RepositoryContext } from './repositoryContext';
import { supabase } from './supabaseClient';
import type { SyncStatus } from './syncedRepository';

/** Crée le dépôt adapté à la session (invité ou synchronisé). */
export function RepositoryProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

  const state = useMemo(() => {
    const repository = createRepository({ client: supabase, userId, onStatus: setSyncStatus });
    return { repository, version: userId ? 1 : 0 };
  }, [userId]);

  const value = useMemo(
    () => ({ ...state, syncStatus: userId ? syncStatus : null }),
    [state, syncStatus, userId],
  );

  return <RepositoryContext.Provider value={value}>{children}</RepositoryContext.Provider>;
}
