import type { Dhikr } from './types';

/** Minuscules, sans accents ni signes diacritiques (ā, ṣ, ʿ…), pour comparer « dua » et « duʿāʾ ». */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٟ]/g, '') // accents latins et voyelles arabes
    .replace(/[ʿʾ’'`]/g, '')
    .toLowerCase()
    .trim();
}

/** Formules dont l'occasion, le titre, la traduction, la translittération, le texte arabe ou la référence contiennent tous les mots cherchés. */
export function searchAdhkar(items: readonly Dhikr[], query: string): Dhikr[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return items.filter((d) => {
    const haystack = normalize(
      [d.occasion, d.title, d.translation, d.transliteration, d.arabic, d.reference, d.merit].filter(Boolean).join(' '),
    );
    return words.every((w) => haystack.includes(w));
  });
}
