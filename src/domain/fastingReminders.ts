import { addDays, fromDateKey, todayKey } from '../shared/lib/date';
import type { FastingPlan } from './fasting';
import { describeReasons, plannedReasons } from './fastingPlan';
import { formatHijri, hijriOf } from './hijri';
import { isValidTime, type Reminder } from './reminders';

/**
 * Rappel « Jeûne demain » : la veille au soir d'un jeûne choisi dans « Mes jeûnes »
 * (lundi, jeudi, jours blancs, ʿArafa, ʿĀshūrāʾ), d'après le calendrier hégirien.
 * Un seul rappel quand plusieurs raisons tombent le même jour ; aucun pendant
 * Ramaḍān ni les jours où le jeûne est interdit (ex. 13 Dhū l-ḥijja).
 * Le choix des jeûnes suit le compte ; l'activation et l'heure restent sur l'appareil.
 */

export interface FastingReminderPrefs {
  enabled: boolean;
  /** Heure du rappel, la veille (« HH:MM »). */
  time: string;
}

export const FASTING_REMINDER_ID = 'jeune-veille';

export const DEFAULT_FASTING_PREFS: FastingReminderPrefs = { enabled: false, time: '21:30' };

export function loadFastingPrefs(raw: unknown): FastingReminderPrefs {
  const r = (raw ?? {}) as Partial<FastingReminderPrefs>;
  return {
    enabled: r.enabled === true,
    time: typeof r.time === 'string' && isValidTime(r.time) ? r.time : DEFAULT_FASTING_PREFS.time,
  };
}

const weekdayName = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });

/** Texte de la notification pour un jeûne prévu le jour `date`. */
export function fastingReminderText(date: string, reasons: string[], offset: number): { title: string; body: string } {
  const h = hijriOf(date, offset);
  const when = `${weekdayName.format(fromDateKey(date))}${h ? ` ${formatHijri(h)}` : ''}`;
  return {
    title: 'Jeûne demain',
    body: `Demain (${when}) : ${describeReasons(reasons)}. Prévois l’intention et le suḥūr.`,
  };
}

/** Rappel à montrer aujourd'hui (la veille), s'il y a un jeûne prévu demain. */
export function fastingReminders(now: Date, prefs: FastingReminderPrefs, plan: FastingPlan, offset: number): Reminder[] {
  if (!prefs.enabled) return [];
  const tomorrow = addDays(todayKey(now), 1);
  const reasons = plannedReasons(tomorrow, plan, offset);
  if (reasons.length === 0) return [];
  return [
    {
      id: FASTING_REMINDER_ID,
      ...fastingReminderText(tomorrow, reasons, offset),
      time: prefs.time,
      enabled: true,
      path: '/jeune',
      app: 'jeune',
    },
  ];
}
