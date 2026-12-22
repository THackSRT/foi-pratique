import { describe, expect, it } from 'vitest';
import { versetRules } from '../../domain/reading/tajweed';
import { transliterate } from '../../domain/reading/transliterate';
import { LESSONS } from './lessons';
import { LETTERS } from './letters';
import { RULES } from './rules';
import { SHORT_SURAHS, versesOf, wordAt } from './surahText';

const wordsOf = (ref: string) => {
  const [s, v] = ref.split(':').map(Number);
  return versesOf(s)[v - 1].split(' ');
};

describe('contenu de « Lire le Coran »', () => {
  it('a le bon nombre de versets pour chaque sourate', () => {
    for (const s of SHORT_SURAHS) expect(versesOf(s.id), s.name).toHaveLength(s.ayat);
  });

  it('enseigne chaque lettre une seule fois', () => {
    expect(LESSONS.flatMap((l) => l.letters ?? []).sort()).toEqual(LETTERS.map((l) => l.char).sort());
  });

  it('n’emploie dans les exercices que des signes déjà enseignés', () => {
    const taught: Record<string, string> = {
      fatha: '\u064e', kasra: '\u0650', damma: '\u064f', sukun: '\u06e1', shadda: '\u0651',
      tanwin: '\u064b\u064c\u064d\u08f0\u08f1\u08f2', petites: '\u0670\u06e5\u06e6', article: '\u0671',
      mushaf: '\u06df\u0653\u06e2\u06ed',
    };
    let known = '\u0654\u0655\u0640';
    for (const l of LESSONS) {
      known += taught[l.id] ?? '';
      if (l.id === 'formes') continue;
      for (const ref of l.words ?? []) {
        const signs = [...wordAt(ref).normalize('NFD')].filter((c) => c === '\u0671' || /\p{Mn}|\p{Lm}/u.test(c));
        expect(signs.filter((c) => !known.includes(c)), `${l.id} ${ref} ${wordAt(ref)}`).toEqual([]);
      }
    }
  });

  it('montre chaque règle de tajwīd sur un exemple où elle s’applique vraiment', () => {
    for (const r of RULES.filter((x) => x.id !== 'tafkhim')) {
      for (const e of r.examples) {
        const [from, to] = e.split(':')[2].split('-').map(Number);
        const found = versetRules(wordsOf(e)).slice(from - 1, to).flat();
        expect(found, `${r.id} ${e}`).toContain(r.id);
      }
    }
  });
});

describe('prononciation', () => {
  it.each([
    ['1:1:2', 'allāhi'], ['1:2:1', 'al-ḥamdu'], ['1:2:2', 'lillāhi'], ['1:2:4', 'al-ʿālamīna'], ['1:6:1', 'ihdinā'],
    ['1:6:2', 'aṣ-ṣirāṭa'], ['1:7:9', 'aḍ-ḍāllīna'], ['96:1:1', 'iqraʾ'], ['98:6:13', 'ulāʾika'], ['95:6:3', 'āmanū'],
    ['109:4:2', 'ana'], ['109:4:5', 'ʿabattum'], ['112:4:4', 'kufuwan'], ['110:1:2', 'jāʾa'], ['104:4:2', 'layunbadhanna'],
    ['93:6:4', 'faʾāwā'], ['99:7:6', 'yarahū'], ['94:5:4', 'yusran'], ['98:5:11', 'aṣ-ṣalāta'],
  ])('%s se lit %s', (ref, sound) => expect(transliterate(wordAt(ref))).toBe(sound));

  it('transcrit toutes les lettres des sourates', () => {
    for (const s of SHORT_SURAHS)
      for (const w of versesOf(s.id).join(' ').split(' ')) expect(transliterate(w), w).toMatch(/^[a-zāīūḥṣḍṭẓʿʾ-]+$/);
  });
});

describe('règles de tajwīd', () => {
  const at = (ref: string) => versetRules(wordsOf(ref))[Number(ref.split(':')[2]) - 1];
  it('distingue les règles du nūn', () => {
    expect(at('1:7:3')).toContain('izhar');
    expect(at('112:4:2')).toEqual(['idgham-sans-ghunna']);
    expect(at('98:4:7')).toEqual(['iqlab']);
    expect(at('113:2:1')).toEqual(['ikhfa']);
  });
  it('distingue les madd', () => {
    expect(at('1:7:9')).toEqual(expect.arrayContaining(['madd-lazim', 'madd-arid', 'lam-solaire']));
    expect(at('97:4:2')).toContain('madd-muttasil');
    expect(at('104:3:3')).toEqual(['madd-munfasil']);
    expect(at('109:1:2')).toEqual(['madd-munfasil']);
  });
  it('n’invente pas de qalqala quand le tanwīn devient « ā » à l’arrêt', () => {
    expect(at('110:2:7')).toEqual([]);
    expect(at('112:1:4')).toEqual(['qalqala']);
  });
});
