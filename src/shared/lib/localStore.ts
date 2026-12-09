/**
 * Petit magasin de réglages gardés sur l'appareil (localStorage), observable
 * avec useSyncExternalStore et tenu à jour entre onglets.
 */
export interface LocalStore<T> {
  get(): T;
  set(next: T): void;
  subscribe(listener: () => void): () => void;
}

export function createLocalStore<T>(key: string, load: (raw: unknown) => T): LocalStore<T> {
  const listeners = new Set<() => void>();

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

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === key) {
        current = read();
        emit();
      }
    });
  }

  return {
    get: () => current,
    set(next) {
      current = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Stockage indisponible : la valeur reste en mémoire pour la session.
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
