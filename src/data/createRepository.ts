import type { SupabaseClient } from '@supabase/supabase-js';
import { LocalRepository } from './localRepository';
import type { ProgressRepository } from './repository';
import { SupabaseRepository } from './supabaseRepository';
import { SyncedRepository, type SyncStatus } from './syncedRepository';

interface Options {
  client: SupabaseClient | null;
  userId: string | null;
  onStatus?: (status: SyncStatus) => void;
}

/**
 * Choisit l'implémentation du dépôt :
 * - utilisateur connecté et Supabase configuré → local + serveur synchronisés ;
 * - sinon → stockage local seul (mode invité).
 */
export function createRepository({ client, userId, onStatus }: Options): ProgressRepository {
  if (client && userId) {
    return new SyncedRepository(new LocalRepository(userId), new SupabaseRepository(client, userId), onStatus);
  }
  return new LocalRepository('invite');
}
