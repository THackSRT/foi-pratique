import { createLocalStore } from '../../shared/lib/localStore';
import { EMPTY_STATE, type NameProgress, type NamesState, type QuizResult } from '../../domain/names';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string';

/** Relit l'état enregistré en écartant ce qui est abîmé ou ne vient pas de l'application. */
export function loadNamesState(raw: unknown): NamesState {
  if (!raw || typeof raw !== 'object') return EMPTY_STATE;
  const r = raw as Partial<NamesState>;

  const progress: Record<number, NameProgress> = {};
  for (const [k, v] of Object.entries(r.progress ?? {})) {
    const id = Number(k);
    const p = v as Partial<NameProgress> | null;
    if (id >= 1 && id <= 99 && p && isNum(p.box) && isNum(p.seen) && isStr(p.firstSeen) && isStr(p.lastReviewed) && isStr(p.nextReview)) {
      progress[id] = { box: p.box, seen: p.seen, firstSeen: p.firstSeen, lastReviewed: p.lastReviewed, nextReview: p.nextReview };
    }
  }

  const daily: Record<string, number[]> = {};
  for (const [date, ids] of Object.entries(r.daily ?? {})) {
    if (Array.isArray(ids)) daily[date] = ids.filter((i): i is number => isNum(i) && i >= 1 && i <= 99);
  }

  const quizzes = (Array.isArray(r.quizzes) ? r.quizzes : []).filter(
    (q): q is QuizResult => !!q && isStr(q.date) && isStr(q.week) && isNum(q.score) && isNum(q.total),
  );

  const perDay = isNum(r.perDay) ? Math.min(5, Math.max(1, Math.round(r.perDay))) : 1;
  return { progress, daily, quizzes, perDay };
}

/** Progression dans les 99 noms, gardée sur l'appareil et reprise par la sauvegarde. */
export const namesStore = createLocalStore<NamesState>('foi-pratique:names', loadNamesState, { syncKey: 'names' });
