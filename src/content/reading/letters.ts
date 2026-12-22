/** Les lettres de l'alphabet arabe, dans l'ordre, et la hamza. */
export interface ArabicLetter {
  char: string;
  /** Nom de la lettre, en arabe puis en transcription. */
  arabicName: string;
  name: string;
  /** Transcription utilisée dans l'application. */
  sound: string;
  /** Comment la prononcer. */
  hint: string;
  /** Endroit où naît le son. */
  place: string;
  /** Ne s'attache jamais à la lettre suivante. */
  nonJoining?: boolean;
}

export const LETTERS: ArabicLetter[] = [
  { char: 'ا', arabicName: 'أَلِف', name: 'Alif', sound: 'ā', hint: 'Allonge la voyelle « a » qui précède, ou porte une hamza. Seul, il n’a pas de son propre.', place: 'Cavité de la bouche et de la gorge', nonJoining: true },
  { char: 'ب', arabicName: 'بَاء', name: 'Bāʾ', sound: 'b', hint: 'Comme « b » dans « bon ».', place: 'Lèvres' },
  { char: 'ت', arabicName: 'تَاء', name: 'Tāʾ', sound: 't', hint: 'Comme « t » dans « table ».', place: 'Bout de la langue, base des dents du haut' },
  { char: 'ث', arabicName: 'ثَاء', name: 'Thāʾ', sound: 'th', hint: 'Comme « th » dans l’anglais « think » : le bout de la langue touche le bord des dents.', place: 'Bout de la langue, bord des dents du haut' },
  { char: 'ج', arabicName: 'جِيم', name: 'Jīm', sound: 'j', hint: 'Proche de « dj » dans « djinn ».', place: 'Milieu de la langue, palais' },
  { char: 'ح', arabicName: 'حَاء', name: 'Ḥāʾ', sound: 'ḥ', hint: 'Un « h » soufflé et serré au milieu de la gorge, sans racler.', place: 'Milieu de la gorge' },
  { char: 'خ', arabicName: 'خَاء', name: 'Khāʾ', sound: 'kh', hint: 'Comme « j » dans l’espagnol « Juan ». Lettre lourde.', place: 'Haut de la gorge' },
  { char: 'د', arabicName: 'دَال', name: 'Dāl', sound: 'd', hint: 'Comme « d » dans « dos ».', place: 'Bout de la langue, base des dents du haut', nonJoining: true },
  { char: 'ذ', arabicName: 'ذَال', name: 'Dhāl', sound: 'dh', hint: 'Comme « th » dans l’anglais « this » : la langue touche le bord des dents.', place: 'Bout de la langue, bord des dents du haut', nonJoining: true },
  { char: 'ر', arabicName: 'رَاء', name: 'Rāʾ', sound: 'r', hint: 'Un « r » roulé du bout de la langue, léger, sans le répéter.', place: 'Bout de la langue, gencive du haut', nonJoining: true },
  { char: 'ز', arabicName: 'زَاي', name: 'Zāy', sound: 'z', hint: 'Comme « z » dans « zéro ».', place: 'Bout de la langue, près des dents', nonJoining: true },
  { char: 'س', arabicName: 'سِين', name: 'Sīn', sound: 's', hint: 'Comme « s » dans « soleil ». Toujours un « s », jamais un « z ».', place: 'Bout de la langue, près des dents' },
  { char: 'ش', arabicName: 'شِين', name: 'Shīn', sound: 'sh', hint: 'Comme « ch » dans « chat ».', place: 'Milieu de la langue, palais' },
  { char: 'ص', arabicName: 'صَاد', name: 'Ṣād', sound: 'ṣ', hint: 'Un « s » lourd : l’arrière de la langue monte, la bouche se remplit.', place: 'Bout de la langue, près des dents' },
  { char: 'ض', arabicName: 'ضَاد', name: 'Ḍād', sound: 'ḍ', hint: 'Son propre à l’arabe, lourd : le côté de la langue appuie contre les molaires du haut. À apprendre à l’oreille.', place: 'Côté de la langue, molaires du haut' },
  { char: 'ط', arabicName: 'طَاء', name: 'Ṭāʾ', sound: 'ṭ', hint: 'Un « t » lourd, sans souffle.', place: 'Bout de la langue, base des dents du haut' },
  { char: 'ظ', arabicName: 'ظَاء', name: 'Ẓāʾ', sound: 'ẓ', hint: 'Comme ذ, mais lourd.', place: 'Bout de la langue, bord des dents du haut' },
  { char: 'ع', arabicName: 'عَيْن', name: 'ʿAyn', sound: 'ʿ', hint: 'La gorge se resserre en son milieu, avec la voix. N’existe pas en français : à apprendre à l’oreille.', place: 'Milieu de la gorge' },
  { char: 'غ', arabicName: 'غَيْن', name: 'Ghayn', sound: 'gh', hint: 'Proche du « r » français de « rue ». Lettre lourde.', place: 'Haut de la gorge' },
  { char: 'ف', arabicName: 'فَاء', name: 'Fāʾ', sound: 'f', hint: 'Comme « f » dans « feu ».', place: 'Lèvre du bas, bord des dents du haut' },
  { char: 'ق', arabicName: 'قَاف', name: 'Qāf', sound: 'q', hint: 'Un « k » lourd, prononcé tout au fond de la langue.', place: 'Fond de la langue, voile du palais' },
  { char: 'ك', arabicName: 'كَاف', name: 'Kāf', sound: 'k', hint: 'Comme « k » dans « kilo ».', place: 'Fond de la langue, un peu en avant du qāf' },
  { char: 'ل', arabicName: 'لَام', name: 'Lām', sound: 'l', hint: 'Comme « l » dans « lune ».', place: 'Bord de la langue, gencive du haut' },
  { char: 'م', arabicName: 'مِيم', name: 'Mīm', sound: 'm', hint: 'Comme « m » dans « mer ».', place: 'Lèvres' },
  { char: 'ن', arabicName: 'نُون', name: 'Nūn', sound: 'n', hint: 'Comme « n » dans « nous ».', place: 'Bout de la langue, gencive du haut' },
  { char: 'ه', arabicName: 'هَاء', name: 'Hāʾ', sound: 'h', hint: 'Un « h » léger, soufflé, comme dans l’anglais « house ».', place: 'Fond de la gorge' },
  { char: 'و', arabicName: 'وَاو', name: 'Wāw', sound: 'w', hint: 'Comme « w » dans « week-end ». Allonge aussi la voyelle « ou ».', place: 'Lèvres', nonJoining: true },
  { char: 'ي', arabicName: 'يَاء', name: 'Yāʾ', sound: 'y', hint: 'Comme « y » dans « yaourt ». Allonge aussi la voyelle « i ».', place: 'Milieu de la langue, palais' },
  { char: 'ء', arabicName: 'هَمْزَة', name: 'Hamza', sound: 'ʾ', hint: 'Une petite coupure nette de la voix, comme entre les deux « o » de « coopérer ».', place: 'Fond de la gorge', nonJoining: true },
];

export const letterOf = (char: string): ArabicLetter | undefined => LETTERS.find((l) => l.char === char);

const ZWJ = '\u200d';

/** Formes d'une lettre selon sa place dans le mot. */
export function formsOf(l: ArabicLetter): { label: string; text: string }[] {
  if (l.char === 'ء') return [{ label: 'Seule', text: 'ء' }];
  const final = { label: 'Fin', text: ZWJ + l.char };
  if (l.nonJoining) return [{ label: 'Seule', text: l.char }, final];
  return [
    { label: 'Seule', text: l.char },
    { label: 'Début', text: l.char + ZWJ },
    { label: 'Milieu', text: ZWJ + l.char + ZWJ },
    final,
  ];
}
