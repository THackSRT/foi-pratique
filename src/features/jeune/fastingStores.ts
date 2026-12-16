import { useCallback, useSyncExternalStore } from 'react';
import { loadFastingDoc, type FastingDebt, type FastingDoc, type FastingPlan } from '../../domain/fasting';
import { createLocalStore } from '../../shared/lib/localStore';

/** Jours de Ramaḍān à rattraper et jeûnes choisis : rattachés au compte et synchronisés. */
export const fastingStore = createLocalStore<FastingDoc>('foi-pratique:fasting', loadFastingDoc, { syncKey: 'fasting' });

export function useFastingDoc() {
  const doc = useSyncExternalStore(fastingStore.subscribe, fastingStore.get, fastingStore.get);
  const setDebt = useCallback((debt: FastingDebt) => fastingStore.set(loadFastingDoc({ ...fastingStore.get(), ...debt })), []);
  const setPlan = useCallback((plan: FastingPlan) => fastingStore.set(loadFastingDoc({ ...fastingStore.get(), plan })), []);
  return { doc, setDebt, setPlan };
}
