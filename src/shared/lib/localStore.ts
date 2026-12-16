/**
 * Petit magasin de réglages gardés sur l'appareil (localStorage), observable
 * avec useSyncExternalStore et tenu à jour entre onglets.
 *
 * Un magasin créé avec `syncKey` est un « document » synchronisé avec le compte :
 * chaque écriture locale note son heure et prévient le moteur de synchronisation.
 */
export interface LocalStore<T> {
  get(): T;
  set(next: T): void;
  subscribe(listener: () => void): () => void;
  /** Heure ISO de la dernière écriture, ou null si inconnue (données d'avant la synchronisation). */
  updatedAt(): string | null;
  /** Remplace la valeur par celle du serveur, sans la renvoyer au serveur. */
  replace(raw: unknown, updatedAt: string): void;
  /** Efface la valeur de l'appareil. */
  clear(): void;
}

/** Document synchronisé : un magasin et le nom sous lequel il est rangé sur le serveur. */
export interface SyncedDocument {
  syncKey: string;
  store: LocalStore<unknown>;
}

type WriteListener = (syncKey: string) => void;
const writeListeners = new Set<WriteListener>();

/** Prévient à chaque écriture locale d'un document synchronisé. */
export function onDocumentWrite(listener: WriteListener): () => void {
  writeListeners.add(listener);
  return () => writeListeners.delete(listener);
}

export function createLocalStore<T>(
  key: string,
  load: (raw: unknown) => T,
  options: { syncKey?: string } = {},
): LocalStore<T> {
  const listeners = new Set<() => void>();
  const metaKey = `${key}:updated-at`;

  const read = (): T => {
    try {
      const raw = localStorage.getItem(key);
      return load(raw ? JSON.parse(raw) : undefined);
    } catch {
      return load(undefined);
    }
  };

  let current = read();
  const emit = () => listeners.forEach((l) => l());

  const write = (value: T, updatedAt: string) => {
    current = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      localStorage.setItem(metaKey, updatedAt);
    } catch {
      // Stockage indisponible : la valeur reste en mémoire pour la session.
    }
    emit();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === key || e.key === null) {
        current = read();
        emit();
      }
    });
  }

  return {
    get: () => current,
    set(next) {
      write(next, new Date().toISOString());
      if (options.syncKey) writeListeners.forEach((l) => l(options.syncKey!));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    updatedAt() {
      try {
        return localStorage.getItem(metaKey);
      } catch {
        return null;
      }
    },
    replace(raw, updatedAt) {
      write(load(raw), updatedAt);
    },
    clear() {
      try {
        localStorage.removeItem(key);
        localStorage.removeItem(metaKey);
      } catch {
        // rien à effacer
      }
      current = load(undefined);
      emit();
    },
  };
}
