import type { Riwaya } from '../../domain/reading/riwaya';
import type { RuleId } from '../../domain/reading/tajweed';

/** Règles que seule la lecture de Warsh applique (ou qu'elle est seule à signaler ici). */
export type WarshRuleId =
  | 'naql'
  | 'ibdal'
  | 'hamza-adoucie'
  | 'taqlil'
  | 'silat-mim'
  | 'madd-badal'
  | 'ra-leger'
  | 'lam-lourd';
export type AnyRuleId = RuleId | WarshRuleId;

/**
 * Règles de tajwīd pour la lecture de Ḥafṣ ʿan ʿĀṣim (voie d'ash-Shāṭibiyya pour les durées).
 * Nūn, mīm, lām et madd : d'après la Tuḥfat al-Aṭfāl d'al-Jamzūrī ; qalqala et lettres
 * lourdes : al-Muqaddima d'Ibn al-Jazarī.
 */
export interface TajweedRule {
  id: string;
  name: string;
  arabic: string;
  group: 'warsh' | 'nun' | 'mim' | 'lettres' | 'madd';
  when: string;
  how: string;
  letters?: string;
  /** Exemples : verset et mots concernés (« sourate:verset:premier-dernier »). */
  examples: string[];
}

export const RULE_GROUPS: { id: TajweedRule['group']; title: string; intro: string }[] = [
  { id: 'warsh', title: 'Ce qui distingue Warsh', intro: 'Les règles à apprendre en premier si tu viens de Ḥafṣ.' },
  { id: 'nun', title: 'Nūn sans voyelle et tanwīn', intro: 'Quatre règles, selon la lettre qui suit.' },
  { id: 'mim', title: 'Mīm sans voyelle', intro: 'Trois règles, selon la lettre qui suit.' },
  { id: 'lettres', title: 'Lettres particulières', intro: 'Nasalisation, rebond, lettres lourdes et article.' },
  { id: 'madd', title: 'Les prolongations (madd)', intro: 'Au-delà des deux temps naturels, la durée dépend de ce qui suit.' },
];

