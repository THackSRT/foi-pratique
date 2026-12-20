import type { DayTimes } from './prayerTimes';
import type { PrayerId } from './prayers';
import { fastingReminders, type FastingReminderPrefs } from './fastingReminders';
import type { FastingPlan } from './fasting';
import {
  isValidTime,
  prayerReminders,
  runsOn,
  todayOccurrence,
  type PrayerReminderPrefs,
  type Reminder,
} from './reminders';
import { todayKey } from '../shared/lib/date';

/**
 * Planning des notifications des prochains jours, envoyé au serveur pour qu'elles
 * arrivent application fermée (notifications « push »). Le téléphone sait seul quand
 * partent les rappels (horaires de prière du lieu, calendrier hégirien, jeûnes choisis) :
 * il calcule des moments précis et le serveur n'a qu'à les envoyer à l'heure dite.
 */
export interface AgendaItem {
  /** Identifie la notification : la même étiquette en remplace une autre au lieu de s'y ajouter. */
  tag: string;
  title: string;
  body: string;
  /** Page à ouvrir au toucher. */
  path: string;
  /** Instant d'envoi (ISO 8601, UTC). */
  at: string;
}

/** Jours planifiés d'avance : le planning est recalculé à chaque ouverture de l'application. */
export const AGENDA_DAYS = 7;
export const MAX_AGENDA_ITEMS = 300;

export interface AgendaInput {
  now: Date;
  reminders: readonly Reminder[];
  paused: boolean;
  prayer: PrayerReminderPrefs;
  fasting: FastingReminderPrefs;
  plan: FastingPlan;
  hijriOffset: number;
  /** Horaires de prière d'un jour donné, ou null sans lieu enregistré. */
  timesFor(day: Date): DayTimes | null;
  prayerNames: Readonly<Record<PrayerId, string>>;
  days?: number;
}

/** Notifications à venir, de la plus proche à la plus lointaine. Vide si tout est en pause. */
export function buildAgenda(input: AgendaInput): AgendaItem[] {
  if (input.paused) return [];
  const items: AgendaItem[] = [];

  for (let d = 0; d < (input.days ?? AGENDA_DAYS); d++) {
    const day = new Date(input.now);
    day.setDate(day.getDate() + d);
    day.setHours(12, 0, 0, 0);
    const key = todayKey(day);

    const forDay: Reminder[] = [
      ...input.reminders,
      ...prayerReminders(input.timesFor(day), input.prayer, input.prayerNames),
      ...fastingReminders(day, input.fasting, input.plan, input.hijriOffset),
    ];

    for (const r of forDay) {
      if (!r.enabled || !isValidTime(r.time) || !runsOn(r, day.getDay())) continue;
      const at = todayOccurrence(r.time, day);
      if (at.getTime() <= input.now.getTime()) continue;
      // Même étiquette que la notification montrée par l'application ouverte : pas de doublon à l'écran.
      items.push({ tag: `${r.id}-${key}`, title: r.title, body: r.body, path: r.path, at: at.toISOString() });
    }
  }

  return items.sort((a, b) => a.at.localeCompare(b.at)).slice(0, MAX_AGENDA_ITEMS);
}
