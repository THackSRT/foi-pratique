/**
 * Récitation audio du Coran.
 *
 * Récitateur d'après les métadonnées des fichiers (51 sur 91 les portent ; les
 * autres ont été réencodés sans métadonnées) : Anas al-Malik, enregistrement
 * diffusé par le réseau de sites Midad (midad.com), 1439 H.
 */
export const RECITER = {
  name: 'Anas al-Malik',
  arabic: 'أنس المالك',
  source: 'midad.com',
};

/** Sourates présentes dans le dossier de récitation (91 sur 114). */
export const AVAILABLE_SURAHS: ReadonlySet<number> = new Set([
  2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35,
  36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64,
  65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93,
  96, 98,
]);

/**
 * Adresse des fichiers : VITE_QURAN_AUDIO_URL (hébergement en ligne, par exemple
 * un espace de stockage) ou, en développement, le dossier local servi par Vite.
 */
const BASE = ((import.meta.env.VITE_QURAN_AUDIO_URL as string | undefined) || '/quran-audio').replace(/\/+$/, '');

export const surahAudioUrl = (id: number) => `${BASE}/${String(id).padStart(3, '0')}.mp3`;
