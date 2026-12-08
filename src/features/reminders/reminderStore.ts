import { DEFAULT_REMINDERS, type Reminder } from '../../domain/reminders';

/**
 * Réglages des rappels, gardés sur l'appareil (localStorage) : une notification
 * concerne le téléphone ou l'ordinateur qui la reçoit, pas le compte.
 */
const KEY = 'foi-pratique:reminders';
const SHOWN_KEY = 'foi-pratique:reminders-shown';

type Listener = () => void;
const listeners = new Set<Listener>();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée, cadre restreint) : les réglages restent en mémoire.
  }
}

/** Fusionne les réglages enregistrés avec la liste par défaut (ajout futur de rappels). */
function load(): Reminder[] {
  const saved = read<Partial<Reminder>[]>(KEY, []);
  return DEFAULT_REMINDERS.map((d) => {
    const s = saved.find((x) => x.id === d.id);
    return s ? { ...d, enabled: Boolean(s.enabled), time: s.time ?? d.time } : d;
  });
}

let current: Reminder[] = load();

export const reminderStore = {
  get: (): Reminder[] => current,

  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  update(id: string, patch: Partial<Pick<Reminder, 'enabled' | 'time'>>) {
    current = current.map((r) => (r.id === id ? { ...r, ...patch } : r));
    write(
      KEY,
      current.map(({ id: rid, enabled, time }) => ({ id: rid, enabled, time })),
    );
    listeners.forEach((l) => l());
  },

  /** Jour (AAAA-MM-JJ) où chaque rappel a été montré pour la dernière fois. */
  lastShown: (): Record<string, string> => read<Record<string, string>>(SHOWN_KEY, {}),

  markShown(id: string, day: string) {
    write(SHOWN_KEY, { ...reminderStore.lastShown(), [id]: day });
  },
};

// Garde plusieurs onglets ouverts en phase.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      current = load();
      listeners.forEach((l) => l());
    }
  });
}
