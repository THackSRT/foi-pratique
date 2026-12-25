import type { Riwaya } from '../../domain/reading/riwaya';

/**
 * Leçons de lecture, de la première lettre à l'arrêt en fin de verset.
 * Chaque mot d'exercice est désigné par sa place dans le Coran (« sourate:verset:mot ») :
 * son texte vient de `surahText.ts`, il n'est jamais recopié à la main. La place est celle de
 * Ḥafṣ, même pour Warsh : la correspondance est faite par `wordAt`.
 */
export interface LessonSign {
  id: string;
  /** Signe ou syllabe affiché. */
  arabic: string;
  name: string;
  sound: string;
  note: string;
}

export interface Lesson {
  id: string;
  title: string;
  part: 'lettres' | 'voyelles' | 'mots';
  intro: string;
  letters?: string[];
  signs?: LessonSign[];
  words?: string[];
  /** Prononciation à l'arrêt, quand elle diffère de la lecture en liaison. */
  pauses?: { ref: string; pause: string }[];
  tip?: string;
}

export const PARTS: { id: Lesson['part']; title: string }[] = [
  { id: 'lettres', title: '1. Les lettres' },
  { id: 'voyelles', title: '2. Les voyelles et les signes' },
  { id: 'mots', title: '3. Lire les mots du Coran' },
];

