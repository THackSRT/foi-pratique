import type { KeyValueStore } from './localRepository';
import { updatedAtOf, type SyncRecord } from './syncRecords';

/** Côté serveur : ce qui a changé depuis un curseur, et l'envoi d'un enregistrement. */
export interface SyncRemote {
  /** Enregistrements modifiés sur le serveur depuis `since` (heure serveur), et le nouveau curseur. */
  pull(since: string | null): Promise<{ records: SyncRecord[]; cursor: string | null }>;
  /** Envoie un enregistrement ; le serveur ignore une version plus ancienne que la sienne. */
  push(record: SyncRecord): Promise<void>;
}

/** Côté appareil : lecture et écriture des enregistrements. */
export interface SyncLocal {
  recordKeys(): string[];
  getRecord(key: string): SyncRecord | null;
  /** Écrit une version venue du serveur (sans la marquer à envoyer). */
  putRecord(record: SyncRecord): void;
}

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';

export interface SyncState {
  status: SyncStatus;
  /** Modifications enregistrées sur l'appareil mais pas encore sur le serveur. */
  pending: number;
  lastSyncedAt: string | null;
  error: string | null;
  /** Enregistrements du mode invité rattachés au compte à la connexion. */
  adopted: number;
}

interface Options {
  isOnline?: () => boolean;
  now?: () => Date;
  /** Délai avant l'envoi d'une modification (regroupe les saisies rapides). */
  pushDelayMs?: number;
}

/** Marge de relecture : une écriture validée en retard sur le serveur n'est pas manquée. */
const CURSOR_OVERLAP_MS = 5 * 60 * 1000;
const MAX_RETRY_MS = 5 * 60 * 1000;

/** Erreur réseau (pas de connexion, serveur injoignable) plutôt qu'erreur du serveur. */
export function isNetworkError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? e);
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(msg);
}

function errorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e && typeof e.message === 'string') return e.message;
  return 'Erreur inconnue';
}

/**
 * Moteur de synchronisation « local d'abord ».
 * - Chaque écriture locale est notée dans une file d'attente gardée sur l'appareil,
 *   puis envoyée dès que possible (même après une fermeture ou une coupure réseau).
 * - La réception est incrémentale : seules les lignes modifiées depuis le dernier passage.
 * - En cas de conflit, la version la plus récente (`updatedAt`) gagne, des deux côtés.
 */
export class SyncEngine {
  private readonly local: SyncLocal;
  private readonly remote: SyncRemote;
  private readonly meta: KeyValueStore;
  private readonly prefix: string;
  private readonly isOnline: () => boolean;
  private readonly now: () => Date;
  private readonly pushDelayMs: number;

  private outbox: Set<string>;
  private state: SyncState;
  private readonly listeners = new Set<() => void>();
  private readonly dataListeners = new Set<() => void>();
  private running: Promise<void> | null = null;
  private again = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private failures = 0;
  private detach: (() => void) | null = null;

  constructor(local: SyncLocal, remote: SyncRemote, meta: KeyValueStore, namespace: string, options: Options = {}) {
    this.local = local;
    this.remote = remote;
    this.meta = meta;
    this.prefix = `foi-sync:${namespace}:`;
    this.isOnline = options.isOnline ?? (() => typeof navigator === 'undefined' || navigator.onLine !== false);
    this.now = options.now ?? (() => new Date());
    this.pushDelayMs = options.pushDelayMs ?? 1500;
    this.outbox = new Set(this.readJson<string[]>('outbox', []));
    this.state = {
      status: 'idle',
      pending: this.outbox.size,
      lastSyncedAt: this.meta.getItem(this.prefix + 'last-sync'),
      error: null,
      adopted: 0,
    };
  }

  // ---------- Observation ----------

  getState = (): SyncState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Prévient quand des données venues du serveur ont modifié l'appareil. */
  onDataChange(listener: () => void): () => void {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }

  private setState(patch: Partial<SyncState>) {
    this.state = { ...this.state, ...patch, pending: this.outbox.size };
    this.listeners.forEach((l) => l());
  }

  // ---------- File d'attente ----------

  /** Note qu'un enregistrement a changé sur l'appareil, et programme son envoi. */
  markDirty(key: string): void {
    this.outbox.add(key);
    this.saveOutbox();
    this.setState({});
    this.schedule(this.pushDelayMs);
  }

  /**
   * Reprend des données d'un autre espace de l'appareil (mode invité) :
   * chaque enregistrement plus récent que celui du compte est gardé et envoyé.
   */
  adopt(records: SyncRecord[]): number {
    let count = 0;
    for (const r of records) {
      const mine = this.local.getRecord(r.key);
      if (!mine || updatedAtOf(r) > updatedAtOf(mine)) {
        this.local.putRecord(r);
        this.outbox.add(r.key);
        count++;
      }
    }
    if (count > 0) {
      this.saveOutbox();
      this.setState({ adopted: this.state.adopted + count });
      this.dataListeners.forEach((l) => l());
    }
    return count;
  }

  // ---------- Cycle ----------

