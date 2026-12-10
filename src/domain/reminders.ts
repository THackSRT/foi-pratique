/** Rappel quotidien à heure fixe, propre à l'appareil. */
export interface Reminder {
  id: string;
  title: string;
  body: string;
  /** Heure locale « HH:MM ». */
  time: string;
  enabled: boolean;
  /** Page à ouvrir quand on touche la notification (chemin de l'application). */
  path: string;
}

export const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 'matin',
    title: 'Adhkār du matin',
    body: 'C’est le moment des évocations du matin.',
    time: '06:30',
    enabled: false,
    path: '/adhkar?cat=matin-soir',
  },
  {
    id: 'soir',
    title: 'Adhkār du soir',
    body: 'C’est le moment des évocations du soir.',
    time: '17:30',
    enabled: false,
    path: '/adhkar?cat=matin-soir',
  },
  {
    id: 'nom',
    title: 'Nom d’Allah du jour',
    body: 'Découvre et écoute le nom du jour.',
    time: '08:00',
    enabled: false,
    path: '/noms',
  },
  {
    id: 'bilan',
    title: 'Bilan de la journée',
    body: 'Coche ce que tu as accompli aujourd’hui.',
    time: '21:00',
    enabled: false,
    path: '/journee',
  },
  {
    id: 'coucher',
    title: 'Invocations du coucher',
    body: 'Verset du Trône, sourates protectrices et invocations avant de dormir.',
    time: '22:30',
    enabled: false,
    path: '/adhkar?cat=sommeil',
  },
];

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(time: string): boolean {
  return TIME.test(time);
}

/** Prochaine occurrence (strictement après `now`) de l'heure « HH:MM », en heure locale. */
export function nextOccurrence(time: string, now: Date): Date {
  const match = TIME.exec(time);
  if (!match) throw new Error(`Heure invalide : ${time}`);
  const next = new Date(now);
  next.setHours(Number(match[1]), Number(match[2]), 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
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
    if (!r.enabled || !isValidTime(r.time) || lastShown[r.id] === today) return false;
    const delta = now.getTime() - todayOccurrence(r.time, now).getTime();
    return delta >= 0 && delta < graceMs;
  });
}

/** Délai avant le prochain rappel actif, ou null s'il n'y en a aucun. */
export function msUntilNext(reminders: readonly Reminder[], now: Date): number | null {
  const times = reminders
    .filter((r) => r.enabled && isValidTime(r.time))
    .map((r) => nextOccurrence(r.time, now).getTime() - now.getTime());
  return times.length ? Math.min(...times) : null;
}
