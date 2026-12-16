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

/**
 * Changement à écrire dans le journal : les valeurs saisies, plus les pratiques
 * de la feuille de route qui en dépendent. Toutes les applications qui touchent
 * aux prières (Prières, Surérogatoires, Invocations) passent par ici.
 */
export function prayerPatch(
  current: Record<string, PracticeValue>,
  patch: Record<string, PracticeValue>,
): Record<string, PracticeValue> {
  return { ...patch, ...derivedPractices({ ...current, ...patch }) };
}

/** Pratique du vendredi (lavage, al-Kahf, prière sur le Prophète ﷺ), notée dans la page Prières. */
export const FRIDAY_PRACTICE = 'vendredi';

/** Étapes des prières qui relèvent des surérogatoires (sunan rawātib et witr). */
export const NAFL_STEPS = ['sunna-avant', 'sunna-apres', 'witr'];

// ---------- Prise en compte dans la progression ----------

/** Poids de chaque état : la prière à l'heure compte pleinement. */
export const STATUS_WEIGHT: Record<PrayerStatus, number> = {
  'a-l-heure': 1,
  'en-retard': 0.5,
  rattrapee: 0.25,
  'non-faite': 0,
};

/** Part des prières obligatoires dans le score ; le reste revient aux actes qui les accompagnent. */
export const OBLIGATORY_SHARE = 0.6;

/** Pratiques de la feuille de route remplacées par le score des prières quand celles-ci sont suivies. */
export const PRAYER_PRACTICE_IDS = ['prieres', 'raghiba-fajr', 'sunan', 'witr', 'adhkar-apres-priere'];

export interface PrayerScore {
  /** Score global de 0 à 1. */
  score: number;
  /** Moyenne pondérée des cinq prières obligatoires (0 à 1). */
  obligatory: number;
  /** Actes d'adoration cochés autour des prières. */
  acts: { done: number; total: number };
  /** Au moins une prière ou un acte a été renseigné ce jour-là. */
  tracked: boolean;
}

const TOTAL_STEPS = PRAYERS.reduce((n, p) => n + p.steps.length, 0);

export function prayerScore(log: DayLog | undefined): PrayerScore {
  if (!log) return { score: 0, obligatory: 0, acts: { done: 0, total: TOTAL_STEPS }, tracked: false };
  let weights = 0;
  let acts = 0;
  for (const p of PRAYERS) {
    const s = prayerStatus(log, p.id);
    if (s) weights += STATUS_WEIGHT[s];
    for (const step of p.steps) if (stepDone(log, p.id, step.id)) acts += 1;
  }
  const obligatory = weights / PRAYERS.length;
  const tracked = Object.keys(log.values).some((k) => k.startsWith('salat.') && log.values[k] !== 0 && log.values[k] !== false);
  return {
    score: OBLIGATORY_SHARE * obligatory + (1 - OBLIGATORY_SHARE) * (acts / TOTAL_STEPS),
    obligatory,
    acts: { done: acts, total: TOTAL_STEPS },
    tracked,
  };
}

export interface PrayerStats {
  /** Score moyen des prières sur la période. */
  score: number;
  /** Part des prières accomplies à l'heure. */
  onTime: number;
  /** Taux de chaque acte, sur les prières où il s'applique. */
  steps: { id: string; label: string; rate: number }[];
}

const STEP_LABELS: Record<string, string> = {
  wudu: 'Invocation après les ablutions',
  adhan: 'Invocation après l’appel',
  'sunna-avant': 'Surérogatoires avant',
  jamaa: 'En groupe',
  adhkar: 'Formules après la prière',
  'sunna-apres': 'Surérogatoires après',
  witr: 'Shafʿ et witr',
};

/** Statistiques des prières sur une période (un jour non renseigné compte comme non fait). */
export function prayerStats(logs: Map<string, DayLog>, dates: string[]): PrayerStats {
  if (dates.length === 0) return { score: 0, onTime: 0, steps: [] };
  let score = 0;
  let onTime = 0;
  const counts = new Map<string, { done: number; total: number }>();
  for (const date of dates) {
    const log = logs.get(date);
    score += prayerScore(log).score;
    for (const p of PRAYERS) {
      if (log && prayerStatus(log, p.id) === 'a-l-heure') onTime += 1;
      for (const step of p.steps) {
        const c = counts.get(step.id) ?? { done: 0, total: 0 };
        c.total += 1;
        if (log && stepDone(log, p.id, step.id)) c.done += 1;
        counts.set(step.id, c);
      }
    }
  }
  return {
    score: score / dates.length,
    onTime: onTime / (dates.length * PRAYERS.length),
    steps: [...counts].map(([id, c]) => ({ id, label: STEP_LABELS[id] ?? id, rate: c.done / c.total })),
  };
}
