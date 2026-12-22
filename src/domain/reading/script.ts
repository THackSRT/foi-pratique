/**
 * Lecture du texte coranique vocalisé (graphie ʿuthmānī, lecture de Ḥafṣ ʿan ʿĀṣim).
 * Découpe un mot en lettres accompagnées de leurs signes, base commune de la
 * translittération et du repérage des règles de tajwīd.
 */

export interface Token {
  /** Lettre seule, hamza portée comprise (« أ », « ئ »). */
  letter: string;
  /** Signes portés par la lettre. */
  marks: string;
}

export const M = {
  fatha: '\u064e',
  damma: '\u064f',
  kasra: '\u0650',
  shadda: '\u0651',
  sukun: '\u06e1',
  /** Petit cercle : lettre écrite mais jamais prononcée. */
  silent: '\u06df',
  /** Lettre muette en liaison (« أَنَا۠ »). */
  silentLinked: '\u06e0',
  maddah: '\u0653',
  hamzaAbove: '\u0654',
  daggerAlif: '\u0670',
  smallMeem: '\u06e2',
  smallMeemLow: '\u06ed',
  smallWaw: '\u06e5',
  smallYa: '\u06e6',
} as const;

const TANWIN_A = /[\u064b\u08f0]/;
const TANWIN_U = /[\u064c\u08f1]/;
const TANWIN_I = /[\u064d\u08f2]/;

const isMark = (c: string) => /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/.test(c);

export function tokenize(word: string): Token[] {
  const out: Token[] = [];
  for (const c of word.normalize('NFC')) {
    if (isMark(c)) {
      if (out.length) out[out.length - 1].marks += c;
    } else if (c === 'آ') {
      // Alif surmonté du signe du madd, que l'Unicode fond en un seul caractère.
      out.push({ letter: 'ا', marks: M.maddah });
    } else out.push({ letter: c, marks: '' });
  }
  return out;
}

export const has = (t: Token | undefined, mark: string): boolean => !!t && t.marks.includes(mark);

/** Voyelle brève portée par la lettre (celle du tanwīn comprise). */
export function vowelOf(t: Token): 'a' | 'i' | 'u' | null {
  if (has(t, M.fatha) || TANWIN_A.test(t.marks)) return 'a';
  if (has(t, M.damma) || TANWIN_U.test(t.marks)) return 'u';
  if (has(t, M.kasra) || TANWIN_I.test(t.marks)) return 'i';
  return null;
}

/** La lettre porte-t-elle un tanwīn ? Devant bāʾ, il s'écrit voyelle + petit mīm. */
export function hasTanwin(t: Token): boolean {
  if (TANWIN_A.test(t.marks) || TANWIN_U.test(t.marks) || TANWIN_I.test(t.marks)) return true;
  return vowelOf(t) !== null && (has(t, M.smallMeem) || has(t, M.smallMeemLow));
}

export const isHamza = (t: Token | undefined): boolean =>
  !!t && (/[ءأإؤئ]/.test(t.letter) || has(t, M.hamzaAbove));

export const isSilent = (t: Token): boolean => has(t, M.silent) || has(t, M.silentLinked);

/** Lettre qui ne fait qu'allonger la voyelle précédente (alif, wāw, yāʾ ou petit alif). */
export function isLengthening(tokens: readonly Token[], i: number): boolean {
  const t = tokens[i];
  const prev = tokens[i - 1];
  if (!prev || isSilent(t) || isHamza(t) || has(t, M.sukun) || has(t, M.shadda) || vowelOf(t)) return false;
  const before = hasTanwin(prev) ? null : vowelOf(prev);
  if (t.letter === 'ا') return before === 'a';
  if (t.letter === 'و') return before === 'u' || (before === 'a' && has(t, M.daggerAlif));
  if (t.letter === 'ي' || t.letter === 'ى') return before === 'i' || before === 'a';
  // Tatweel qui ne porte qu'un petit alif.
  if (t.letter === 'ـ') return before === 'a' && has(t, M.daggerAlif);
  return false;
}

/** « ٱللَّه » et ses formes préfixées (« لِلَّهِ », « بِٱللَّهِ »). Renvoie l'indice du lām doublé, ou -1. */
export function divineNameAt(tokens: readonly Token[]): number {
  const n = tokens.length;
  if (n < 3) return -1;
  const [a, l, h] = [tokens[n - 3], tokens[n - 2], tokens[n - 1]];
  const ok =
    h.letter === 'ه' && !has(h, M.smallWaw) && !has(h, M.smallYa) &&
    l.letter === 'ل' && has(l, M.shadda) && has(l, M.fatha) && a.letter === 'ل' && !has(a, M.shadda);
  return ok ? n - 2 : -1;
}
