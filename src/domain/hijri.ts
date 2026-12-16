import { addDays, fromDateKey } from '../shared/lib/date';

/**
 * Calendrier hégirien calculé (méthode Umm al-Qurā, celle de La Mecque) à partir
 * du calendrier du navigateur. Il peut différer d'un jour de l'observation locale
 * du croissant : un décalage réglable (−2 à +2 jours) permet de suivre sa communauté.
 * Le jour hégirien commence au coucher du soleil ; ici, il suit la date civile.
 */

export interface HijriDate {
  day: number;
  /** 1 = Muḥarram … 9 = Ramaḍān … 12 = Dhū l-ḥijja. */
  month: number;
  year: number;
}

export const HIJRI_MONTHS = [
  'Muḥarram',
  'Ṣafar',
  'Rabīʿ al-awwal',
  'Rabīʿ al-thānī',
  'Jumādā al-ūlā',
  'Jumādā al-ākhira',
  'Rajab',
  'Shaʿbān',
  'Ramaḍān',
  'Shawwāl',
  'Dhū l-qaʿda',
  'Dhū l-ḥijja',
];

export const RAMADAN = 9;
export const MIN_OFFSET = -2;
export const MAX_OFFSET = 2;

/** Calendriers essayés dans l'ordre : tous les navigateurs ne connaissent pas Umm al-Qurā. */
const CALENDARS = ['islamic-umalqura', 'islamic', 'islamic-civil'];

function createFormatter(): Intl.DateTimeFormat | null {
  for (const calendar of CALENDARS) {
    try {
      const f = new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
      if (f.resolvedOptions().calendar === calendar) return f;
    } catch {
      // calendrier inconnu de ce moteur : on essaie le suivant
    }
  }
  return null;
}

let formatter: Intl.DateTimeFormat | null | undefined;

/** Indique si le navigateur sait calculer le calendrier hégirien. */
export function hijriSupported(): boolean {
  if (formatter === undefined) formatter = createFormatter();
  return formatter !== null;
}

export function clampOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  return Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, Math.round(offset)));
}

/** Date hégirienne d'une date civile (AAAA-MM-JJ), décalage compris ; null si non supporté. */
export function hijriOf(dateKey: string, offset = 0): HijriDate | null {
  if (!hijriSupported()) return null;
  const local = fromDateKey(dateKey);
  // Midi UTC du même jour civil : aucune ambiguïté de fuseau.
  const utc = new Date(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate() + clampOffset(offset), 12));
  const parts = formatter!.formatToParts(utc);
  const num = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
  const day = num('day');
  const month = num('month');
  const year = num('year');
  if (!day || !month || !year) return null;
  return { day, month, year };
}

export function formatHijri(h: HijriDate): string {
  return `${h.day} ${HIJRI_MONTHS[h.month - 1]} ${h.year}`;
}

/** Dates civiles du mois hégirien qui contient `date` (29 ou 30 jours). */
export function hijriMonthDates(date: string, offset = 0): string[] {
  const h = hijriOf(date, offset);
  if (!h) return [];
  const first = addDays(date, 1 - h.day);
  const out: string[] = [];
  for (let d = first; out.length < 31; d = addDays(d, 1)) {
    const x = hijriOf(d, offset);
    if (!x || x.month !== h.month || x.year !== h.year) break;
    out.push(d);
  }
  return out;
}

const MEAN_MONTH = 29.530589;

/** Date civile d'une date hégirienne, ou null si ce jour n'existe pas (30 d'un mois de 29 jours). */
export function gregorianOf(target: HijriDate, offset = 0, reference: string): string | null {
  const ref = hijriOf(reference, offset);
  if (!ref || target.day < 1 || target.day > 30 || target.month < 1 || target.month > 12) return null;
  const months = (target.year - ref.year) * 12 + (target.month - ref.month);
  const guess = addDays(reference, Math.round(months * MEAN_MONTH) + (target.day - ref.day));
  for (let i = 0; i <= 3; i++) {
    for (const d of i === 0 ? [guess] : [addDays(guess, i), addDays(guess, -i)]) {
      const h = hijriOf(d, offset);
      if (h && h.year === target.year && h.month === target.month && h.day === target.day) return d;
    }
  }
  return null;
}

// ---------- Événements de l'année ----------

export interface IslamicEvent {
  id: string;
  month: number;
  day: number;
  label: string;
  description: string;
  reference?: string;
}

/**
 * Dates de l'année hégirienne établies par le Coran et la Sunna authentique.
 * Les célébrations dont la pratique est discutée entre savants ne sont pas listées.
 */
