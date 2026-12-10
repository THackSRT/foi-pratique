import { addDays, fromDateKey } from '../shared/lib/date';

/**
 * Apprentissage des 99 noms d'Allah : suivi par nom, nom du jour, répétition
 * espacée (système de Leitner simplifié) et questionnaires à choix multiples.
 * Tout est pur : l'état entre et ressort, rien n'est lu ni écrit ici.
 */

export type NameStatus = 'new' | 'learning' | 'learned';

export interface DivineName {
  /** 1 à 99, dans l'ordre de la liste classique. */
  id: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  explanation: string;
  /**
   * Verset où le nom (« nom ») ou un mot de la même racine (« racine ») apparaît.
   * Absent quand le nom ne figure pas tel quel dans le Coran.
   */
  quran?: { ref: string; kind: 'nom' | 'racine' };
}

export interface NameProgress {
  /** Boîte de Leitner, de 0 à MAX_BOX. */
  box: number;
  /** Nombre de fois où le nom a été vu ou révisé. */
  seen: number;
  firstSeen: string;
  lastReviewed: string;
  nextReview: string;
}

export interface QuizResult {
  date: string;
  week: string;
  score: number;
  total: number;
}

export interface NamesState {
  progress: Record<number, NameProgress>;
  /** Noms proposés chaque jour (AAAA-MM-JJ → identifiants). */
  daily: Record<string, number[]>;
  quizzes: QuizResult[];
  /** Nombre de nouveaux noms proposés par jour. */
  perDay: number;
}

export const EMPTY_STATE: NamesState = { progress: {}, daily: {}, quizzes: [], perDay: 1 };

export const MAX_BOX = 5;
/** À partir de cette boîte, le nom est considéré comme appris. */
export const LEARNED_BOX = 4;
/** Jours avant la prochaine révision, selon la boîte (une erreur ramène à la boîte 0 : revoir demain). */
const INTERVALS = [1, 1, 3, 7, 16, 30];

export const nextBox = (box: number, correct: boolean) => (correct ? Math.min(box + 1, MAX_BOX) : 0);

export const reviewDate = (box: number, from: string) => addDays(from, INTERVALS[Math.min(box, MAX_BOX)]);

export function statusOf(p: NameProgress | undefined): NameStatus {
  if (!p || p.seen === 0) return 'new';
  return p.box >= LEARNED_BOX ? 'learned' : 'learning';
}

export interface NamesStats {
  total: number;
  seen: number;
  learning: number;
  learned: number;
}

export function namesStats(state: NamesState, total: number): NamesStats {
  let learning = 0;
  let learned = 0;
  for (const p of Object.values(state.progress)) {
    const s = statusOf(p);
    if (s === 'learned') learned++;
    else if (s === 'learning') learning++;
  }
  return { total, seen: learning + learned, learning, learned };
}

// ---------- suivi d'un nom ----------

/** Le nom est découvert (nom du jour ou consultation) : il entre dans l'apprentissage. */
export function markSeen(state: NamesState, id: number, date: string): NamesState {
  const cur = state.progress[id];
  const next: NameProgress = cur
    ? { ...cur, seen: cur.seen + 1, lastReviewed: date }
    : { box: 0, seen: 1, firstSeen: date, lastReviewed: date, nextReview: reviewDate(0, date) };
  return { ...state, progress: { ...state.progress, [id]: next } };
}

/** Résultat d'une question : le nom monte d'une boîte, ou retombe à zéro. */
export function applyReview(state: NamesState, id: number, correct: boolean, date: string): NamesState {
  const cur = state.progress[id];
  const box = nextBox(cur?.box ?? 0, correct);
  const next: NameProgress = {
    box,
    seen: (cur?.seen ?? 0) + 1,
    firstSeen: cur?.firstSeen ?? date,
    lastReviewed: date,
    nextReview: reviewDate(box, date),
  };
  return { ...state, progress: { ...state.progress, [id]: next } };
}

/** « Je le connais » ou « à revoir » : fixe le statut à la main. */
export function setStatus(state: NamesState, id: number, status: NameStatus, date: string): NamesState {
  if (status === 'new') {
    const { [id]: _removed, ...rest } = state.progress;
    return { ...state, progress: rest };
  }
  const cur = state.progress[id];
  const box = status === 'learned' ? MAX_BOX : Math.min(Math.max(1, cur?.box ?? 1), LEARNED_BOX - 1);
  return {
    ...state,
    progress: {
      ...state.progress,
      [id]: {
        box,
        seen: Math.max(1, cur?.seen ?? 1),
        firstSeen: cur?.firstSeen ?? date,
        lastReviewed: date,
        nextReview: reviewDate(box, date),
      },
    },
  };
}

/** Noms à réviser aujourd'hui : déjà vus, pas encore appris, échéance atteinte. */
export function dueIds(state: NamesState, date: string): number[] {
  return Object.entries(state.progress)
    .filter(([, p]) => statusOf(p) !== 'learned' && p.nextReview <= date && p.lastReviewed < date)
    .sort(([, a], [, b]) => a.nextReview.localeCompare(b.nextReview))
    .map(([id]) => Number(id));
}

// ---------- série et échéances ----------

