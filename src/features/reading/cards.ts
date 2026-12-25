import { letterOf } from '../../content/reading/letters';
import { lessonsFor, type Lesson } from '../../content/reading/lessons';
import { wordAt } from '../../content/reading/surahText';
import type { Riwaya } from '../../domain/reading/riwaya';

export interface ReadingCard {
  id: string;
  front: string;
  answer: string;
  detail: string;
}

const signsOf = (riwaya: Riwaya) => new Map(lessonsFor(riwaya).flatMap((l) => l.signs ?? []).map((s) => [s.id, s]));
const SIGNS = { hafs: signsOf('hafs'), warsh: signsOf('warsh') };

export const cardIdsOf = (l: Lesson): string[] => [
  ...(l.letters ?? []).map((c) => `letter:${c}`),
  ...(l.signs ?? []).map((s) => `sign:${s.id}`),
  // Les mots de « Attacher les lettres » se lisent à la leçon suivante.
  ...(l.id === 'formes' ? [] : (l.words ?? [])).map((w) => `word:${w}`),
];

/** Contenu d'une carte dans la lecture choisie, ou null si cette lecture ne l'emploie pas. */
export function cardOf(id: string, riwaya: Riwaya): ReadingCard | null {
  const cut = id.indexOf(':');
  const [kind, key] = [id.slice(0, cut), id.slice(cut + 1)];
  if (kind === 'letter') {
    const l = letterOf(key);
    return l ? { id, front: l.char, answer: `${l.name} : ${l.sound}`, detail: l.hint } : null;
  }
  if (kind === 'sign') {
    const s = SIGNS[riwaya].get(key);
    return s ? { id, front: s.arabic, answer: s.sound, detail: `${s.name}. ${s.note}` } : null;
  }
  if (kind === 'word') {
    try {
      const word = wordAt(key, riwaya);
      return { id, front: word.text, answer: word.sound, detail: `Coran, ${word.place}` };
    } catch {
      return null;
    }
  }
  return null;
}
