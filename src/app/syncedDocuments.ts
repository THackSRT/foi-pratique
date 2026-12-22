import { customDuaStore } from '../features/invocations/customDuaStore';
import { fastingStore } from '../features/jeune/fastingStores';
import { namesStore } from '../features/names/namesStore';
import { readingStore } from '../features/reading/readingStore';
import type { LocalStore, SyncedDocument } from '../shared/lib/localStore';

/**
 * Données gardées hors du suivi mais rattachées au compte : synchronisées entre appareils.
 * Les rappels et les horaires de prière restent propres à chaque appareil.
 */
export const SYNCED_DOCUMENTS: SyncedDocument[] = [
  { syncKey: 'names', store: namesStore as LocalStore<unknown> },
  { syncKey: 'custom-dua', store: customDuaStore as LocalStore<unknown> },
  { syncKey: 'fasting', store: fastingStore as LocalStore<unknown> },
  { syncKey: 'reading', store: readingStore as LocalStore<unknown> },
];