  /** Lance les synchronisations automatiques : au démarrage, au retour du réseau, au retour sur l'application. */
  start(intervalMs = 2 * 60 * 1000): void {
    if (this.detach || typeof window === 'undefined') {
      void this.sync();
      return;
    }
    const onOnline = () => void this.sync();
    const onOffline = () => this.setState({ status: 'offline' });
    const onVisible = () => document.visibilityState === 'visible' && void this.sync();
    // En quittant l'application, on tente d'envoyer ce qui reste.
    const onHide = () => document.visibilityState === 'hidden' && this.outbox.size > 0 && void this.sync();
    const interval = setInterval(() => document.visibilityState === 'visible' && void this.sync(), intervalMs);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisible);
    document.addEventListener('visibilitychange', onHide);
    this.detach = () => {
      clearInterval(interval);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('visibilitychange', onHide);
    };
    void this.sync();
  }

  stop(): void {
    this.detach?.();
    this.detach = null;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private schedule(delay: number) {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.sync();
    }, delay);
  }

  /** Un aller-retour complet : réception puis envoi. Les appels simultanés sont regroupés. */
  sync(): Promise<void> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = this.run().finally(() => {
      this.running = null;
      if (this.again) {
        this.again = false;
        void this.sync();
      }
    });
    return this.running;
  }

  private async run(): Promise<void> {
    if (!this.isOnline()) {
      this.setState({ status: 'offline' });
      return;
    }
    this.setState({ status: 'syncing', error: null });
    try {
      await this.pull();
      await this.push();
      const at = this.now().toISOString();
      this.meta.setItem(this.prefix + 'last-sync', at);
      this.failures = 0;
      this.setState({ status: 'idle', lastSyncedAt: at, error: null });
    } catch (e) {
      if (isNetworkError(e)) {
        this.setState({ status: 'offline' });
      } else {
        this.failures++;
        this.setState({ status: 'error', error: errorMessage(e) });
        // Nouvel essai de plus en plus espacé, sans dépasser cinq minutes.
        this.schedule(Math.min(MAX_RETRY_MS, 5000 * 2 ** (this.failures - 1)));
      }
    }
  }

  private async pull() {
    const cursor = this.meta.getItem(this.prefix + 'cursor');
    if (!cursor) {
      // Premier passage sur cet appareil : tout ce qui est déjà là est candidat à l'envoi.
      for (const key of this.local.recordKeys()) this.outbox.add(key);
      this.saveOutbox();
    }
    const since = cursor ? new Date(new Date(cursor).getTime() - CURSOR_OVERLAP_MS).toISOString() : null;
    const { records, cursor: next } = await this.remote.pull(since);

    let changed = false;
    for (const r of records) {
      const mine = this.local.getRecord(r.key);
      const theirs = updatedAtOf(r);
      if (!mine || theirs > updatedAtOf(mine)) {
        // Le serveur a plus récent : il remplace la version locale, même non envoyée.
        this.local.putRecord(r);
        this.outbox.delete(r.key);
        changed = true;
      } else if (theirs === updatedAtOf(mine)) {
        // Déjà à jour des deux côtés.
        this.outbox.delete(r.key);
      }
      // Sinon l'appareil a plus récent : il reste dans la file et partira à l'envoi.
    }
    this.saveOutbox();
    if (next && (!cursor || next > cursor)) this.meta.setItem(this.prefix + 'cursor', next);
    if (changed) this.dataListeners.forEach((l) => l());
  }

  private async push() {
    // Un enregistrement refusé par le serveur (ex. migration pas encore appliquée)
    // reste dans la file sans bloquer les autres ; l'erreur est signalée à la fin.
    let refused: unknown = null;
    for (const key of [...this.outbox]) {
      const record = this.local.getRecord(key);
      if (!record) {
        this.outbox.delete(key);
        continue;
      }
      try {
        await this.remote.push(record);
      } catch (e) {
        if (isNetworkError(e)) throw e;
        refused ??= e;
        continue;
      }
      // Modifié pendant l'envoi : on le garde pour le prochain passage.
      const current = this.local.getRecord(key);
      if (!current || updatedAtOf(current) === updatedAtOf(record)) this.outbox.delete(key);
      this.saveOutbox();
      this.setState({});
    }
    if (refused) throw refused;
  }

  // ---------- Effacement ----------

  /** Oublie l'état de synchronisation de ce compte sur l'appareil. */
  forget(): void {
    this.stop();
    for (const k of ['outbox', 'cursor', 'last-sync']) this.meta.removeItem(this.prefix + k);
    this.outbox.clear();
    this.setState({ lastSyncedAt: null, status: 'idle', error: null });
  }

  // ---------- Stockage ----------

  private saveOutbox() {
    try {
      this.meta.setItem(this.prefix + 'outbox', JSON.stringify([...this.outbox]));
    } catch {
      // stockage plein : la file reste en mémoire
    }
  }

  private readJson<T>(name: string, fallback: T): T {
    try {
      const raw = this.meta.getItem(this.prefix + name);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }
}
