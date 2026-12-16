import { createLocalStore } from '../../shared/lib/localStore';

/** Où en est l'écoute : propre à l'appareil, comme un marque-page audio. */
export interface QuranPlayerState {
  surah: number | null;
  /** Position en secondes dans la sourate. */
  position: number;
  /** Enchaîner la sourate disponible suivante. */
  continuous: boolean;
}

export const quranPlayerStore = createLocalStore<QuranPlayerState>('foi-pratique:quran-player', (raw) => {
  const r = (raw ?? {}) as Partial<QuranPlayerState>;
  const surah = typeof r.surah === 'number' && r.surah >= 1 && r.surah <= 114 ? r.surah : null;
  const position = typeof r.position === 'number' && Number.isFinite(r.position) && r.position > 0 ? r.position : 0;
  return { surah, position, continuous: r.continuous !== false };
});
