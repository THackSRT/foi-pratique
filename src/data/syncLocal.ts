import type { SyncedDocument } from '../shared/lib/localStore';
import type { LocalRepository } from './localRepository';
import type { SyncLocal } from './syncEngine';
import { parseRecordKey, recordKey, type SyncRecord } from './syncRecords';

const EPOCH = new Date(0).toISOString();

/**
 * Vue unique des données de l'appareil pour le moteur de synchronisation :
 * le suivi (journées, bilans, évaluations, réglages) et les documents
 * (progression des 99 noms, invocations personnelles).
 */
export class CompositeLocal implements SyncLocal {
  private readonly repo: LocalRepository;
  private readonly docs: Map<string, SyncedDocument>;

  constructor(repo: LocalRepository, documents: SyncedDocument[]) {
    this.repo = repo;
    this.docs = new Map(documents.map((d) => [d.syncKey, d]));
  }

  recordKeys(): string[] {
    return [...this.repo.recordKeys(), ...[...this.docs.keys()].map(recordKey.doc)];
  }

  getRecord(key: string): SyncRecord | null {
    const parsed = parseRecordKey(key);
    if (parsed?.kind !== 'doc') return this.repo.getRecord(key);
    const doc = this.docs.get(parsed.id);
    if (!doc) return null;
    // Une valeur jamais datée (antérieure à la synchronisation) perd face au serveur.
    return { kind: 'doc', key, value: { name: parsed.id, data: doc.store.get(), updatedAt: doc.store.updatedAt() ?? EPOCH } };
  }

  putRecord(record: SyncRecord): void {
    if (record.kind !== 'doc') {
      this.repo.putRecord(record);
      return;
    }
    this.docs.get(record.value.name)?.store.replace(record.value.data, record.value.updatedAt);
  }

  /** Efface de l'appareil tout ce qui appartient au compte. */
  clear(): void {
    this.repo.clear();
    for (const d of this.docs.values()) d.store.clear();
  }
}
