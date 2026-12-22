import { divineNameAt, has, hasTanwin, isHamza, isLengthening, isSilent, M, tokenize, vowelOf, type Token } from './script';

/** Règles repérables d'après le texte (lecture de Ḥafṣ). Leur explication est dans `content/reading/rules.ts`. */
export type RuleId =
  | 'izhar'
  | 'idgham-ghunna'
  | 'idgham-sans-ghunna'
  | 'iqlab'
  | 'ikhfa'
  | 'ikhfa-shafawi'
  | 'idgham-shafawi'
  | 'izhar-shafawi'
  | 'ghunna'
  | 'qalqala'
  | 'lam-solaire'
  | 'lam-lunaire'
  | 'nom-allah'
  | 'madd-muttasil'
  | 'madd-munfasil'
  | 'madd-lazim'
  | 'madd-arid';

const THROAT = 'هعحغخ';
const QALQALA = 'قطبجد';

function nunRule(next: Token | undefined, sameWord: boolean): RuleId | null {
  if (!next) return null;
  if (isHamza(next) || THROAT.includes(next.letter)) return 'izhar';
  if ('ينمو'.includes(next.letter)) return sameWord ? 'izhar' : 'idgham-ghunna';
  if ('لر'.includes(next.letter)) return sameWord ? 'izhar' : 'idgham-sans-ghunna';
  if (next.letter === 'ب') return 'iqlab';
  return /[تثجدذزسشصضطظفقك]/.test(next.letter) ? 'ikhfa' : null;
}

const quiescent = (t: Token) => !vowelOf(t) && !has(t, M.shadda) && !isSilent(t);

/** Règles de chaque mot d'un verset lu en liaison, avec un arrêt à la fin. */
export function versetRules(words: readonly string[]): RuleId[][] {
  const tokens = words.map(tokenize);
  return tokens.map((t, w) => {
    const found = new Set<RuleId>();
    const add = (r: RuleId | null) => r && found.add(r);
    const nextWord = tokens[w + 1];
    const following = (i: number) => {
      // On saute les lettres écrites mais muettes (alif après tanwīn ou après wāw).
      let j = i + 1;
      while (t[j] && (isSilent(t[j]) || (hasTanwin(t[i]) && /[اى]/.test(t[j].letter)))) j++;
      return t[j] ? { token: t[j], same: true } : { token: nextWord?.[0], same: false };
    };

    t.forEach((cur, i) => {
      const { token: next, same } = following(i);
      if (hasTanwin(cur) || (cur.letter === 'ن' && quiescent(cur))) add(nunRule(next, same));
      if (cur.letter === 'م' && quiescent(cur) && next && next.letter !== 'ٱ') {
        add(next.letter === 'ب' ? 'ikhfa-shafawi' : next.letter === 'م' ? 'idgham-shafawi' : 'izhar-shafawi');
      }
      if ('نم'.includes(cur.letter) && has(cur, M.shadda) && i > 0) add('ghunna');

      const stop = !next && !hasTanwinAlif(t, i);
      if (QALQALA.includes(cur.letter) && (has(cur, M.sukun) || stop)) add('qalqala');

      if (cur.letter === 'ل' && t[i - 1]?.letter === 'ٱ' && !vowelOf(cur) && i + 1 !== divineNameAt(t)) {
        if (has(cur, M.sukun)) add('lam-lunaire');
        else if (has(t[i + 1], M.shadda)) add('lam-solaire');
      }

      // Signe du madd : la voyelle longue rencontre une hamza ou un sukūn.
      if (has(cur, M.maddah) && !isHamza(cur)) {
        const after = t[i + 1];
        // « يَٰٓأَيُّهَا » : un seul mot à l'écrit, deux pour la règle (yā + ayyuhā).
        if (i === 0 && cur.letter === 'ي' && isHamza(after)) add('madd-munfasil');
        else if (after && isHamza(after)) add('madd-muttasil');
        else if (after && (has(after, M.shadda) || has(after, M.sukun))) add('madd-lazim');
        else if (isHamza(following(i).token)) add('madd-munfasil');
      }
    });

    if (divineNameAt(t) >= 0) add('nom-allah');

    // Arrêt en fin de verset : voyelle longue juste avant la dernière lettre.
    if (!nextWord) {
      const last = t.length - 1;
      const before = t[last - 1];
      const longBefore =
        before && (isLengthening(t, last - 1) || (has(before, M.daggerAlif) && !hasTanwin(before)) || divineNameAt(t) === last - 1);
      if (longBefore && !isLengthening(t, last) && !isSilent(t[last]) && !hasTanwinAlif(t, last - 1) && vowelOf(t[last]))
        if (!has(t[last], M.smallWaw) || t[last].letter === 'ه') add('madd-arid');
    }
    return [...found];
  });
}

/** Tanwīn « -an » suivi d'un alif : à l'arrêt on prolonge le « a », la consonne garde sa voyelle. */
function hasTanwinAlif(t: readonly Token[], i: number): boolean {
  return hasTanwin(t[i]) && t[i + 1]?.letter === 'ا';
}
