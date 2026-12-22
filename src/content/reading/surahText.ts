import { SURAHS } from '../surahs';
import data from './shortSurahs.json';

/**
 * Texte de al-Fātiḥa et des sourates 93 à 114, graphie ʿuthmānī, lecture de Ḥafṣ ʿan ʿĀṣim.
 * Comparé mot à mot entre deux éditions numériques indépendantes (fawazahmed0/quran-api et
 * quran-json) : même texte. Les signes de pause ne sont pas repris.
 */
const TEXT = data as Record<string, string[]>;

export const SHORT_SURAHS = [1, ...Array.from({ length: 22 }, (_, i) => 114 - i)].map(
  (id) => SURAHS.find((s) => s.id === id)!,
);

export const versesOf = (surah: number): string[] => TEXT[surah] ?? [];

/** Mot du Coran désigné par « sourate:verset:mot ». */
export function wordAt(ref: string): string {
  const [s, v, w] = ref.split(':').map(Number);
  const word = TEXT[s]?.[v - 1]?.split(' ')[w - 1];
  if (!word) throw new Error(`Mot introuvable : ${ref}`);
  return word;
}