export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { id: 'nouvel-an', month: 1, day: 1, label: 'Nouvel an hégirien', description: 'Début de Muḥarram, l’un des quatre mois sacrés.', reference: 'al-Tawba 9:36' },
  { id: 'achoura', month: 1, day: 10, label: 'ʿĀshūrāʾ', description: 'Jeûne recommandé, avec la veille (Tāsūʿāʾ).', reference: 'Muslim 1162 ; Muslim 1134' },
  { id: 'rajab', month: 7, day: 1, label: 'Début de Rajab', description: 'Un des quatre mois sacrés.', reference: 'al-Tawba 9:36' },
  { id: 'chaban', month: 8, day: 1, label: 'Début de Shaʿbān', description: 'Mois où le Prophète ﷺ jeûnait le plus après Ramaḍān.', reference: 'Bukhārī 1969 ; Muslim 1156' },
  { id: 'ramadan', month: 9, day: 1, label: 'Début de Ramaḍān', description: 'Jeûne obligatoire du mois.', reference: 'al-Baqara 2:183-185' },
  { id: 'dix-nuits', month: 9, day: 21, label: 'Dix dernières nuits', description: 'Cherche la Nuit du Destin dans les nuits impaires.', reference: 'Bukhārī 2017 ; Muslim 1169' },
  { id: 'fitr', month: 10, day: 1, label: 'ʿĪd al-Fiṭr', description: 'Fête de la rupture ; zakāt al-fiṭr avant la prière.', reference: 'Bukhārī 1503' },
  { id: 'dhul-qada', month: 11, day: 1, label: 'Début de Dhū l-qaʿda', description: 'Un des quatre mois sacrés.', reference: 'al-Tawba 9:36' },
  { id: 'dhul-hijja', month: 12, day: 1, label: 'Dix jours de Dhū l-ḥijja', description: 'Les jours où les œuvres sont les plus aimées d’Allah.', reference: 'Bukhārī 969' },
  { id: 'arafa', month: 12, day: 9, label: 'Jour de ʿArafa', description: 'Jeûne recommandé pour qui n’est pas pèlerin.', reference: 'Muslim 1162' },
  { id: 'adha', month: 12, day: 10, label: 'ʿĪd al-Aḍḥā', description: 'Fête du sacrifice, suivie des jours de tashrīq.', reference: 'al-Kawthar 108:2 ; Bukhārī 5545' },
];

export interface UpcomingEvent {
  event: IslamicEvent;
  date: string;
  hijri: HijriDate;
}

/** Événements qui tombent dans les dates données, dans l'ordre. */
export function eventsIn(dates: string[], offset = 0): UpcomingEvent[] {
  const out: UpcomingEvent[] = [];
  for (const date of dates) {
    const h = hijriOf(date, offset);
    if (!h) continue;
    for (const event of ISLAMIC_EVENTS) {
      if (event.month === h.month && event.day === h.day) out.push({ event, date, hijri: h });
    }
  }
  return out;
}

/** Événement d'une date hégirienne précise. */
export const eventOf = (h: HijriDate | null) =>
  h ? ISLAMIC_EVENTS.find((e) => e.month === h.month && e.day === h.day) : undefined;

// ---------- Jeûne ----------

export type FastStatus = 'ramadan' | 'interdit' | 'recommande' | 'ordinaire';

export const FAST_STATUS_LABEL: Record<FastStatus, string> = {
  ramadan: 'Ramaḍān',
  interdit: 'Jeûne interdit',
  recommande: 'Jeûne recommandé',
  ordinaire: 'Jour ordinaire',
};

export interface FastReason {
  label: string;
  reference: string;
  /** Identifiant stable des raisons qu'un rappel peut viser (lundi, jours-blancs, arafa…). */
  id?: string;
  /** Raison qui revient chaque semaine (lundi, jeudi). */
  weekly?: boolean;
}

export interface FastDay {
  status: FastStatus;
  /** Raisons du statut (plusieurs mérites peuvent se cumuler). */
  reasons: FastReason[];
  /** Mise en garde sans interdiction (vendredi seul, veille de Ramaḍān). */
  warning?: FastReason;
}

const FRIDAY_ALONE: FastReason = {
  label: 'Ne jeûne pas le vendredi seul : jeûne aussi la veille ou le lendemain, sauf jeûne habituel.',
  reference: 'Bukhārī 1985 ; Muslim 1144',
};

const BEFORE_RAMADAN: FastReason = {
  label: 'Ne devance pas Ramaḍān d’un jour ou deux, sauf jeûne habituel ou rattrapage.',
  reference: 'Bukhārī 1914 ; Muslim 1082',
};

/**
 * Statut d'un jour pour le jeûne, d'après la date hégirienne et le jour de la semaine
 * (0 = dimanche … 6 = samedi).
 */
