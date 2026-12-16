import { customDuaStore } from '../features/invocations/customDuaStore';
import { fastingDebtStore } from '../features/jeune/fastingStores';
import { namesStore } from '../features/names/namesStore';
import type { LocalStore, SyncedDocument } from '../shared/lib/localStore';

/**
 * Données gardées hors du suivi mais rattachées au compte : synchronisées entre appareils.
 * Les rappels et les horaires de prière restent propres à chaque appareil.
 */
export const SYNCED_DOCUMENTS: SyncedDocument[] = [
  { syncKey: 'names', store: namesStore as LocalStore<unknown> },
  { syncKey: 'custom-dua', store: customDuaStore as LocalStore<unknown> },
  { syncKey: 'fasting', store: fastingDebtStore as LocalStore<unknown> },
];