/** Leçons telles que Ḥafṣ les demande ; Warsh en adapte certaines plus bas. */
const HAFS_LESSONS: Lesson[] = [
  { id: 'l1', part: 'lettres', title: 'Alif, bāʾ, tāʾ, thāʾ', letters: ['ا', 'ب', 'ت', 'ث'], intro: 'L’arabe se lit de droite à gauche. Les trois dernières lettres ont le même corps : seuls les points changent. Un point dessous : b. Deux dessus : t. Trois dessus : th.' },
  { id: 'l2', part: 'lettres', title: 'Jīm, ḥāʾ, khāʾ', letters: ['ج', 'ح', 'خ'], intro: 'Même corps encore : un point à l’intérieur pour j, aucun pour ḥ, un point dessus pour kh.' },
  { id: 'l3', part: 'lettres', title: 'Dāl, dhāl, rāʾ, zāy', letters: ['د', 'ذ', 'ر', 'ز'], intro: 'Quatre lettres qui ne s’attachent jamais à la suivante. Dāl et dhāl forment un angle posé sur la ligne ; rāʾ et zāy descendent dessous.' },
  { id: 'l4', part: 'lettres', title: 'Sīn, shīn, ṣād, ḍād', letters: ['س', 'ش', 'ص', 'ض'], intro: 'Sīn et shīn ont trois petites dents. Ṣād et ḍād ont une boucle : ce sont des lettres lourdes, dites la bouche pleine.' },
  { id: 'l5', part: 'lettres', title: 'Ṭāʾ, ẓāʾ, ʿayn, ghayn', letters: ['ط', 'ظ', 'ع', 'غ'], intro: 'Ṭāʾ et ẓāʾ portent un trait vertical. ʿAyn et ghayn viennent de la gorge et changent beaucoup de forme au milieu d’un mot.' },
  { id: 'l6', part: 'lettres', title: 'Fāʾ, qāf, kāf, lām', letters: ['ف', 'ق', 'ك', 'ل'], intro: 'Un point pour f, deux pour q. Ne confonds pas qāf, lourd et au fond, avec kāf, léger.' },
  { id: 'l7', part: 'lettres', title: 'Mīm, nūn, hāʾ, wāw, yāʾ, hamza', letters: ['م', 'ن', 'ه', 'و', 'ي', 'ء'], intro: 'Les dernières lettres. La hamza est une lettre à part entière : elle s’écrit seule ou portée par un alif, un wāw ou un yāʾ sans points.' },
  {
    id: 'formes', part: 'lettres', title: 'Attacher les lettres',
    intro: 'Dans un mot, les lettres s’attachent et changent de forme : début, milieu, fin. Le corps se raccourcit, mais les points restent : ce sont eux qui te guident. Six lettres refusent de s’attacher à la suivante : ا د ذ ر ز و.',
    words: ['96:1:5', '104:2:2', '113:5:5', '111:2:6'],
    tip: 'Pour l’instant, reconnais seulement chaque lettre dans ces mots. Tu les liras à la leçon suivante.',
  },
  {
    id: 'fatha', part: 'voyelles', title: 'La fatḥa : « a »',
    intro: 'Les voyelles brèves sont de petits signes posés sur la lettre. La fatḥa, un trait au-dessus, se lit « a », court.',
    signs: [{ id: 'fatha', arabic: 'بَ', name: 'Fatḥa', sound: 'ba', note: 'Un trait au-dessus de la lettre.' }],
    words: ['96:1:5', '104:2:2', '105:1:4', '113:5:5', '111:2:6', '113:3:5', '96:12:2'],
  },
  {
    id: 'kasra', part: 'voyelles', title: 'La kasra : « i »',
    intro: 'Le même trait, mais sous la lettre : « i », court.',
    signs: [{ id: 'kasra', arabic: 'بِ', name: 'Kasra', sound: 'bi', note: 'Un trait au-dessous de la lettre.' }],
    words: ['109:6:3', '114:2:1', '98:8:20', '97:5:2', '93:4:4'],
  },
  {
    id: 'damma', part: 'voyelles', title: 'La ḍamma : « ou »',
    intro: 'Un petit wāw au-dessus de la lettre : « ou », court, les lèvres arrondies. Dans la transcription, il s’écrit « u ».',
    signs: [{ id: 'damma', arabic: 'بُ', name: 'Ḍamma', sound: 'bu', note: 'Un petit wāw au-dessus. Se lit « bou ».' }],
    words: ['108:3:3', '101:7:1', '98:5:7'],
  },
  {
    id: 'longues', part: 'voyelles', title: 'Les voyelles longues',
    intro: 'Alif après « a », yāʾ après « i », wāw après « ou » : la voyelle dure deux temps au lieu d’un. C’est le madd naturel. La durée change le sens d’un mot : prends l’habitude de compter.',
    signs: [
      { id: 'long-a', arabic: 'بَا', name: 'Alif de prolongation', sound: 'bā', note: 'Fatḥa puis alif.' },
      { id: 'long-i', arabic: 'بِي', name: 'Yāʾ de prolongation', sound: 'bī', note: 'Kasra puis yāʾ.' },
      { id: 'long-u', arabic: 'بُو', name: 'Wāw de prolongation', sound: 'bū', note: 'Ḍamma puis wāw.' },
    ],
    words: ['96:11:3', '99:3:1', '111:1:3', '113:1:2', '101:4:2', '95:2:2', '107:5:5', '105:3:4'],
  },
  {
    id: 'sukun', part: 'voyelles', title: 'Le sukūn : pas de voyelle',
    intro: 'Le sukūn dit que la lettre n’a pas de voyelle : on la joint à la précédente. Dans le muṣḥaf, il a la forme d’une petite tête de khāʾ. Avec wāw ou yāʾ après un « a », on obtient « aw » et « ay ».',
    signs: [
      { id: 'sukun', arabic: 'أَبۡ', name: 'Sukūn', sound: 'ab', note: 'La lettre se prononce sans voyelle.' },
      { id: 'aw', arabic: 'أَوۡ', name: 'Wāw après « a »', sound: 'aw', note: 'Ne dis pas « ô ».' },
      { id: 'ay', arabic: 'أَيۡ', name: 'Yāʾ après « a »', sound: 'ay', note: 'Ne dis pas « é ».' },
    ],
    words: ['1:1:1', '1:5:2', '94:1:2', '94:1:4', '96:5:5', '1:4:2', '1:7:5', '97:2:4', '1:5:4', '102:3:3'],
  },
  {
    id: 'shadda', part: 'voyelles', title: 'La shadda : lettre doublée',
    intro: 'La lettre se prononce deux fois : une fois sans voyelle, une fois avec. Appuie un instant dessus.',
    signs: [{ id: 'shadda', arabic: 'أَبَّ', name: 'Shadda', sound: 'abba', note: 'Un petit « w » arrondi au-dessus de la lettre.' }],
    words: ['1:2:3', '95:5:1', '94:6:1', '96:4:2', '1:5:1', '97:4:8', '95:7:2', '96:15:1'],
  },
  {
    id: 'tanwin', part: 'voyelles', title: 'Le tanwīn : « an, in, un »',
    intro: 'La voyelle finale doublée ajoute un « n » qui s’entend mais ne s’écrit pas. Avec la fatḥa, un alif suit souvent : il ne s’allonge pas en liaison. Dans le muṣḥaf, les deux traits sont parfois décalés : cela annonce une règle de tajwīd.',
    signs: [
      { id: 'tanwin-a', arabic: 'بًا', name: 'Tanwīn fatḥa', sound: 'ban', note: 'Deux traits au-dessus.' },
      { id: 'tanwin-i', arabic: 'بٍ', name: 'Tanwīn kasra', sound: 'bin', note: 'Deux traits au-dessous.' },
      { id: 'tanwin-u', arabic: 'بٌ', name: 'Tanwīn ḍamma', sound: 'bun', note: 'Se lit « boun ».' },
    ],
    words: ['95:6:7', '101:11:1', '94:5:4', '96:2:4', '100:5:3', '103:2:4', '111:3:4'],
  },
  {
    id: 'petites', part: 'mots', title: 'Le petit alif et ses voisins',
    intro: 'Le muṣḥaf note certaines voyelles longues par de petites lettres. Elles durent deux temps, comme les autres. Un yāʾ sans points en fin de mot (ى) se lit « ā » après une fatḥa.',
    signs: [
      { id: 'petit-alif', arabic: 'هَٰ', name: 'Petit alif', sound: 'hā', note: 'Un trait vertical : « a » long.' },
      { id: 'petit-waw', arabic: 'هُۥ', name: 'Petit wāw', sound: 'hū', note: '« ou » long, surtout après le hāʾ final.' },
      { id: 'petit-ya', arabic: 'هِۦ', name: 'Petit yāʾ', sound: 'hī', note: '« i » long, surtout après le hāʾ final.' },
    ],
    words: ['1:4:1', '1:7:1', '107:2:1', '114:3:1', '109:3:3', '93:2:3', '100:4:2', '99:7:6'],
  },
  {
    id: 'hamza', part: 'mots', title: 'La hamza et le tāʾ marbūṭa',
    intro: 'La hamza change de support (أ إ ؤ ئ ء) mais pas de son. Le tāʾ marbūṭa (ة), toujours en fin de mot, se lit « t » en liaison et « h » à l’arrêt.',
    signs: [
      { id: 'hamza-supports', arabic: 'أَ إِ أُ', name: 'Hamza sur alif', sound: 'a, i, u', note: 'C’est la voyelle qui donne le son, pas l’alif.' },
      { id: 'ta-marbuta', arabic: 'ةُ', name: 'Tāʾ marbūṭa', sound: 'tu', note: '« t » en liaison, « h » à l’arrêt.' },
    ],
    words: ['108:3:2', '96:9:1', '98:1:11', '97:4:5', '97:1:4', '93:11:2'],
  },
  {
    id: 'article', part: 'mots', title: 'L’alif de liaison et l’article « al- »',
    intro: 'L’alif surmonté d’une petite boucle (ٱ) se prononce seulement si tu commences par ce mot ; après un autre mot, il disparaît. L’article garde son « l » devant les lettres lunaires (al-qamar) et le perd devant les lettres solaires, qui se doublent (ash-shams).',
    signs: [
      { id: 'wasl', arabic: 'ٱ', name: 'Hamzat al-waṣl', sound: 'a, i, u', note: 'Muet en liaison : bismi + allāhi donne « bismillāhi ».' },
      { id: 'al-lunaire', arabic: 'ٱلۡ', name: 'Article devant une lettre lunaire', sound: 'al-', note: 'Le lām porte un sukūn : on l’entend.' },
      { id: 'al-solaire', arabic: 'ٱلنَّ', name: 'Article devant une lettre solaire', sound: 'an-na', note: 'Le lām n’a aucun signe : on ne l’entend pas.' },
    ],
    words: ['1:2:1', '1:2:4', '97:5:5', '113:1:4', '1:1:3', '1:4:3', '114:1:4', '1:1:2', '1:6:1', '96:1:1', '103:1:1', '96:4:3'],
  },
  {
    id: 'mushaf', part: 'mots', title: 'Les autres signes du muṣḥaf',
    intro: 'Quelques signes disent ce qu’il faut taire ou prolonger. Tu les retrouveras dans presque chaque page.',
    signs: [
      { id: 'muet', arabic: 'وا۟', name: 'Petit cercle', sound: 'muet', note: 'La lettre est écrite mais ne se lit pas.' },
      { id: 'maddah', arabic: 'مَآ', name: 'Signe du madd', sound: 'mā…', note: 'Prolonge au-delà de deux temps : voir les règles de madd dans Tajwīd.' },
      { id: 'petit-mim', arabic: 'مِنۢ', name: 'Petit mīm', sound: 'mim', note: 'Le « n » devient « m » devant un bāʾ.' },
    ],
    words: ['98:1:4', '95:6:3', '98:6:13', '110:1:2', '109:2:1', '98:4:7', '104:4:2'],
  },
  {
    id: 'arret', part: 'mots', title: 'S’arrêter en fin de verset',
    intro: 'À l’arrêt, la dernière voyelle brève tombe. Un tanwīn « -un » ou « -in » disparaît, « -an » devient « ā », et le tāʾ marbūṭa devient « h ». L’application écrit la voyelle finale : c’est à toi de l’enlever en t’arrêtant.',
    pauses: [
      { ref: '112:1:4', pause: 'aḥad' },
      { ref: '1:2:4', pause: 'al-ʿālamīn' },
      { ref: '103:2:4', pause: 'khusr' },
      { ref: '110:2:7', pause: 'afwājā' },
      { ref: '94:5:4', pause: 'yusrā' },
      { ref: '101:11:2', pause: 'ḥāmiyah' },
    ],
    tip: 'Tu peux maintenant passer aux sourates : commence par al-Ikhlāṣ, al-Falaq et an-Nās.',
  },
];

