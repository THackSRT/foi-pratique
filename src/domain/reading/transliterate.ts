import { divineNameAt, has, hasTanwin, isHamza, isLengthening, isSilent, M, tokenize, vowelOf } from './script';

const LETTERS: Record<string, string> = {
  ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'ḥ', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 'ṣ', ض: 'ḍ',
  ط: 'ṭ', ظ: 'ẓ', ع: 'ʿ', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y', ى: 'y', ة: 't',
};
const LONG = { a: 'ā', i: 'ī', u: 'ū' } as const;

/**
 * Prononciation d'un mot lu seul, voyelle finale comprise, déduite des signes écrits.
 * Aide au déchiffrage : elle ne remplace pas l'écoute.
 */
export function transliterate(word: string): string {
  const t = tokenize(word);
  const divine = divineNameAt(t);
  let out = '';

  for (let i = 0; i < t.length; i++) {
    const cur = t[i];
    const next = t[i + 1];
    if (isSilent(cur)) continue;

    if (cur.letter === 'ٱ') {
      if (i > 0) continue; // Muet dès qu'une lettre le précède.
      if (next?.letter === 'ل') out += 'a';
      // Verbe : le début suit la voyelle de la troisième lettre (« iqraʾ », « usjud »).
      else out += t[2] && vowelOf(t[2]) === 'u' ? 'u' : 'i';
      continue;
    }

    // Lām de l'article : assimilé devant une lettre solaire, sinon prononcé.
    if (cur.letter === 'ل' && t[i - 1]?.letter === 'ٱ' && !vowelOf(cur)) {
      if (i + 1 === divine) continue;
      if (!has(cur, M.sukun) && has(next, M.shadda) && next.letter !== 'ل') {
        out += `${LETTERS[next.letter]}-`;
        out += LETTERS[next.letter] + vowelText(i + 1);
        i++;
        continue;
      }
      if (!has(cur, M.shadda)) {
        out += 'l-';
        continue;
      }
    }

    if (isLengthening(t, i)) {
      const v = vowelOf(t[i - 1])!;
      const short = out.at(-1);
      // Déjà allongée par un petit alif : rien à ajouter.
      if (short === v) out = out.slice(0, -1) + LONG[v];
      continue;
    }
    // Consonne nue devant une lettre doublée : assimilée (« عَبَدتُّمۡ » se lit ʿabattum).
    if (!cur.marks && !isHamza(cur) && i !== divine - 1 && has(next, M.shadda)) continue;
    if (cur.letter === 'ا') continue; // Support d'un tanwīn ou d'une voyelle déjà lue.

    const base = isHamza(cur) ? (i === 0 ? '' : 'ʾ') : (LETTERS[cur.letter] ?? '');
    // Doublée en début de mot : effet de la liaison avec le mot précédent, pas du mot lui-même.
    out += has(cur, M.shadda) && i > 0 ? base + base : base;
    out += i === divine ? 'ā' : vowelText(i);
  }
  return out;

  function vowelText(i: number): string {
    const cur = t[i];
    const v = vowelOf(cur);
    // « ٱلۡأٓخِرَة » : hamza suivie d'un alif, écrits ensemble.
    if (!v) return isHamza(cur) && has(cur, M.maddah) ? 'ā' : '';
    if (hasTanwin(cur)) return `${v}n`;
    const long =
      (v === 'a' && has(cur, M.daggerAlif)) || (v === 'u' && has(cur, M.smallWaw)) || (v === 'i' && has(cur, M.smallYa));
    return long ? LONG[v] : v;
  }
}
