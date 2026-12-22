import { letterOf } from '../../content/reading/letters';
import { LESSONS, type Lesson } from '../../content/reading/lessons';
import { wordAt } from '../../content/reading/surahText';
import { transliterate } from '../../domain/reading/transliterate';

export interface ReadingCard {
  id: string;
  front: string;
  answer: string;
  detail: string;
}

const SIGNS = new Map(LESSONS.flatMap((l) => l.signs ?? []).map((s) => [s.id, s]));

export const cardIdsOf = (l: Lesson): string[] => [
  ...(l.letters ?? []).map((c) => `letter:${c}`),
  ...(l.signs ?? []).map((s) => `sign:${s.id}`),
  // Les mots de « Attacher les lettres » se lisent à la leçon suivante.
  ...(l.id === 'formes' ? [] : (l.words ?? [])).map((w) => `word:${w}`),
];

/** Contenu d'une carte, ou null si elle n'existe plus dans les leçons. */
export function cardOf(id: string): ReadingCard | null {
  const cut = id.indexOf(':');
  const [kind, key] = [id.slice(0, cut), id.slice(cut + 1)];
  if (kind === 'letter') {
    const l = letterOf(key);
    return l ? { id, front: l.char, answer: `${l.name} : ${l.sound}`, detail: l.hint } : null;
  }
  if (kind === 'sign') {
    const s = SIGNS.get(key);
    return s ? { id, front: s.arabic, answer: s.sound, detail: `${s.name}. ${s.note}` } : null;
  }
  if (kind === 'word') {
    try {
      const word = wordAt(key);
      const [s, v] = key.split(':');
      return { id, front: word, answer: transliterate(word), detail: `Coran ${s}:${v}` };
    } catch {
      return null;
    }
  }
  return null;
}
