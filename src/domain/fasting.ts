import type { DayLog, PracticeValue } from './types';

/** Clé du journal où est noté le jeûne du jour (code numérique, 0 = pas de jeûne). */
export const FAST_KEY = 'jeune.type';
/** Pratique de la feuille de route cochée par un jeûne le lundi ou le jeudi. */
export const MONDAY_THURSDAY = 'jeune-lundi-jeudi';

export type FastType = 'surerogatoire' | 'ramadan' | 'rattrapage' | 'manque';

export interface FastTypeInfo {
  id: FastType;
  code: number;
  label: string;
  hint: string;
}

export const FAST_TYPES: FastTypeInfo[] = [
  { id: 'surerogatoire', code: 1, label: 'Jeûne surérogatoire', hint: 'Lundi, jeudi, jours blancs, ʿArafa, ʿĀshūrāʾ…' },
  { id: 'ramadan', code: 2, label: 'Jeûne de Ramaḍān', hint: 'Jeûne obligatoire du mois.' },
  { id: 'rattrapage', code: 3, label: 'Rattrapage (qaḍāʾ)', hint: 'Un jour de Ramaḍān rattrapé : il est déduit de ce qui reste.' },
  { id: 'manque', code: 4, label: 'Jour de Ramaḍān non jeûné', hint: 'Maladie, voyage, menstrues… Il s’ajoute aux jours à rattraper.' },
];

export function fastOf(values: Record<string, PracticeValue>): FastType | null {
  const code = values[FAST_KEY];
  const found = FAST_TYPES.find((t) => t.code === code);
  if (found) return found.id;
  // Pratique cochée depuis le parcours, sans passer par l'application Jeûne.
  return values[MONDAY_THURSDAY] === true ? 'surerogatoire' : null;
}

/** Jeûne effectivement accompli ce jour-là (un jour manqué n'en est pas un). */
export const isFasting = (type: FastType | null) => type !== null && type !== 'manque';

/**
 * Valeurs à écrire pour noter le jeûne du jour. Un jour jeûné le lundi ou le jeudi
 * coche aussi la pratique du parcours, quel que soit le jeûne.
 */
export function fastPatch(type: FastType | null, weekday: number): Record<string, PracticeValue> {
  const code = FAST_TYPES.find((t) => t.id === type)?.code ?? 0;
  const patch: Record<string, PracticeValue> = { [FAST_KEY]: code };
  if (weekday === 1 || weekday === 4) patch[MONDAY_THURSDAY] = isFasting(type);
  else patch[MONDAY_THURSDAY] = false;
  return patch;
}

// ---------- Jours à rattraper ----------

/** Jours dus au point de départ, comptés depuis `since`. */
export interface FastingDebt {
  /** Jours dus à la date `since`, avant ce que le journal ajoute ou retire. */
  owed: number;
  /** Date (AAAA-MM-JJ) à partir de laquelle le journal est compté ; null = jamais réglé. */
  since: string | null;
}

export const MAX_OWED = 9999;
/** Sans point de départ réglé, le journal est compté sur cette durée. */
export const DEFAULT_LOOKBACK_DAYS = 400;

// ---------- Mes jeûnes : ceux que l'on s'engage à faire ----------

export type FastKind = 'lundi' | 'jeudi' | 'jours-blancs' | 'arafa' | 'achoura' | 'shawwal';

export interface FastKindInfo {
  id: FastKind;
  label: string;
  hint: string;
  reference: string;
  /** Raisons du calendrier (domain/hijri) qui rendent un jour « prévu » ; vide = objectif sur le mois. */
  reasons: string[];
}

export const FAST_KINDS: FastKindInfo[] = [
  { id: 'lundi', label: 'Lundi', hint: 'Chaque semaine', reference: 'Muslim 1162', reasons: ['lundi'] },
  { id: 'jeudi', label: 'Jeudi', hint: 'Chaque semaine', reference: 'Tirmidhī 747', reasons: ['jeudi'] },
  {
    id: 'jours-blancs',
    label: 'Jours blancs',
    hint: 'Les 13, 14 et 15 de chaque mois hégirien',
    reference: 'Tirmidhī 761 ; Nasāʾī 2422',
    reasons: ['jours-blancs'],
  },
  { id: 'arafa', label: 'Jour de ʿArafa', hint: '9 Dhū l-ḥijja', reference: 'Muslim 1162', reasons: ['arafa'] },
  {
    id: 'achoura',
    label: 'Tāsūʿāʾ et ʿĀshūrāʾ',
    hint: '9 et 10 Muḥarram',
    reference: 'Muslim 1162 ; Muslim 1134',
    reasons: ['tasua', 'achoura'],
  },
  {
    id: 'shawwal',
    label: 'Six jours de Shawwāl',
    hint: 'Au choix dans le mois, après l’ʿĪd',
    reference: 'Muslim 1164',
    reasons: [],
  },
];

