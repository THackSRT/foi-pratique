import type { Riwaya } from '../../domain/reading/riwaya';
import { versetRules } from '../../domain/reading/tajweed';
import { transliterate } from '../../domain/reading/transliterate';
import { SURAHS } from '../surahs';
import type { AnyRuleId } from './rules';
import hafs from './shortSurahs.json';
import warsh from './warshSurahs.json';

/**
 * Texte de al-Fātiḥa et des sourates 93 à 114, sans les signes de pause.
 *
 * - Ḥafṣ ʿan ʿĀṣim : comparé mot à mot entre deux éditions numériques indépendantes ;
 *   prononciation et règles sont déduites des signes à l'affichage.
 * - Warsh ʿan Nāfiʿ : texte du Complexe du Roi Fahd (Médine), préparé par
 *   `scripts/lecture-warsh.py` avec sa prononciation et ses règles. La numérotation des
 *   versets y est différente (compte de Médine).
 */
export interface QuranWord {
  text: string;
  sound: string;
  rules: AnyRuleId[];
}

type WarshWord = string[]; // [texte, prononciation, règles séparées par des espaces]
const HAFS = hafs as Record<string, string[]>;
const WARSH = warsh as { basmala: WarshWord[]; surahs: Record<string, WarshWord[][]>; fromHafs: Record<string, string> };

export const SHORT_SURAHS = [1, ...Array.from({ length: 22 }, (_, i) => 114 - i)].map(
  (id) => SURAHS.find((s) => s.id === id)!,
);

const fromWarsh = ([text, sound, rules]: WarshWord): QuranWord => ({
  text,
  sound,
  rules: rules ? (rules.split(' ') as AnyRuleId[]) : [],
});

function fromHafs(verse: string): QuranWord[] {
  const words = verse.split(' ');
  const rules = versetRules(words);
  return words.map((text, i) => ({ text, sound: transliterate(text), rules: rules[i] }));
}

/** Versets d'une sourate, découpés en mots. */
export function versesOf(surah: number, riwaya: Riwaya): QuranWord[][] {
  return riwaya === 'warsh'
    ? (WARSH.surahs[surah] ?? []).map((v) => v.map(fromWarsh))
    : (HAFS[surah] ?? []).map(fromHafs);
}

export const basmalaOf = (riwaya: Riwaya): string =>
  riwaya === 'warsh' ? WARSH.basmala.map((w) => w[0]).join(' ') : HAFS[1][0];

/**
 * Mot désigné par sa place chez Ḥafṣ (« sourate:verset:mot »), donné dans la lecture choisie
 * avec sa place dans celle-ci.
 */
export function wordAt(ref: string, riwaya: Riwaya): QuranWord & { place: string } {
  const target = riwaya === 'warsh' ? (WARSH.fromHafs[ref] ?? ref) : ref;
  const [s, v, w] = target.split(':').map(Number);
  let word: QuranWord | undefined;
  if (riwaya === 'warsh') {
    const raw = (v === 0 ? WARSH.basmala : WARSH.surahs[s]?.[v - 1])?.[w - 1];
    word = raw && fromWarsh(raw);
  } else {
    const text = HAFS[s]?.[v - 1]?.split(' ')[w - 1];
    word = text ? { text, sound: transliterate(text), rules: [] } : undefined;
  }
  if (!word) throw new Error(`Mot introuvable : ${ref}`);
  // La basmala n'est pas comptée comme verset dans le compte de Médine.
  return { ...word, place: v === 0 ? 'basmala' : `${s}:${v}` };
}
