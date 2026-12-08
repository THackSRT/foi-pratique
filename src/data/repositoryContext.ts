import { createContext, useContext } from 'react';
import type { ProgressRepository } from './repository';
import type { SyncStatus } from './syncedRepository';

export interface RepositoryState {
  repository: ProgressRepository;
  /** `null` en mode invité (pas de synchronisation). */
  syncStatus: SyncStatus | null;
  /** Incrémenté à chaque changement de dépôt, pour recharger les données. */
  version: number;
}

export const RepositoryContext = createContext<RepositoryState | null>(null);

export function useRepository(): RepositoryState {
  const ctx = useContext(RepositoryContext);
  if (!ctx) throw new Error('useRepository doit être utilisé dans <RepositoryProvider>');
  return ctx;
}