const RULES_BY_ID: Record<RuleId, Omit<TajweedRule, 'id'>> = {
  izhar: { name: 'Iẓhār', arabic: 'إظهار', group: 'nun', letters: 'ء ه ع ح غ خ', when: 'Le « n » est suivi d’une lettre de la gorge.', how: 'Prononce le « n » clairement, sans nasalisation prolongée.', examples: ['96:2:3-4', '113:5:3-4'] },
  'idgham-ghunna': { name: 'Idghām avec nasalisation', arabic: 'إدغام بغنة', group: 'nun', letters: 'ي ن م و', when: 'Le « n » finit un mot et l’une de ces quatre lettres commence le suivant.', how: 'Le « n » se fond dans la lettre suivante, avec un son du nez de deux temps. Dans un même mot, comme « dunyā », on ne fond pas.', examples: ['99:7:1-2', '111:5:3-5'] },
  'idgham-sans-ghunna': { name: 'Idghām sans nasalisation', arabic: 'إدغام بغير غنة', group: 'nun', letters: 'ل ر', when: 'Le « n » finit un mot et un lām ou un rāʾ commence le suivant.', how: 'Le « n » disparaît entièrement dans la lettre suivante, sans son du nez.', examples: ['112:4:2-3', '104:1:1-2'] },
  iqlab: { name: 'Iqlāb', arabic: 'إقلاب', group: 'nun', letters: 'ب', when: 'Le « n » est suivi d’un bāʾ. Le muṣḥaf l’indique par un petit mīm.', how: 'Le « n » devient un « m » léger, avec un son du nez de deux temps.', examples: ['98:4:7-8', '104:4:2-2'] },
  ikhfa: { name: 'Ikhfāʾ', arabic: 'إخفاء', group: 'nun', letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', when: 'Le « n » est suivi de l’une des quinze autres lettres.', how: 'Le « n » est caché : ni clair, ni fondu, avec un son du nez de deux temps.', examples: ['113:2:1-2', '97:1:2-2'] },
  'ikhfa-shafawi': { name: 'Ikhfāʾ labial', arabic: 'إخفاء شفوي', group: 'mim', letters: 'ب', when: 'Le mīm sans voyelle est suivi d’un bāʾ.', how: 'Le « m » s’atténue, avec un son du nez de deux temps.', examples: ['105:4:1-2', '100:11:2-3'] },
  'idgham-shafawi': { name: 'Idghām labial', arabic: 'إدغام شفوي', group: 'mim', letters: 'م', when: 'Le mīm sans voyelle est suivi d’un autre mīm.', how: 'Les deux « m » n’en font qu’un, tenu deux temps par le nez.', examples: ['106:4:2-3', '104:8:2-3'] },
  'izhar-shafawi': { name: 'Iẓhār labial', arabic: 'إظهار شفوي', group: 'mim', letters: 'toutes les autres', when: 'Le mīm sans voyelle est suivi d’une autre lettre que mīm et bāʾ.', how: 'Prononce le « m » clairement. Fais surtout attention devant wāw et fāʾ, qui l’attirent.', examples: ['1:7:4-5', '105:1:1-2'] },
  ghunna: { name: 'Ghunna', arabic: 'غنة', group: 'lettres', letters: 'نّ مّ', when: 'Un nūn ou un mīm porte une shadda.', how: 'Tiens le son du nez pendant deux temps.', examples: ['103:2:1-1', '114:1:4-4', '95:5:1-1'] },
  qalqala: { name: 'Qalqala', arabic: 'قلقلة', group: 'lettres', letters: 'ق ط ب ج د', when: 'L’une de ces cinq lettres n’a pas de voyelle, ou tu t’arrêtes dessus.', how: 'La lettre rebondit légèrement, sans ajouter de vraie voyelle. Le rebond est plus fort à l’arrêt.', examples: ['112:1:4-4', '113:1:4-4', '97:2:2-2'] },
  'lam-solaire': { name: 'Lām solaire', arabic: 'لام شمسية', group: 'lettres', letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن', when: 'L’article « al- » précède une lettre solaire.', how: 'Le lām ne s’entend pas : la lettre suivante est doublée.', examples: ['1:4:3-3', '1:6:2-2'] },
  'lam-lunaire': { name: 'Lām lunaire', arabic: 'لام قمرية', group: 'lettres', letters: 'ء ب ج ح خ ع غ ف ق ك م ه و ي', when: 'L’article « al- » précède une lettre lunaire.', how: 'Le lām s’entend clairement.', examples: ['1:2:1-1', '97:5:5-5'] },
  'nom-allah': { name: 'Le lām du nom « Allah »', arabic: 'لام لفظ الجلالة', group: 'lettres', when: 'Tu lis le nom d’Allah.', how: 'Le lām est lourd après « a » ou « ou », et léger après « i ».', examples: ['112:1:2-3', '1:2:2-2'] },
  'madd-muttasil': { name: 'Madd muttaṣil', arabic: 'مد متصل', group: 'madd', when: 'La voyelle longue est suivie d’une hamza dans le même mot.', how: 'Prolonge quatre ou cinq temps. C’est obligatoire.', examples: ['110:1:2-2', '97:4:2-2'] },
  'madd-munfasil': { name: 'Madd munfaṣil', arabic: 'مد منفصل', group: 'madd', when: 'La voyelle longue finit un mot et une hamza commence le suivant.', how: 'Prolonge quatre ou cinq temps, comme le muttaṣil. Si tu t’arrêtes sur le premier mot, reviens à deux temps.', examples: ['109:2:1-2', '97:1:1-2'] },
  'madd-lazim': { name: 'Madd lāzim', arabic: 'مد لازم', group: 'madd', when: 'La voyelle longue est suivie d’une lettre doublée ou d’un sukūn permanent, dans le même mot.', how: 'Prolonge six temps, toujours.', examples: ['1:7:9-9', '93:7:2-2'] },
  'madd-arid': { name: 'Madd ʿāriḍ li-s-sukūn', arabic: 'مد عارض للسكون', group: 'madd', when: 'Tu t’arrêtes sur un mot dont l’avant-dernier son est une voyelle longue.', how: 'Prolonge deux, quatre ou six temps, et garde la même durée pendant toute ta récitation.', examples: ['1:2:4-4', '114:1:4-4'] },
};

const HAFS_RULES: TajweedRule[] = [
  ...(Object.entries(RULES_BY_ID) as [RuleId, Omit<TajweedRule, 'id'>][]).map(([id, r]) => ({ id, ...r })),
  { id: 'tafkhim', name: 'Lettres lourdes (tafkhīm)', arabic: 'تفخيم', group: 'lettres', letters: 'خ ص ض غ ط ق ظ', when: 'Tu lis l’une de ces sept lettres.', how: 'L’arrière de la langue monte et la bouche se remplit. Les autres lettres restent légères, sauf le rāʾ, l’alif et le lām du nom d’Allah, qui varient.', examples: ['1:6:2-2', '113:1:4-4'] },
];

/**
 * Warsh par la voie d'al-Azraq (ash-Shāṭibiyya). Ici les exemples donnent la place du mot
 * dans le compte de versets de Warsh. Les listes de mots où deux lectures sont transmises
 * ne sont pas détaillées : l'application ne signale que les cas nets.
 */
const WARSH_CHANGES: Record<string, Partial<TajweedRule>> = {
  izhar: { letters: 'ه ع ح غ خ', when: 'Le « n » est suivi de l’une de ces lettres de la gorge. Devant une hamza au mot suivant, Warsh applique le naql.', examples: ['96:2:3-4', '106:5:2-3'] },
  'idgham-ghunna': { examples: ['99:8:1-2', '111:5:3-5'] },
  'izhar-shafawi': { when: 'Le mīm sans voyelle est suivi d’une autre lettre que mīm et bāʾ. Devant une hamza, le mīm du pluriel s’allonge (voir ṣilat al-mīm).', examples: ['1:7:3-4', '105:1:1-2'] },
  ghunna: { examples: ['103:1:2-2', '114:1:4-4', '95:5:1-1'] },
  'lam-solaire': { examples: ['1:3:3-3', '1:5:2-2'] },
  'lam-lunaire': { letters: 'ب ج ح خ ع غ ف ق ك م ه و ي', when: 'L’article « al- » précède une lettre lunaire. Devant une hamza, Warsh applique le naql.', examples: ['1:1:1-1', '97:5:5-5'] },
  'nom-allah': { examples: ['112:1:2-3', '1:1:2-2'] },
  'madd-muttasil': { how: 'Prolonge six temps. C’est obligatoire.' },
  'madd-munfasil': { how: 'Prolonge six temps, comme le muttaṣil. Si tu t’arrêtes sur le premier mot, reviens à deux temps.' },
  'madd-lazim': { examples: ['1:7:5-5', '93:7:2-2'] },
  'madd-arid': { examples: ['1:1:4-4', '114:1:4-4'] },
  tafkhim: { how: 'L’arrière de la langue monte et la bouche se remplit. Les autres lettres restent légères, sauf le rāʾ, l’alif et le lām, qui varient.', examples: ['1:5:2-2', '113:1:4-4'] },
};

const WARSH_ONLY: Record<WarshRuleId, Omit<TajweedRule, 'id'>> = {
  naql: { name: 'Naql', arabic: 'نقل', group: 'warsh', when: 'Une consonne sans voyelle ou un tanwīn finit un mot, et une hamza commence le suivant. L’article « al- » compte comme un mot à part.', how: 'La hamza tombe et donne sa voyelle à la consonne d’avant : « qul aʿūdhu » se lit « qulaʿūdhu ». Une voyelle longue ou le mīm du pluriel ne sont pas concernés.', examples: ['113:1:1-2', '112:4:4-5', '96:3:3-3'] },
  taqlil: { name: 'Taqlīl', arabic: 'تقليل', group: 'warsh', when: 'Un « a » long porte un gros point au-dessous, souvent dans un mot finissant par ى ou devant un rāʾ avec kasra.', how: 'Le son s’incline un peu vers « i », en restant plus proche de « ā ». Cela s’apprend à l’oreille. L’application l’écrit « ē ».', examples: ['93:2:3-3', '97:2:2-2', '98:6:9-9'] },
  'silat-mim': { name: 'Ṣilat al-mīm', arabic: 'صلة ميم الجمع', group: 'warsh', when: 'Le mīm du pluriel (hum, kum, antum) est suivi d’une hamza.', how: 'Ajoute un « ou » long après le mīm et tiens-le six temps.', examples: ['95:6:6-7'] },
  'madd-badal': { name: 'Madd badal', arabic: 'مد البدل', group: 'warsh', when: 'La hamza vient avant la voyelle longue, comme dans « āmanū ». La règle vaut aussi quand la hamza est tombée par naql.', how: 'Deux, quatre ou six temps, au choix. Garde la même durée pendant toute ta récitation.', examples: ['106:5:1-1', '98:7:3-3'] },
  'ra-leger': { name: 'Rāʾ léger', arabic: 'ترقيق الراء', group: 'warsh', when: 'Un rāʾ avec « a » ou « ou » suit, dans le même mot, un « i » ou un yāʾ sans voyelle.', how: 'Prononce-le léger, alors que Ḥafṣ le lit lourd. Une lettre lourde plus loin dans le mot l’en empêche, comme dans « ṣirāṭ ».', examples: ['98:7:8-8', '109:1:3-3'] },
  'lam-lourd': { name: 'Lām lourd', arabic: 'تغليظ اللام', group: 'warsh', letters: 'ص ط ظ', when: 'Un lām avec « a » suit ṣād, ṭāʾ ou ẓāʾ, eux-mêmes avec « a » ou sans voyelle.', how: 'Prononce le lām lourd, la bouche pleine, comme dans « Allāh » après « a ».', examples: ['98:5:11-11', '107:5:4-4'] },
  ibdal: { name: 'Ibdāl', arabic: 'إبدال', group: 'warsh', when: 'Une hamza sans voyelle est la première lettre de la racine du mot.', how: 'Elle est remplacée par une voyelle longue de deux temps : « taʾtiyahum » se lit « tātiyahum ».', examples: ['98:1:11-11', '105:5:3-3'] },
  'hamza-adoucie': { name: 'La deuxième hamza de « araʾayta »', arabic: 'أرأيت', group: 'warsh', when: 'Tu lis « araʾayta ».', how: 'Deux façons sont transmises : adoucir la deuxième hamza (tashīl), ou la remplacer par un « ā » tenu six temps, ce que note le muṣḥaf.', examples: ['107:1:1-1'] },
};

const WARSH_RULES: TajweedRule[] = [
  ...(Object.entries(WARSH_ONLY) as [WarshRuleId, Omit<TajweedRule, 'id'>][]).map(([id, r]) => ({ id, ...r })),
  ...HAFS_RULES.map((r) => ({ ...r, ...WARSH_CHANGES[r.id] })),
];

export const rulesFor = (riwaya: Riwaya): TajweedRule[] => (riwaya === 'warsh' ? WARSH_RULES : HAFS_RULES);
export const ruleOf = (id: string, riwaya: Riwaya): TajweedRule | undefined => rulesFor(riwaya).find((r) => r.id === id);
