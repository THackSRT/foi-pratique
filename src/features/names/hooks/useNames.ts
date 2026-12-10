import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { NAMES } from '../../../content/names';
import {
  dueIds,
  ensureToday,
  markSeen,
  namesStats,
  setStatus,
  type DivineName,
  type NameStatus,
  type NamesState,
} from '../../../domain/names';
import { todayKey } from '../../../shared/lib/date';
import { namesStore } from '../namesStore';

const ALL_IDS = NAMES.map((n) => n.id);
const byId = new Map(NAMES.map((n) => [n.id, n]));

export function useNames() {
  const state = useSyncExternalStore(namesStore.subscribe, namesStore.get, namesStore.get);
  const today = todayKey();

  // Le nom du jour est fixé à la première ouverture de la journée.
  useEffect(() => {
    const cur = namesStore.get();
    const next = ensureToday(cur, today, ALL_IDS);
    if (next !== cur) namesStore.set(next);
  }, [today, state.perDay]);

  const update = useCallback((fn: (s: NamesState) => NamesState) => namesStore.set(fn(namesStore.get())), []);

  const todayNames = useMemo(
    () => (state.daily[today] ?? []).map((id) => byId.get(id)).filter((n): n is DivineName => !!n),
    [state.daily, today],
  );
  const due = useMemo(() => dueIds(state, today), [state, today]);
  const stats = useMemo(() => namesStats(state, NAMES.length), [state]);

  return {
    state,
    today,
    todayNames,
    due,
    stats,
    /** Statut d'un nom : nouveau, en cours ou appris. */
    setStatus: (id: number, status: NameStatus) => update((s) => setStatus(s, id, status, todayKey())),
    /** Compte la consultation d'un nom (ouvrir sa fiche). */
    consult: (id: number) => update((s) => (s.progress[id] ? s : markSeen(s, id, todayKey()))),
    setPerDay: (perDay: number) => update((s) => ({ ...s, perDay })),
    update,
  };
}
