import type { DayLog, PracticeValue } from './types';

export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

/** État d'une prière obligatoire dans le journal du jour. */
export type PrayerStatus = 'a-l-heure' | 'en-retard' | 'rattrapee' | 'non-faite';

export const PRAYER_STATUSES: { id: PrayerStatus; label: string }[] = [
  { id: 'a-l-heure', label: 'À l’heure' },
  { id: 'en-retard', label: 'En retard' },
  { id: 'rattrapee', label: 'Rattrapée' },
  { id: 'non-faite', label: 'Pas faite' },
];

/** Lien vers le texte à dire dans l'application (catégorie d'adhkār, formule précise éventuelle). */
export interface TextLink {
  category: string;
  dhikrId?: string;
  label: string;
}

/** Case à cocher d'une prière. */
export interface PrayerStep {
  id: string;
  label: string;
  /** Place dans la liste : avant, pendant ou après la prière. */
  when: 'avant' | 'priere' | 'apres';
  reference: string;
  text?: TextLink;
}

export interface PrayerInfo {
  id: PrayerId;
  name: string;
  arabic: string;
  rakat: number;
  steps: PrayerStep[];
}

const WUDU: PrayerStep = {
  id: 'wudu',
  label: 'Ablutions, puis l’invocation qui les suit',
  when: 'avant',
  reference: 'Muslim 234',
  text: { category: 'ablutions-mosquee', dhikrId: 'apres-wudu', label: 'Lire l’invocation' },
};

const ADHAN: PrayerStep = {
  id: 'adhan',
  label: 'Invocation après l’appel à la prière',
  when: 'avant',
  reference: 'Bukhārī 614',
  text: { category: 'ablutions-mosquee', dhikrId: 'apres-adhan', label: 'Lire l’invocation' },
};

const JAMAA: PrayerStep = {
  id: 'jamaa',
  label: 'En groupe (jamāʿa)',
  when: 'priere',
  reference: 'Bukhārī 645 ; Muslim 650',
};

const ADHKAR: PrayerStep = {
  id: 'adhkar',
  label: 'Formules après la prière',
  when: 'apres',
  reference: 'Muslim 591, 596, 597',
  text: { category: 'apres-priere', label: 'Lire les formules' },
};

const sunna = (when: 'avant' | 'apres', rakat: number, reference: string): PrayerStep => ({
  id: when === 'avant' ? 'sunna-avant' : 'sunna-apres',
  label: `${rakat} rakʿa surérogatoires ${when === 'avant' ? 'avant' : 'après'}`,
  when,
  reference,
});

/**
 * Les cinq prières. Les surérogatoires suivent le hadith des douze rakʿa
 * (Tirmidhī 415 ; mérite : Muslim 728). Chez les malékites, ces prières sont
 * recommandées sans nombre fixé, sauf les deux rakʿa du Fajr (raghība).
 */
export const PRAYERS: PrayerInfo[] = [
  {
    id: 'fajr',
    name: 'Fajr',
    arabic: 'الفجر',
    rakat: 2,
    steps: [WUDU, ADHAN, sunna('avant', 2, 'Muslim 725'), JAMAA, ADHKAR],
  },
  {
    id: 'dhuhr',
    name: 'Ẓuhr',
    arabic: 'الظهر',
    rakat: 4,
    steps: [WUDU, ADHAN, sunna('avant', 4, 'Tirmidhī 415'), JAMAA, ADHKAR, sunna('apres', 2, 'Tirmidhī 415')],
  },
  {
    id: 'asr',
    name: 'ʿAṣr',
    arabic: 'العصر',
    rakat: 4,
    steps: [WUDU, ADHAN, JAMAA, ADHKAR],
  },
  {
    id: 'maghrib',
    name: 'Maghrib',
    arabic: 'المغرب',
    rakat: 3,
    steps: [WUDU, ADHAN, JAMAA, ADHKAR, sunna('apres', 2, 'Tirmidhī 415')],
  },
  {
    id: 'isha',
    name: 'ʿIshāʾ',
    arabic: 'العشاء',
    rakat: 4,
    steps: [
      WUDU,
      ADHAN,
      JAMAA,
      ADHKAR,
      sunna('apres', 2, 'Tirmidhī 415'),
      { id: 'witr', label: 'Shafʿ et witr avant de dormir', when: 'apres', reference: 'Bukhārī 998 ; Muslim 751' },
    ],
  },
];

// ---------- Lecture et écriture dans le journal du jour ----------
// Les prières sont rangées dans `DayLog.values` sous des clés « salat.<prière>… » :
// elles profitent ainsi de la synchronisation existante, sans nouvelle table.

const STATUS_CODES: Record<PrayerStatus, number> = { 'a-l-heure': 1, 'en-retard': 2, rattrapee: 3, 'non-faite': 4 };

export const statusKey = (prayer: PrayerId) => `salat.${prayer}`;
export const stepKey = (prayer: PrayerId, step: string) => `salat.${prayer}.${step}`;

export function prayerStatus(log: DayLog, prayer: PrayerId): PrayerStatus | null {
  const code = log.values[statusKey(prayer)];
  const found = (Object.keys(STATUS_CODES) as PrayerStatus[]).find((s) => STATUS_CODES[s] === code);
  return found ?? null;
}

export function statusValue(status: PrayerStatus | null): PracticeValue {
  return status ? STATUS_CODES[status] : 0;
}

export function stepDone(log: DayLog, prayer: PrayerId, step: string): boolean {
  return log.values[stepKey(prayer, step)] === true;
}

/** Prières accomplies (quel que soit le retard) et accomplies à l'heure. */
export function prayerCounts(log: DayLog): { done: number; onTime: number } {
  let done = 0;
  let onTime = 0;
  for (const p of PRAYERS) {
    const s = prayerStatus(log, p.id);
    if (s && s !== 'non-faite') done += 1;
    if (s === 'a-l-heure') onTime += 1;
  }
  return { done, onTime };
}

/**
 * Valeurs des pratiques de la feuille de route déduites du suivi des prières,
 * pour que la page « Pratiques » reflète ce qui a été coché ici.
 */
export function derivedPractices(values: Record<string, PracticeValue>): Record<string, PracticeValue> {
  const log = { date: '', values, note: '', updatedAt: '' };
  const done = (p: PrayerId, s: string) => stepDone(log, p, s);
  return {
    prieres: prayerCounts(log).onTime,
    'raghiba-fajr': done('fajr', 'sunna-avant'),
    sunan: done('dhuhr', 'sunna-avant') && done('dhuhr', 'sunna-apres') && done('maghrib', 'sunna-apres') && done('isha', 'sunna-apres'),
    witr: done('isha', 'witr'),
    'adhkar-apres-priere': PRAYERS.every((p) => done(p.id, 'adhkar')),
  };
}