/** Ce qui change quand on apprend avec le muṣḥaf de Warsh. */
const WARSH_CHANGES: Record<string, Partial<Lesson>> = {
  l6: {
    intro: 'Attention, le muṣḥaf de Warsh place les points autrement : fāʾ a son point dessous et qāf un seul point dessus. En fin de mot, les deux n’ont pas de point. Ne confonds pas qāf, lourd et au fond, avec kāf, léger.',
  },
  l7: {
    intro: 'Les dernières lettres. Dans le muṣḥaf de Warsh, nūn et yāʾ perdent leurs points en fin de mot. La hamza est une lettre à part entière : elle s’écrit seule ou portée par un alif, un wāw ou un yāʾ.',
  },
  fatha: { words: ['96:1:5', '104:2:2', '105:1:4', '113:5:5', '111:2:6', '113:3:5'] },
  longues: {
    signs: [
      { id: 'long-a', arabic: 'بَا', name: 'Alif de prolongation', sound: 'bā', note: 'Fatḥa puis alif.' },
      { id: 'long-i', arabic: 'بِے', name: 'Yāʾ de prolongation', sound: 'bī', note: 'Kasra puis yāʾ. En fin de mot, il s’écrit souvent couché vers l’arrière.' },
      { id: 'long-u', arabic: 'بُو', name: 'Wāw de prolongation', sound: 'bū', note: 'Ḍamma puis wāw.' },
    ],
    words: ['96:11:3', '99:3:1', '111:1:3', '101:4:2', '95:2:2', '107:5:5'],
  },
  sukun: {
    intro: 'Le sukūn dit que la lettre n’a pas de voyelle : on la joint à la précédente. Dans le muṣḥaf de Warsh, c’est un petit cercle. Avec wāw ou yāʾ après un « a », on obtient « aw » et « ay ».',
    signs: [
      { id: 'sukun', arabic: 'أَبْ', name: 'Sukūn', sound: 'ab', note: 'La lettre se prononce sans voyelle.' },
      { id: 'aw', arabic: 'أَوْ', name: 'Wāw après « a »', sound: 'aw', note: 'Ne dis pas « ô ».' },
      { id: 'ay', arabic: 'أَيْ', name: 'Yāʾ après « a »', sound: 'ay', note: 'Ne dis pas « é ».' },
    ],
  },
  petites: { words: ['1:7:1', '107:2:1', '114:3:1', '109:3:3', '97:1:2', '100:4:2', '99:7:6'] },
  hamza: {
    intro: 'La hamza change de support (أ إ ؤ ئ ء) mais pas de son. Warsh la fait souvent tomber : tu le verras dans une leçon à part. Le tāʾ marbūṭa (ة), toujours en fin de mot, se lit « t » en liaison et « h » à l’arrêt.',
    words: ['108:3:2', '110:2:1', '97:4:5', '99:5:1', '97:1:4', '93:11:2'],
  },
  article: {
    intro: 'Un alif marqué d’un gros point est un alif de liaison : il se prononce seulement si tu commences par ce mot. Le point dit comment commencer : au-dessus, « a » ; au-dessous, « i ». Le petit trait attaché à l’alif rappelle la voyelle du mot d’avant. L’article garde son « l » devant les lettres lunaires (al-qamar) et le perd devant les lettres solaires, qui se doublent (ash-shams).',
    signs: [
      { id: 'wasl', arabic: 'ࡰ۬', name: 'Hamzat al-waṣl', sound: 'a', note: 'Point au-dessus : commence par « a ». Muet en liaison.' },
      { id: 'wasl-i', arabic: 'ࡴٜ', name: 'Hamzat al-waṣl', sound: 'i', note: 'Point au-dessous : commence par « i ». Muet en liaison.' },
      { id: 'al-lunaire', arabic: 'ࡰ۬لْ', name: 'Article devant une lettre lunaire', sound: 'al-', note: 'Le lām porte un sukūn : on l’entend.' },
      { id: 'al-solaire', arabic: 'ࡰ۬لنَّ', name: 'Article devant une lettre solaire', sound: 'an-na', note: 'Le lām n’a aucun signe : on ne l’entend pas.' },
    ],
  },
  mushaf: {
    signs: [
      { id: 'muet', arabic: 'واْ', name: 'Alif muet', sound: 'muet', note: 'Un alif qui porte un petit cercle ne se lit pas.' },
      { id: 'maddah', arabic: 'مَآ', name: 'Signe du madd', sound: 'mā…', note: 'Prolonge au-delà de deux temps : voir les règles de madd dans Tajwīd.' },
      { id: 'petit-mim', arabic: 'مِنۢ', name: 'Petit mīm', sound: 'mim', note: 'Le « n » devient « m » devant un bāʾ.' },
    ],
  },
};