export type FastingPlan = Record<FastKind, boolean>;

export const EMPTY_PLAN: FastingPlan = {
  lundi: false,
  jeudi: false,
  'jours-blancs': false,
  arafa: false,
  achoura: false,
  shawwal: false,
};

export const hasPlan = (plan: FastingPlan) => FAST_KINDS.some((k) => plan[k.id]);

/** Document synchronisé « fasting » : jours à rattraper et jeûnes choisis. */
export interface FastingDoc extends FastingDebt {
  plan: FastingPlan;
}

export function loadFastingDoc(raw: unknown): FastingDoc {
  const r = (raw ?? {}) as Partial<FastingDoc>;
  const owed = typeof r.owed === 'number' && Number.isFinite(r.owed) ? Math.max(0, Math.min(MAX_OWED, Math.round(r.owed))) : 0;
  const since = typeof r.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.since) ? r.since : null;
  const plan = { ...EMPTY_PLAN };
  for (const k of FAST_KINDS) plan[k.id] = r.plan?.[k.id] === true;
  return { owed, since, plan };
}

export interface DebtSummary {
  /** Jours manqués notés depuis le point de départ. */
  missed: number;
  /** Jours rattrapés notés depuis le point de départ. */
  madeUp: number;
  remaining: number;
}

/** Jours restant à rattraper : dette de départ + jours manqués − jours rattrapés. */
export function debtSummary(debt: FastingDebt, logs: Iterable<DayLog>, since: string): DebtSummary {
  let missed = 0;
  let madeUp = 0;
  for (const log of logs) {
    if (log.date < since) continue;
    const type = fastOf(log.values);
    if (type === 'manque') missed++;
    else if (type === 'rattrapage') madeUp++;
  }
  return { missed, madeUp, remaining: Math.max(0, debt.owed + missed - madeUp) };
}

/**
 * Nouveau document pour que le reste affiché devienne `target`. Si le journal compte
 * déjà plus de jours manqués que le total voulu, le décompte repart de `restart`.
 */
export function correctedDebt(
  target: number,
  since: string,
  summary: Pick<DebtSummary, 'missed' | 'madeUp'>,
  restart: string,
): FastingDebt {
  const clean = Math.max(0, Math.min(MAX_OWED, Math.round(target)));
  const owed = clean - summary.missed + summary.madeUp;
  return owed >= 0 && owed <= MAX_OWED ? { owed, since } : { owed: clean, since: restart };
}

// ---------- Avant, pendant et après le jeûne ----------

export interface FastStep {
  id: string;
  when: 'avant' | 'pendant' | 'apres';
  label: string;
  reference: string;
  /** Formule liée dans l'application Invocations. */
  link?: { to: string; label: string };
}

/** Actes qui accompagnent le jeûne : notés pour soi, hors score du parcours. */
export const FAST_STEPS: FastStep[] = [
  {
    id: 'intention',
    when: 'avant',
    label: 'Intention de jeûner (avant l’aube pour un jeûne obligatoire)',
    reference: 'Abū Dāwūd 2454 ; Nasāʾī 2331',
  },
  { id: 'suhur', when: 'avant', label: 'Repas de l’aube (suḥūr)', reference: 'Bukhārī 1923 ; Muslim 1095' },
  { id: 'langue', when: 'pendant', label: 'Préserver sa langue : ni mensonge ni dispute', reference: 'Bukhārī 1903 ; Bukhārī 1904' },
  { id: 'coran', when: 'pendant', label: 'Lire du Coran', reference: 'al-Baqara 2:185' },
  { id: 'hate', when: 'apres', label: 'Rompre dès le coucher du soleil', reference: 'Bukhārī 1957 ; Muslim 1098' },
  { id: 'dattes', when: 'apres', label: 'Rompre avec des dattes, sinon de l’eau', reference: 'Abū Dāwūd 2356 ; Tirmidhī 696' },
  {
    id: 'dua',
    when: 'apres',
    label: 'Invocation de la rupture',
    reference: 'Abū Dāwūd 2357',
    link: { to: '/dua/maison-repas?id=iftar', label: 'Lire l’invocation' },
  },
  { id: 'nourrir', when: 'apres', label: 'Nourrir un jeûneur', reference: 'Tirmidhī 807' },
];

export const fastStepKey = (id: string) => `jeune.etape.${id}`;