export function fastingDay(h: HijriDate | null, weekday: number): FastDay {
  if (h && h.month === RAMADAN) {
    const reasons: FastReason[] = [{ label: 'Ramaḍān : jeûne obligatoire', reference: 'al-Baqara 2:183-185' }];
    if (h.day >= 20) {
      reasons.push({ label: 'Dix dernières nuits : cherche la Nuit du Destin (nuits impaires)', reference: 'Bukhārī 2017 ; Muslim 1169' });
    }
    return { status: 'ramadan', reasons };
  }

  if (h && h.month === 10 && h.day === 1) {
    return { status: 'interdit', reasons: [{ label: 'ʿĪd al-Fiṭr : jeûne interdit', reference: 'Bukhārī 1990 ; Muslim 1137' }] };
  }
  if (h && h.month === 12 && h.day === 10) {
    return { status: 'interdit', reasons: [{ label: 'ʿĪd al-Aḍḥā : jeûne interdit', reference: 'Bukhārī 1990 ; Muslim 1137' }] };
  }
  if (h && h.month === 12 && h.day >= 11 && h.day <= 13) {
    return {
      status: 'interdit',
      reasons: [
        {
          label: 'Jours de tashrīq, jours de nourriture et de boisson : jeûne interdit (sauf pèlerin sans offrande)',
          reference: 'Muslim 1141 ; Bukhārī 1997',
        },
      ],
    };
  }

  const reasons: FastReason[] = [];
  if (weekday === 1) reasons.push({ id: 'lundi', label: 'Lundi, jour de la naissance du Prophète ﷺ', reference: 'Muslim 1162', weekly: true });
  if (weekday === 4) reasons.push({ id: 'jeudi', label: 'Jeudi, jour où les œuvres sont présentées', reference: 'Tirmidhī 747', weekly: true });

  if (h) {
    if (h.month === 12 && h.day === 9) {
      reasons.push({ id: 'arafa', label: 'Jour de ʿArafa : expie l’année passée et l’année à venir', reference: 'Muslim 1162' });
    } else if (h.month === 12 && h.day <= 8) {
      reasons.push({ label: 'Dix premiers jours de Dhū l-ḥijja : les œuvres y sont les plus aimées d’Allah', reference: 'Bukhārī 969' });
    }
    if (h.month === 1 && h.day === 10) {
      reasons.push({ id: 'achoura', label: 'ʿĀshūrāʾ : expie l’année passée', reference: 'Muslim 1162' });
    } else if (h.month === 1 && h.day === 9) {
      reasons.push({ id: 'tasua', label: 'Tāsūʿāʾ, la veille de ʿĀshūrāʾ', reference: 'Muslim 1134' });
    } else if (h.month === 1) {
      reasons.push({ label: 'Muḥarram, le mois d’Allah : le meilleur jeûne après Ramaḍān', reference: 'Muslim 1163' });
    }
    if (h.day >= 13 && h.day <= 15) {
      reasons.push({ id: 'jours-blancs', label: 'Jours blancs (13, 14 et 15 du mois)', reference: 'Tirmidhī 761 ; Nasāʾī 2422' });
    }
    if (h.month === 10) {
      reasons.push({ label: 'Six jours de Shawwāl : comme un jeûne de toute l’année avec Ramaḍān', reference: 'Muslim 1164' });
    }
    if (h.month === 8 && h.day < 29) {
      reasons.push({ label: 'Shaʿbān, mois où le Prophète ﷺ jeûnait le plus après Ramaḍān', reference: 'Bukhārī 1969 ; Muslim 1156' });
    }
  }

  let warning: FastReason | undefined;
  if (h && h.month === 8 && h.day >= 29) warning = BEFORE_RAMADAN;
  else if (weekday === 5 && reasons.length === 0) warning = FRIDAY_ALONE;

  return { status: reasons.length > 0 ? 'recommande' : 'ordinaire', reasons, ...(warning ? { warning } : {}) };
}

/** Rappels communs à tous les jeûnes. */
export const FASTING_SUNNAS: FastReason[] = [
  { label: 'Prendre le repas de l’aube (suḥūr) : il contient une bénédiction.', reference: 'Bukhārī 1923 ; Muslim 1095' },
  { label: 'Hâter la rupture du jeûne dès le coucher du soleil.', reference: 'Bukhārī 1957 ; Muslim 1098' },
  { label: 'Rompre avec des dattes fraîches, sinon sèches, sinon de l’eau.', reference: 'Abū Dāwūd 2356 ; Tirmidhī 696' },
];

export interface FastingPeriod {
  reason: FastReason;
  status: FastStatus;
  from: string;
  to: string;
}

/**
 * Périodes notables sur une suite de dates consécutives : chaque raison (hors lundi
 * et jeudi, qui reviennent chaque semaine) devient une plage de dates, triée par début.
 */
export function fastingPeriods(dates: string[], offset: number, weekdayOf: (date: string) => number): FastingPeriod[] {
  const open = new Map<string, FastingPeriod>();
  const done: FastingPeriod[] = [];
  for (const date of dates) {
    const day = fastingDay(hijriOf(date, offset), weekdayOf(date));
    const seen = new Set<string>();
    for (const reason of day.reasons) {
      if (reason.weekly) continue;
      seen.add(reason.label);
      const current = open.get(reason.label);
      if (current) current.to = date;
      else open.set(reason.label, { reason, status: day.status, from: date, to: date });
    }
    for (const [label, period] of open) {
      if (!seen.has(label)) {
        done.push(period);
        open.delete(label);
      }
    }
  }
  done.push(...open.values());
  return done.sort((a, b) => a.from.localeCompare(b.from));
}