/** Leçon propre à Warsh, placée juste avant l'arrêt en fin de verset. */
const WARSH_ONLY: Lesson = {
  id: 'warsh', part: 'mots', title: 'Les signes propres à Warsh',
  intro: 'Trois habitudes font reconnaître Warsh à l’oreille : la hamza tombe après une consonne sans voyelle (naql), certains « a » longs s’inclinent vers « i » (taqlīl), et le « -hum » s’allonge devant une hamza.',
  signs: [
    { id: 'naql-article', arabic: 'ࡰ۬لَا', name: 'Naql après l’article', sound: 'ala', note: 'La hamza a disparu et donné sa voyelle au lām : al-arḍ se lit « alarḍ ».' },
    { id: 'naql-mot', arabic: 'ࡰ', name: 'Alif sans point', sound: 'a', note: 'Hamza tombée : sa voyelle passe au mot d’avant, « qul aʿūdhu » se lit « qulaʿūdhu ».' },
    { id: 'taqlil', arabic: 'حٜىٰ', name: 'Taqlīl', sound: 'ḥē', note: 'Un gros point dessous : un son entre « ā » et « ī », plus proche de « ā ». L’application l’écrit « ē ».' },
    { id: 'silat-mim', arabic: 'هُمُۥٓ', name: 'Mīm allongé', sound: 'humū', note: 'Devant une hamza, « hum » se lit « humū », tenu six temps.' },
  ],
  words: ['99:1:3', '95:4:3', '96:3:3', '113:1:2', '93:2:3', '93:1:1', '97:2:2', '98:6:9', '95:6:6'],
};

const WARSH_LESSONS: Lesson[] = HAFS_LESSONS.flatMap((l) => {
  const lesson = { ...l, ...WARSH_CHANGES[l.id] };
  return l.id === 'arret' ? [WARSH_ONLY, lesson] : [lesson];
});

export const lessonsFor = (riwaya: Riwaya): Lesson[] => (riwaya === 'warsh' ? WARSH_LESSONS : HAFS_LESSONS);
