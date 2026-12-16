import type { PrayerId } from './prayers';
import type { DayTimes } from './prayerTimes';

/** Application d'où vient un rappel (pour les regrouper et ouvrir la bonne page). */
export type ReminderApp = 'prieres' | 'invocations' | 'jeune' | 'journal' | 'parcours' | 'dua' | 'noms' | 'perso';

/** Rappel à heure fixe, propre à l'appareil. */
export interface Reminder {
  id: string;
  title: string;
  body: string;
  /** Heure locale « HH:MM ». */
  time: string;
  enabled: boolean;
  /** Page à ouvrir quand on touche la notification (chemin de l'application). */
  path: string;
  app: ReminderApp;
  /** Jours concernés (0 = dimanche … 6 = samedi). Absent ou vide = tous les jours. */
  weekdays?: number[];
}

export const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 'matin',
    title: 'Adhkār du matin',
    body: 'C’est le moment des évocations du matin.',
    time: '06:30',
    enabled: false,
    path: '/dua/matin-soir',
    app: 'dua',
  },
  {
    id: 'soir',
    title: 'Adhkār du soir',
    body: 'C’est le moment des évocations du soir.',
    time: '17:30',
    enabled: false,
    path: '/dua/matin-soir',
    app: 'dua',
  },
  {
    id: 'coucher',
    title: 'Invocations du coucher',
    body: 'Verset du Trône, sourates protectrices et invocations avant de dormir.',
    time: '22:30',
    enabled: false,
    path: '/dua/sommeil',
    app: 'dua',
  },
  {
    id: 'nom',
    title: 'Nom d’Allah du jour',
    body: 'Découvre et écoute le nom du jour.',
    time: '08:00',
    enabled: false,
    path: '/noms',
    app: 'noms',
  },
  {
    id: 'bilan',
    title: 'Bilan de la journée',
    body: 'Coche ce que tu as accompli aujourd’hui.',
    time: '21:00',
    enabled: false,
    path: '/journal',
    app: 'journal',
  },
  {
    id: 'vendredi',
    title: 'Vendredi',
    body: 'Grand lavage, sourate al-Kahf et prière sur le Prophète ﷺ.',
    time: '09:00',
    enabled: false,
    path: '/prieres',
    app: 'prieres',
    weekdays: [5],
  },
  {
    id: 'jeune-veille',
    title: 'Jeûne de demain',
    body: 'Demain, lundi ou jeudi, le jeûne est recommandé : prévois l’intention et le suḥūr.',
    time: '21:30',
    enabled: false,
    path: '/jeune',
    app: 'jeune',
    weekdays: [0, 3],
  },
];

export const WEEKDAYS: { id: number; short: string; label: string }[] = [
  { id: 1, short: 'L', label: 'lundi' },
  { id: 2, short: 'M', label: 'mardi' },
  { id: 3, short: 'M', label: 'mercredi' },
  { id: 4, short: 'J', label: 'jeudi' },
  { id: 5, short: 'V', label: 'vendredi' },
  { id: 6, short: 'S', label: 'samedi' },
  { id: 0, short: 'D', label: 'dimanche' },
];

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(time: string): boolean {
  return TIME.test(time);
}

/** Le rappel est-il prévu ce jour de la semaine ? */
export function runsOn(r: Pick<Reminder, 'weekdays'>, day: number): boolean {
  return !r.weekdays || r.weekdays.length === 0 || r.weekdays.includes(day);
}

