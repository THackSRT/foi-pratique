import { useCallback, useSyncExternalStore } from 'react';
import { loadFastingDebt, type FastingDebt } from '../../domain/fasting';
import { createLocalStore } from '../../shared/lib/localStore';

/** Jours de Ramaḍān à rattraper : rattachés au compte et synchronisés. */
export const fastingDebtStore = createLocalStore<FastingDebt>('foi-pratique:fasting', loadFastingDebt, { syncKey: 'fasting' });

export function useFastingDebt() {
  const debt = useSyncExternalStore(fastingDebtStore.subscribe, fastingDebtStore.get, fastingDebtStore.get);
  const setDebt = useCallback((next: FastingDebt) => fastingDebtStore.set(loadFastingDebt(next)), []);
  return { debt, setDebt };
}
