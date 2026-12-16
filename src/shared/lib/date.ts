/** Utilitaires de dates en heure locale, au format AAAA-MM-JJ. */

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function addDays(key: string, days: number): string {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Lundi de la semaine contenant la date donnée. */
export function weekStart(key: string): string {
  const date = fromDateKey(key);
  const offset = (date.getDay() + 6) % 7; // lundi = 0
  return addDays(key, -offset);
}

/** Les sept dates (lundi → dimanche) de la semaine commençant à `start`. */
export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Liste des dates de `from` à `to` incluses. */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

export function weekday(key: string): number {
  return fromDateKey(key).getDay();
}

const FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function formatLong(key: string): string {
  const s = FORMATTER.format(fromDateKey(key));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const SHORT = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });

export function formatWeekdayShort(key: string): string {
  return SHORT.format(fromDateKey(key)).replace('.', '');
}

/** Nombre de jours de `from` à `to` (négatif si `to` est avant). */
export function daysBetween(from: string, to: string): number {
  return Math.round((fromDateKey(to).getTime() - fromDateKey(from).getTime()) / 86_400_000);
}