/** « Tous les jours », « Vendredi », « Lundi, jeudi ». */
export function describeDays(weekdays: number[] | undefined): string {
  if (!weekdays || weekdays.length === 0 || weekdays.length === 7) return 'Tous les jours';
  const names = WEEKDAYS.filter((d) => weekdays.includes(d.id)).map((d) => d.label);
  const text = names.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Prochaine occurrence (strictement après `now`) de l'heure « HH:MM », en heure locale, un jour prévu. */
export function nextOccurrence(time: string, now: Date, weekdays?: number[]): Date {
  const match = TIME.exec(time);
  if (!match) throw new Error(`Heure invalide : ${time}`);
  const next = new Date(now);
  next.setHours(Number(match[1]), Number(match[2]), 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  for (let i = 0; i < 7 && !runsOn({ weekdays }, next.getDay()); i++) next.setDate(next.getDate() + 1);
  return next;
}

/** Occurrence du jour de l'heure « HH:MM » (passée ou à venir). */
export function todayOccurrence(time: string, now: Date): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  return d;
}

/**
 * Rappels à montrer maintenant : heure du jour atteinte depuis moins de `graceMs`
 * et pas encore montrés aujourd'hui. Le délai de grâce rattrape les minuteurs
 * retardés quand l'onglet est en arrière-plan, sans réveiller de vieux rappels.
 */
export function dueReminders(
  reminders: readonly Reminder[],
  lastShown: Readonly<Record<string, string>>,
  now: Date,
  today: string,
  graceMs = 20 * 60 * 1000,
): Reminder[] {
  return reminders.filter((r) => {
    if (!r.enabled || !isValidTime(r.time) || lastShown[r.id] === today || !runsOn(r, now.getDay())) return false;
    const delta = now.getTime() - todayOccurrence(r.time, now).getTime();
    return delta >= 0 && delta < graceMs;
  });
}

/** Délai avant le prochain rappel actif, ou null s'il n'y en a aucun. */
export function msUntilNext(reminders: readonly Reminder[], now: Date): number | null {
  const times = reminders
    .filter((r) => r.enabled && isValidTime(r.time))
    .map((r) => nextOccurrence(r.time, now, r.weekdays).getTime() - now.getTime());
  return times.length ? Math.min(...times) : null;
}

// ---------- Rappels de prière ----------

export interface PrayerReminderPrefs {
  /** Prières pour lesquelles un rappel est voulu. */
  prayers: Record<PrayerId, boolean>;
  /** Minutes avant l'heure (0 = à l'heure). */
  offset: number;
}

export const PRAYER_OFFSETS = [0, 5, 10, 15, 30];

export const DEFAULT_PRAYER_PREFS: PrayerReminderPrefs = {
  prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
  offset: 0,
};

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/**
 * Rappels de prière du jour, calculés à partir des horaires du lieu enregistré :
 * ils changent chaque jour avec le soleil.
 */
export function prayerReminders(
  times: DayTimes | null,
  prefs: PrayerReminderPrefs,
  names: Readonly<Record<PrayerId, string>>,
): Reminder[] {
  if (!times) return [];
  return (Object.keys(prefs.prayers) as PrayerId[])
    .filter((id) => prefs.prayers[id])
    .map((id) => {
      const at = new Date(times[id].getTime() - prefs.offset * 60_000);
      return {
        id: `priere-${id}`,
        title: prefs.offset > 0 ? `${names[id]} dans ${prefs.offset} min` : `C’est l’heure du ${names[id]}`,
        body: `${names[id]} à ${hhmm(times[id])}. Touche pour la cocher.`,
        time: hhmm(at),
        enabled: true,
        path: '/prieres',
        app: 'prieres' as const,
      };
    });
}

// ---------- Rappels personnels ----------

export const MAX_CUSTOM_REMINDERS = 20;

/** Pages proposées pour un rappel personnel. */
export const CUSTOM_TARGETS: { path: string; label: string; app: ReminderApp }[] = [
  { path: '/prieres', label: 'Prières', app: 'prieres' },
  { path: '/prieres/surerogatoires', label: 'Prières : surérogatoires', app: 'prieres' },
  { path: '/invocations', label: 'Invocations', app: 'invocations' },
  { path: '/jeune', label: 'Jeûne', app: 'jeune' },
  { path: '/jeune/rattrapage', label: 'Jeûne : rattrapage', app: 'jeune' },
  { path: '/calendrier', label: 'Calendrier hégirien', app: 'parcours' },
  { path: '/coran', label: 'Coran', app: 'parcours' },
  { path: '/etude', label: 'Étude', app: 'parcours' },
  { path: '/aumone', label: 'Aumône', app: 'parcours' },
  { path: '/journal', label: 'Journal : bilan du soir', app: 'journal' },
  { path: '/parcours', label: 'Parcours : ma journée', app: 'parcours' },
  { path: '/dua/matin-soir', label: 'Invocations : formules du matin et du soir', app: 'dua' },
  { path: '/noms', label: '99 noms', app: 'noms' },
];

/** Pages renommées depuis la création d'un rappel personnel. */
export const LEGACY_PATHS: Record<string, string> = {
  '/suivi': '/prieres',
  '/suivi/invocations': '/invocations',
  '/surerogatoires': '/prieres/surerogatoires',
};

export function createCustomReminder(
  input: { title: string; time: string; weekdays: number[]; path: string },
  id: string = crypto.randomUUID(),
): Reminder | null {
  const title = input.title.trim().slice(0, 80);
  const target = CUSTOM_TARGETS.find((t) => t.path === input.path) ?? CUSTOM_TARGETS[0];
  if (!title || !isValidTime(input.time)) return null;
  const weekdays = [...new Set(input.weekdays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  return {
    id: `perso-${id}`,
    title,
    body: 'Rappel personnel',
    time: input.time,
    enabled: true,
    path: target.path,
    app: 'perso',
    weekdays: weekdays.length === 7 ? [] : weekdays,
  };
}
