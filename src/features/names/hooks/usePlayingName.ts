import { useSyncExternalStore } from 'react';
import { nameAudio } from '../nameAudio';

/** Identifiant du nom en cours de lecture, ou null. */
export function usePlayingName(): number | null {
  return useSyncExternalStore(nameAudio.subscribe, () => nameAudio.playingId, () => null);
}
