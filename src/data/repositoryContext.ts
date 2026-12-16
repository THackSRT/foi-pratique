import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ProgressRepository } from './repository';
import type { SyncEngine, SyncState } from './syncEngine';

export interface RepositoryState {
  repository: ProgressRepository;
  /** Incrémenté quand les données de l'appareil changent par la synchronisation : les pages se rechargent. */
  version: number;
  /** Moteur de synchronisation ; null en mode invité. */
  sync: SyncEngine | null;
  /** Efface de l'appareil les données du compte et l'état de synchronisation (déconnexion). */
  clearDevice(): void;
}

export const RepositoryContext = createContext<RepositoryState | null>(null);

export function useRepository(): RepositoryState {
  const ctx = useContext(RepositoryContext);
  if (!ctx) throw new Error('useRepository doit être utilisé dans <RepositoryProvider>');
  return ctx;
}

const noSync = () => () => {};
const nullState = () => null;

/** État de la synchronisation (null en mode invité), tenu à jour. */
export function useSyncState(): SyncState | null {
  const { sync } = useRepository();
  return useSyncExternalStore(sync ? sync.subscribe : noSync, sync ? sync.getState : nullState, sync ? sync.getState : nullState);
}
