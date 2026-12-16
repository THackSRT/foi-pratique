import { FASTING_REMINDER_ID, loadFastingPrefs, type FastingReminderPrefs } from '../../domain/fastingReminders';
import type { PrayerId } from '../../domain/prayers';
import {
  CUSTOM_TARGETS,
  DEFAULT_PRAYER_PREFS,
  DEFAULT_REMINDERS,
  isValidTime,
  LEGACY_PATHS,
  MAX_CUSTOM_REMINDERS,
  PRAYER_OFFSETS,
  type PrayerReminderPrefs,
  type Reminder,
} from '../../domain/reminders';

/**
 * Réglages des rappels, gardés sur l'appareil (localStorage) : une notification
 * concerne le téléphone ou l'ordinateur qui la reçoit, pas le compte.
 */
const KEY = 'foi-pratique:reminders';
const PREFS_KEY = 'foi-pratique:notification-prefs';
const SHOWN_KEY = 'foi-pratique:reminders-shown';

export interface ReminderSettings {
  /** Rappels proposés puis rappels personnels. */
  reminders: Reminder[];
  /** Tous les rappels suspendus, sans perdre les réglages. */
  paused: boolean;
  prayer: PrayerReminderPrefs;
  /** Rappel la veille des jeûnes choisis. */
  fasting: FastingReminderPrefs;
}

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

const isStr = (v: unknown): v is string => typeof v === 'string';
const days = (v: unknown): number[] | undefined =>
  Array.isArray(v) ? v.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6) : undefined;

/** Relit un rappel personnel enregistré, ou null s'il est abîmé. */
function loadCustom(s: Partial<Reminder>): Reminder | null {
  if (!isStr(s.id) || !s.id.startsWith('perso-') || !isStr(s.title) || !s.title.trim()) return null;
  if (!isStr(s.time) || !isValidTime(s.time)) return null;
  const path = isStr(s.path) ? (LEGACY_PATHS[s.path] ?? s.path) : '';
  const target = CUSTOM_TARGETS.find((t) => t.path === path) ?? CUSTOM_TARGETS[0];
  return {
    id: s.id,
    title: s.title.slice(0, 80),
    body: 'Rappel personnel',
    time: s.time,
    enabled: Boolean(s.enabled),
    path: target.path,
    app: 'perso',
    weekdays: days(s.weekdays) ?? [],
  };
}

/** Fusionne les réglages enregistrés avec la liste par défaut (ajout futur de rappels). */
function load(): ReminderSettings {
  const saved = read<Partial<Reminder>[]>(KEY, []);
  const list = Array.isArray(saved) ? saved.filter((x) => x && typeof x === 'object') : [];
  const defaults = DEFAULT_REMINDERS.map((d) => {
    const s = list.find((x) => x.id === d.id);
    return s ? { ...d, enabled: Boolean(s.enabled), time: isStr(s.time) && isValidTime(s.time) ? s.time : d.time } : d;
  });
  const custom = list
    .map(loadCustom)
    .filter((r): r is Reminder => !!r)
    .slice(0, MAX_CUSTOM_REMINDERS);

  const p = read<Partial<{ paused: boolean; prayer: Partial<PrayerReminderPrefs>; fasting: unknown }>>(PREFS_KEY, {});
  const prayers = { ...DEFAULT_PRAYER_PREFS.prayers };
  for (const id of Object.keys(prayers) as PrayerId[]) prayers[id] = p.prayer?.prayers?.[id] === true;
  const offset = PRAYER_OFFSETS.includes(Number(p.prayer?.offset)) ? Number(p.prayer?.offset) : 0;

  // Ancien rappel fixe « Jeûne de demain » (dimanche et mercredi) : son réglage est repris.
  const legacy = list.find((x) => x.id === FASTING_REMINDER_ID);
  const fasting = loadFastingPrefs(p.fasting ?? (legacy ? { enabled: legacy.enabled, time: legacy.time } : undefined));

  return { reminders: [...defaults, ...custom], paused: p.paused === true, prayer: { prayers, offset }, fasting };
}

let current: ReminderSettings = load();

function commit(next: ReminderSettings) {
  current = next;
  write(
    KEY,
    next.reminders.map((r) =>
      r.app === 'perso'
        ? { id: r.id, title: r.title, time: r.time, enabled: r.enabled, path: r.path, weekdays: r.weekdays ?? [] }
        : { id: r.id, enabled: r.enabled, time: r.time },
    ),
  );
  write(PREFS_KEY, { paused: next.paused, prayer: next.prayer, fasting: next.fasting });
  listeners.forEach((l) => l());
}

export const reminderStore = {
  get: (): ReminderSettings => current,

  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  update(id: string, patch: Partial<Pick<Reminder, 'enabled' | 'time'>>) {
    commit({ ...current, reminders: current.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  },

  /** Ajoute un rappel personnel ; refusé au-delà du maximum. */
  addCustom(reminder: Reminder): boolean {
    if (current.reminders.filter((r) => r.app === 'perso').length >= MAX_CUSTOM_REMINDERS) return false;
    commit({ ...current, reminders: [...current.reminders, reminder] });
    return true;
  },

  removeCustom(id: string) {
    commit({ ...current, reminders: current.reminders.filter((r) => r.id !== id || r.app !== 'perso') });
  },

  setPaused(paused: boolean) {
    commit({ ...current, paused });
  },

  setPrayer(prayer: PrayerReminderPrefs) {
    commit({ ...current, prayer });
  },

  setFasting(fasting: FastingReminderPrefs) {
    commit({ ...current, fasting: loadFastingPrefs(fasting) });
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
    if (e.key === KEY || e.key === PREFS_KEY) {
      current = load();
      listeners.forEach((l) => l());
    }
  });
}