/** Jours consécutifs, jusqu'à aujourd'hui (ou hier si la journée n'est pas commencée), où un nom a été proposé. */
export function namesStreak(state: NamesState, today: string): number {
  let day = state.daily[today]?.length ? today : addDays(today, -1);
  let n = 0;
  while (state.daily[day]?.length) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Nombre de noms à réviser chaque jour sur les `days` prochains jours (aujourd'hui compris, retards inclus le premier jour). */
export function upcomingReviews(state: NamesState, today: string, days = 7): { date: string; count: number }[] {
  const out = Array.from({ length: days }, (_, i) => ({ date: addDays(today, i), count: 0 }));
  for (const p of Object.values(state.progress)) {
    if (statusOf(p) === 'learned') continue;
    const slot = p.nextReview <= today ? 0 : out.findIndex((o) => o.date === p.nextReview);
    if (slot >= 0) out[slot].count++;
  }
  return out;
}

// ---------- nom du jour ----------

/**
 * Garantit que les noms du jour existent. Chaque jour apporte les prochains noms jamais vus,
 * dans l'ordre de la liste ; quand tous ont été vus, le jour reprend les noms non appris
 * les moins récemment révisés, puis ceux appris. Idempotent : un même jour donne les mêmes noms.
 */
export function ensureToday(state: NamesState, date: string, allIds: number[]): NamesState {
  const wanted = Math.max(1, state.perDay);
  const existing = state.daily[date];
  if (existing && existing.length >= wanted) return state;

  const chosen = [...(existing ?? [])];
  const seenEver = new Set(Object.values(state.daily).flat());
  const pick = (ids: number[]) => {
    for (const id of ids) {
      if (chosen.length >= wanted) break;
      if (!chosen.includes(id)) chosen.push(id);
    }
  };
  pick(allIds.filter((id) => !seenEver.has(id) && !state.progress[id]));
  if (chosen.length < wanted) {
    const byAge = (a: number, b: number) =>
      (state.progress[a]?.lastReviewed ?? '').localeCompare(state.progress[b]?.lastReviewed ?? '');
    pick([...allIds].sort(byAge));
  }

  let next: NamesState = { ...state, daily: { ...state.daily, [date]: chosen } };
  for (const id of chosen) if (!existing?.includes(id)) next = markSeen(next, id, date);
  return next;
}

// ---------- questionnaire ----------

export const QUIZ_LENGTH = 10;
export const MIN_QUIZ_POOL = 4;

export interface QuizOption {
  id: number;
  label: string;
  arabic?: string;
}

export interface QuizQuestion {
  nameId: number;
  /** « ar2fr » : on donne le nom arabe, on cherche le sens. « fr2ar » : l'inverse. */
  direction: 'ar2fr' | 'fr2ar';
  options: QuizOption[];
}

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestion(name: DivineName, direction: QuizQuestion['direction'], all: readonly DivineName[], rng: Rng): QuizQuestion {
  const optionOf = (n: DivineName): QuizOption =>
    direction === 'ar2fr' ? { id: n.id, label: n.meaning } : { id: n.id, label: n.transliteration, arabic: n.arabic };
  const correct = optionOf(name);
  const options = [correct];
  // Pas deux propositions identiques à l'écran : on écarte les sens qui se répètent.
  for (const n of shuffle(all.filter((x) => x.id !== name.id), rng)) {
    if (options.length === 4) break;
    const o = optionOf(n);
    if (!options.some((x) => x.label === o.label)) options.push(o);
  }
  return { nameId: name.id, direction, options: shuffle(options, rng) };
}

/**
 * Questionnaire sur les noms déjà découverts : d'abord ceux à réviser, puis les autres,
 * les noms appris passant en dernier. Vide tant que moins de MIN_QUIZ_POOL noms sont connus.
 */
export function buildQuiz(state: NamesState, all: readonly DivineName[], date: string, rng: Rng = Math.random): QuizQuestion[] {
  const seenIds = Object.keys(state.progress).map(Number);
  if (seenIds.length < MIN_QUIZ_POOL) return [];
  const due = new Set(dueIds(state, date));
  const rank = (id: number) => (due.has(id) ? 0 : statusOf(state.progress[id]) === 'learned' ? 2 : 1);
  const picks = shuffle(seenIds, rng)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, QUIZ_LENGTH);
  const byId = new Map(all.map((n) => [n.id, n]));
  return shuffle(picks, rng).map((id, i) => buildQuestion(byId.get(id)!, i % 2 === 0 ? 'ar2fr' : 'fr2ar', all, rng));
}

/** Clé de semaine ISO, par exemple « 2026-W50 ». */
export function weekKey(date: string): string {
  const d = fromDateKey(date);
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((target.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Enregistre un questionnaire terminé et applique chaque réponse à la répétition espacée. */
export function recordQuiz(state: NamesState, answers: { nameId: number; correct: boolean }[], date: string): NamesState {
  let next = state;
  for (const a of answers) next = applyReview(next, a.nameId, a.correct, date);
  const score = answers.filter((a) => a.correct).length;
  return { ...next, quizzes: [...next.quizzes, { date, week: weekKey(date), score, total: answers.length }].slice(-52) };
}

// ---------- recherche ----------

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٟـʿʾ’'ʼ-]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .toLowerCase();

/** Cherche dans le sens, la translittération, l'arabe et l'explication (sans tenir compte des accents). */
export function searchNames(names: readonly DivineName[], query: string): DivineName[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...names];
  return names.filter((n) => {
    const hay = fold(`${n.transliteration} ${n.meaning} ${n.explanation} ${n.arabic} ${n.id}`);
    return words.every((w) => hay.includes(w));
  });
}
