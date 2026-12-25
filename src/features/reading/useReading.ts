import { useMemo, useSyncExternalStore } from 'react';
import type { Lesson } from '../../content/reading/lessons';
import type { Riwaya } from '../../domain/reading/riwaya';
import { completeLesson, dueCards, rateCard, toggleSurah } from '../../domain/reading/progress';
import { todayKey } from '../../shared/lib/date';
import { cardIdsOf, cardOf } from './cards';
import { readingStore } from './readingStore';

export function useReading() {
  const state = useSyncExternalStore(readingStore.subscribe, readingStore.get, readingStore.get);
  const today = todayKey();
  const due = useMemo(() => dueCards(state, today).filter((id) => cardOf(id, state.riwaya)), [state, today]);
  return {
    state,
    riwaya: state.riwaya,
    due,
    setRiwaya: (riwaya: Riwaya) => readingStore.set({ ...readingStore.get(), riwaya }),
    complete: (l: Lesson) => readingStore.set(completeLesson(readingStore.get(), l.id, cardIdsOf(l), todayKey())),
    rate: (id: string, known: boolean) => readingStore.set(rateCard(readingStore.get(), id, known, todayKey())),
    toggleSurah: (id: number) => readingStore.set(toggleSurah(readingStore.get(), id, todayKey())),
  };
}
