import type { SupabaseClient } from '@supabase/supabase-js';
import type { SyncedDocument } from '../shared/lib/localStore';
import { LocalFirstRepository } from './localFirstRepository';
import { defaultStore, LocalRepository } from './localRepository';
import type { ProgressRepository } from './repository';
import { SupabaseRemote } from './supabaseRemote';
import { SyncEngine } from './syncEngine';
import { CompositeLocal } from './syncLocal';

export interface DataSession {
  repository: ProgressRepository;
  /** Moteur de synchronisation ; null en mode invité. */
  engine: SyncEngine | null;
  /** Données du compte sur l'appareil ; null en mode invité. */
  local: CompositeLocal | null;
}

export const GUEST_NAMESPACE = 'invite';

/**
 * Choisit l'implémentation des données :
 * - connecté (Supabase configuré) → appareil d'abord, synchronisé avec le serveur ;
 * - sinon → appareil seul (mode invité).
 */
export function createDataSession(
  client: SupabaseClient | null,
  userId: string | null,
  documents: SyncedDocument[],
): DataSession {
  if (client && userId) {
    const repo = new LocalRepository(userId);
    const local = new CompositeLocal(repo, documents);
    const engine = new SyncEngine(local, new SupabaseRemote(client, userId), defaultStore(), userId);
    return { repository: new LocalFirstRepository(repo, engine), engine, local };
  }
  return { repository: new LocalRepository(GUEST_NAMESPACE), engine: null, local: null };
}
