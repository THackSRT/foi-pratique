import { describe, expect, it } from 'vitest';
import { versetRules } from '../../domain/reading/tajweed';
import { cardIdsOf, cardOf } from '../../features/reading/cards';
import { lessonsFor } from './lessons';
import { LETTERS } from './letters';
import { rulesFor } from './rules';
import { SHORT_SURAHS, versesOf, wordAt as wordIn } from './surahText';

const BOTH = ['hafs', 'warsh'] as const;
const LESSONS = lessonsFor('hafs');
const wordAt = (ref: string) => wordIn(ref, 'hafs').text;
const wordsOf = (ref: string) => {
  const [s, v] = ref.split(':').map(Number);
  return versesOf(s, 'hafs')[v - 1].map((w) => w.text);
};

describe('contenu de « Lire le Coran »', () => {
  it('a le bon nombre de versets pour chaque sourate', () => {
    for (const s of SHORT_SURAHS) expect(versesOf(s.id, 'hafs'), s.name).toHaveLength(s.ayat);
  });

  it.each(BOTH)('%s : enseigne chaque lettre une seule fois', (riwaya) => {
    expect(lessonsFor(riwaya).flatMap((l) => l.letters ?? []).sort()).toEqual(LETTERS.map((l) => l.char).sort());
  });

  it.each(BOTH)('%s : chaque carte des leçons a un contenu', (riwaya) => {
    for (const id of lessonsFor(riwaya).flatMap(cardIdsOf)) expect(cardOf(id, riwaya)?.answer, id).toBeTruthy();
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

  it.each(BOTH)('%s : montre chaque règle sur un exemple où elle s’applique vraiment', (riwaya) => {
    for (const r of rulesFor(riwaya).filter((x) => x.id !== 'tafkhim')) {
      for (const e of r.examples) {
        const [s, v, range] = e.split(':');
        const [from, to] = range.split('-').map(Number);
        const words = versesOf(Number(s), riwaya)[Number(v) - 1].slice(from - 1, to);
        expect(words, e).toHaveLength(to - from + 1);
        expect(words.flatMap((w) => w.rules), `${r.id} ${e}`).toContain(r.id);
      }
    }
  });

  it.each(BOTH)('%s : chaque règle repérée est expliquée et chaque mot a une prononciation', (riwaya) => {
    const known = new Set(rulesFor(riwaya).map((r) => r.id));
    for (const s of SHORT_SURAHS)
      for (const w of versesOf(s.id, riwaya).flat()) {
        expect(w.sound, w.text).toMatch(/^(\([aiu]\))?[a-zāēīūḥṣḍṭẓʿʾ-]+$/);
        for (const r of w.rules) expect(known.has(r), r).toBe(true);
      }
  });
});

describe('prononciation', () => {
  it.each([
    ['1:1:2', 'allāhi'], ['1:2:1', 'al-ḥamdu'], ['1:2:2', 'lillāhi'], ['1:2:4', 'al-ʿālamīna'], ['1:6:1', 'ihdinā'],
    ['1:6:2', 'aṣ-ṣirāṭa'], ['1:7:9', 'aḍ-ḍāllīna'], ['96:1:1', 'iqraʾ'], ['98:6:13', 'ulāʾika'], ['95:6:3', 'āmanū'],
    ['109:4:2', 'ana'], ['109:4:5', 'ʿabattum'], ['112:4:4', 'kufuwan'], ['110:1:2', 'jāʾa'], ['104:4:2', 'layunbadhanna'],
    ['93:6:4', 'faʾāwā'], ['99:7:6', 'yarahū'], ['94:5:4', 'yusran'], ['98:5:11', 'aṣ-ṣalāta'],
  ])('%s se lit %s', (ref, sound) => expect(wordIn(ref, 'hafs').sound).toBe(sound));
});

describe('lecture de Warsh', () => {
  it('suit le compte de versets de Médine', () => {
    // Même texte, coupé autrement : an-Naṣr identique, al-ʿAlaq a un verset de plus, al-Qāriʿa un de moins.
    const count = (id: number) => versesOf(id, 'warsh').length;
    expect([1, 96, 99, 101, 106, 107, 110].map(count)).toEqual([7, 20, 9, 10, 5, 6, 3]);
  });

  it('a un mot en face de chaque mot de Ḥafṣ', () => {
    const total = (r: 'hafs' | 'warsh') => SHORT_SURAHS.reduce((n, s) => n + versesOf(s.id, r).flat().length, 0);
    expect(total('hafs') - total('warsh')).toBe(4); // la basmala d'al-Fātiḥa, non comptée comme verset
  });

  it.each([
    ['1:1:1', 'bismi'], ['1:4:1', 'maliki'], ['1:6:1', 'ihdinā'], ['1:7:2', 'alladhīna'], ['112:4:4', 'kufuʾan'],
    ['104:3:1', 'yaḥsibu'], ['111:4:2', 'ḥammālatu'], ['98:6:16', 'al-barīʾati'], ['95:4:3', 'alinsāna'],
    ['93:4:5', 'alūlē'], ['113:1:1', 'qula'], ['113:1:2', '(a)ʿūdhu'], ['98:1:11', 'tātiyahumu'], ['107:1:1', 'arāyta'],
    ['95:6:6', 'falahumū'], ['93:11:4', 'faḥaddith'], ['94:5:4', 'yusran'], ['97:2:2', 'adrēka'], ['93:7:2', 'ḍāllan'],
    ['104:2:3', 'mālan'], ['93:2:1', 'wallayli'], ['112:1:3', 'allāhu'], ['1:2:2', 'lillāhi'],
  ])('%s se lit %s', (ref, sound) => expect(wordIn(ref, 'warsh').sound).toBe(sound));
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
