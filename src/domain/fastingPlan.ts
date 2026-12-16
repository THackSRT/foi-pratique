import { addDays, weekday } from '../shared/lib/date';
import { FAST_KINDS, fastOf, isFasting, type FastingPlan } from './fasting';
import { fastingDay, gregorianOf, hijriMonthDates, hijriOf } from './hijri';
import type { DayLog } from './types';

/**
 * Suivi des jeûnes choisis (« Mes jeûnes ») : quels jours sont prévus d'après le
 * calendrier hégirien, lesquels ont été jeûnés, la série en cours et l'objectif
 * des six jours de Shawwāl.
 */

/** Raisons choisies qui tombent le jour `date` ; vide si rien n'est prévu (ou Ramaḍān, jour interdit). */
export function plannedReasons(date: string, plan: FastingPlan, offset: number): string[] {
  const day = fastingDay(hijriOf(date, offset), weekday(date));
  if (day.status !== 'recommande') return [];
  const wanted = new Set(FAST_KINDS.filter((k) => plan[k.id]).flatMap((k) => k.reasons));
  return day.reasons.flatMap((r) => (r.id && wanted.has(r.id) ? [r.id] : []));
}

/** Nom court de chaque raison prévue. */
export const REASON_NAMES: Record<string, string> = {
  lundi: 'lundi',
  jeudi: 'jeudi',
  'jours-blancs': 'jour blanc',
  arafa: 'jour de ʿArafa',
  tasua: 'Tāsūʿāʾ',
  achoura: 'ʿĀshūrāʾ',
};

/** « lundi et jour blanc ». */
export function describeReasons(reasons: string[]): string {
  const names = reasons.filter((id) => REASON_NAMES[id]).map((id) => REASON_NAMES[id]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}` : (names[0] ?? '');
}

export interface PlannedDay {
  date: string;
  reasons: string[];
  done: boolean;
}

const fasted = (log: DayLog | undefined) => !!log && isFasting(fastOf(log.values));

/** Jours prévus parmi `dates`, avec ce qui a été jeûné. */
export function plannedDays(dates: string[], logs: Map<string, DayLog>, plan: FastingPlan, offset: number): PlannedDay[] {
  return dates.flatMap((date) => {
    const reasons = plannedReasons(date, plan, offset);
    return reasons.length ? [{ date, reasons, done: fasted(logs.get(date)) }] : [];
  });
}

export interface PlanStats {
  done: number;
  planned: number;
  /** Jeûnes prévus faits d'affilée, du plus récent au plus ancien. */
  streak: number;
}

/**
 * Bilan des jours prévus jusqu'à `today` inclus. Aujourd'hui ne compte comme
 * prévu que s'il est déjà noté : la journée n'est pas finie.
 */
export function planStats(days: PlannedDay[], today: string): PlanStats {
  const past = days.filter((d) => d.date < today || (d.date === today && d.done));
  let streak = 0;
  for (let i = past.length - 1; i >= 0 && past[i].done; i--) streak++;
  return { done: past.filter((d) => d.done).length, planned: past.length, streak };
}

/** Prochains jours prévus après `today`. */
export function upcomingPlanned(today: string, plan: FastingPlan, offset: number, count = 5, horizon = 400): PlannedDay[] {
  const out: PlannedDay[] = [];
  for (let i = 1; i <= horizon && out.length < count; i++) {
    const date = addDays(today, i);
    const reasons = plannedReasons(date, plan, offset);
    if (reasons.length) out.push({ date, reasons, done: false });
  }
  return out;
}

// ---------- Six jours de Shawwāl ----------

export const SHAWWAL_GOAL = 6;

/** Dernier mois de Shawwāl commencé (en cours ou passé), sans le jour de l'ʿĪd. */
export function lastShawwal(today: string, offset: number): { year: number; dates: string[] } | null {
  const now = hijriOf(today, offset);
  if (!now) return null;
  const year = now.month >= 10 ? now.year : now.year - 1;
  const start = gregorianOf({ year, month: 10, day: 2 }, offset, today);
  if (!start) return null;
  return { year, dates: hijriMonthDates(start, offset).filter((d) => d >= start) };
}

/** Jeûnes surérogatoires notés pendant les jours donnés (les rattrapages ne comptent pas). */
export function shawwalDone(dates: string[], logs: Map<string, DayLog>): number {
  return dates.filter((d) => {
    const log = logs.get(d);
    return !!log && fastOf(log.values) === 'surerogatoire';
  }).length;
}
