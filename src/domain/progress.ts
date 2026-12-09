import type { DayLog, Phase, PhaseId, Practice, PracticeValue } from './types';
import { PRAYER_PRACTICE_IDS, prayerScore } from './prayers';
import { weekday } from '../shared/lib/date';

/** Pratiques actives pour une phase (la feuille de route est cumulative). */
export function practicesForPhase(practices: Practice[], phase: PhaseId): Practice[] {
  return practices.filter((p) => p.phase <= phase);
}

/** Pratiques à afficher pour une date donnée (filtre les jours de la semaine). */
export function practicesForDay(practices: Practice[], phase: PhaseId, date: string): Practice[] {
  const day = weekday(date);
  return practicesForPhase(practices, phase).filter(
    (p) => !p.weekdays || p.weekdays.includes(day),
  );
}

/** Taux de réalisation d'une pratique pour une valeur saisie (0 à 1). */
export function valueRate(practice: Practice, value: PracticeValue | undefined): number {
  if (value === undefined) return 0;
  if (practice.kind === 'count') {
    const max = practice.max ?? 1;
    const n = typeof value === 'number' ? value : value ? max : 0;
    return Math.max(0, Math.min(1, n / max));
  }
  return value === true ? 1 : 0;
}

/**
 * Score d'une journée (0 à 1) : moyenne des pratiques du jour.
 * Quand les prières sont suivies dans la page Prières, les pratiques liées à la
 * prière (prières à l'heure, surérogatoires, witr, formules) sont remplacées par
 * le score des prières, qui tient compte de tous les actes qui les accompagnent.
 * Ce bloc garde le même poids que les pratiques qu'il remplace.
 */
export function dayScore(practices: Practice[], log: DayLog | undefined): number {
  if (practices.length === 0) return 0;
  const prayer = prayerScore(log);
  const replaced = prayer.tracked ? practices.filter((p) => PRAYER_PRACTICE_IDS.includes(p.id)) : [];
  const others = practices.filter((p) => !replaced.includes(p));
  const total = others.reduce((sum, p) => sum + valueRate(p, log?.values[p.id]), 0) + prayer.score * replaced.length;
  return total / practices.length;
}

/** Nombre de jours consécutifs, jusqu'à `today` inclus, où la pratique est complète. */
export function streak(
  practice: Practice,
  logsByDate: Map<string, DayLog>,
  dates: string[],
): number {
  let count = 0;
  for (let i = dates.length - 1; i >= 0; i--) {
    const log = logsByDate.get(dates[i]);
    if (valueRate(practice, log?.values[practice.id]) >= 1) count++;
    else if (i === dates.length - 1) continue; // la journée en cours n'interrompt pas la série
    else break;
  }
  return count;
}

/** Taux de réussite d'une pratique sur un ensemble de dates (jours concernés uniquement). */
export function practiceRate(
  practice: Practice,
  logsByDate: Map<string, DayLog>,
  dates: string[],
): number {
  const relevant = dates.filter((d) => !practice.weekdays || practice.weekdays.includes(weekday(d)));
  if (relevant.length === 0) return 0;
  const sum = relevant.reduce(
    (acc, d) => acc + valueRate(practice, logsByDate.get(d)?.values[practice.id]),
    0,
  );
  return sum / relevant.length;
}

export interface IndicatorResult {
  label: string;
  rate: number;
  minRate: number;
  met: boolean;
}

/** Évalue les indicateurs de passage d'une phase sur la période donnée. */
export function evaluateIndicators(
  phase: Phase,
  practices: Practice[],
  logsByDate: Map<string, DayLog>,
  dates: string[],
): IndicatorResult[] {
  return phase.indicators.map((indicator) => {
    const practice = practices.find((p) => p.id === indicator.practiceId);
    const rate = practice ? practiceRate(practice, logsByDate, dates) : 0;
    return { label: indicator.label, rate, minRate: indicator.minRate, met: rate >= indicator.minRate };
  });
}

export function indexByDate(logs: DayLog[]): Map<string, DayLog> {
  return new Map(logs.map((l) => [l.date, l]));
}
