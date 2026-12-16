import { useCallback, useSyncExternalStore } from 'react';
import { clampOffset } from '../../domain/hijri';
import { createLocalStore } from '../../shared/lib/localStore';

/**
 * Décalage du calendrier hégirien choisi sur cet appareil (observation locale du
 * croissant). Commun à toutes les applications : dates affichées, jeûne, calendrier.
 */
export const hijriOffsetStore = createLocalStore<number>('foi-pratique:hijri-offset', (raw) =>
  clampOffset(typeof raw === 'number' ? raw : 0),
);

export function useHijriOffset() {
  const offset = useSyncExternalStore(hijriOffsetStore.subscribe, hijriOffsetStore.get, hijriOffsetStore.get);
  const setOffset = useCallback((n: number) => hijriOffsetStore.set(clampOffset(n)), []);
  return { offset, setOffset };
}
