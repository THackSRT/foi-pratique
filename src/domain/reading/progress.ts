import { nextBox, reviewDate } from '../names';

/** Progression dans l'apprentissage de la lecture : leçons finies, sourates lues, cartes à revoir. */
export interface CardProgress {
  box: number;
  last: string;
  next: string;
}

export interface ReadingState {
  /** Leçon → jour où elle a été terminée. */
  lessons: Record<string, string>;
  /** Sourate → jour où elle a été marquée comme lue sans aide. */
  surahs: Record<string, string>;
  /** Carte (« letter:ب », « sign:fatha », « word:1:2:3 ») → répétition espacée. */
  cards: Record<string, CardProgress>;
}

export const EMPTY_READING: ReadingState = { lessons: {}, surahs: {}, cards: {} };

/** Cartes proposées par séance : assez court pour être fait chaque jour. */
export const SESSION_SIZE = 20;

/** Termine une leçon : ses cartes entrent en révision, à partir du lendemain. */
export function completeLesson(s: ReadingState, id: string, cardIds: readonly string[], date: string): ReadingState {
  const cards = { ...s.cards };
  for (const c of cardIds) cards[c] ??= { box: 0, last: date, next: reviewDate(0, date) };
  return { ...s, cards, lessons: { ...s.lessons, [id]: s.lessons[id] ?? date } };
}

export function rateCard(s: ReadingState, id: string, known: boolean, date: string): ReadingState {
  const box = nextBox(s.cards[id]?.box ?? 0, known);
  return { ...s, cards: { ...s.cards, [id]: { box, last: date, next: reviewDate(box, date) } } };
}

export function toggleSurah(s: ReadingState, id: number, date: string): ReadingState {
  const { [id]: done, ...rest } = s.surahs;
  return { ...s, surahs: done ? rest : { ...rest, [id]: date } };
}

/** Cartes arrivées à échéance, les plus en retard d'abord. */
export function dueCards(s: ReadingState, date: string): string[] {
  return Object.entries(s.cards)
    .filter(([, c]) => c.next <= date)
    .sort(([, a], [, b]) => a.next.localeCompare(b.next) || a.box - b.box)
    .map(([id]) => id);
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (v: unknown): v is string => typeof v === 'string' && DAY.test(v);

/** Relit l'état enregistré en écartant ce qui est abîmé. */
export function loadReading(raw: unknown): ReadingState {
  if (!isObj(raw)) return EMPTY_READING;
  const days = (v: unknown) =>
    Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter((e): e is [string, string] => isDay(e[1])));
  const cards: Record<string, CardProgress> = {};
  for (const [id, c] of Object.entries(isObj(raw.cards) ? raw.cards : {})) {
    if (isObj(c) && Number.isInteger(c.box) && (c.box as number) >= 0 && isDay(c.last) && isDay(c.next)) {
      cards[id] = { box: c.box as number, last: c.last, next: c.next };
    }
  }
  return { lessons: days(raw.lessons), surahs: days(raw.surahs), cards };
}
