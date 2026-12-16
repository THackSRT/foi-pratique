/** Identifiant d'une phase de la feuille de route (1 à 4). */
export type PhaseId = 1 | 2 | 3 | 4;

/** Fréquence d'une pratique. */
export type Frequency = 'daily' | 'weekly' | 'monthly';

/** Une pratique se coche (oui/non) ou se compte (ex. 0 à 5 prières). */
export type PracticeKind = 'check' | 'count';

/** Application de suivi où se coche une pratique. */
export type TrackId =
  | 'prieres'
  | 'invocations'
  | 'coran'
  | 'etude'
  | 'aumone'
  | 'jeune'
  | 'journal';

export interface Practice {
  id: string;
  track: TrackId;
  label: string;
  /** Phase à partir de laquelle la pratique entre dans la feuille de route. */
  phase: PhaseId;
  kind: PracticeKind;
  /** Valeur maximale pour une pratique de type `count`. */
  max?: number;
  frequency: Frequency;
  /** Jours de la semaine concernés (0 = dimanche … 6 = samedi). Absent = tous. */
  weekdays?: number[];
  /** Moment de la journée, pour regrouper l'affichage. */
  moment: 'fajr' | 'jour' | 'soir' | 'semaine';
  /** Référence courte (hadith, verset, livre). */
  reference?: string;
}

export interface PhaseIndicator {
  /** Pratique mesurée. */
  practiceId: string;
  /** Taux minimal de réussite sur la période d'évaluation (0 à 1). */
  minRate: number;
  label: string;
}

export interface Phase {
  id: PhaseId;
  title: string;
  subtitle: string;
  months: string;
  goals: string[];
  study: string[];
  indicators: PhaseIndicator[];
}

/** Valeur saisie pour une pratique un jour donné. */
export type PracticeValue = boolean | number;

/** Journal d'une journée : date au format AAAA-MM-JJ. */
export interface DayLog {
  date: string;
  values: Record<string, PracticeValue>;
  note: string;
  updatedAt: string;
}

/** Bilan hebdomadaire ; la semaine est identifiée par la date de son lundi. */
export interface WeeklyReview {
  weekStart: string;
  stable: string;
  fragile: string;
  repair: string;
  updatedAt: string;
}

export interface UserSettings {
  phase: PhaseId;
  startedAt: string;
  updatedAt: string;
}

export type DhikrCategory =
  | 'apres-priere'
  | 'matin-soir'
  | 'sommeil'
  | 'ablutions-mosquee'
  | 'maison-repas'
  | 'voyage-nature'
  | 'epreuves'
  | 'relations'
  | 'generales';

export interface Dhikr {
  id: string;
  category: DhikrCategory;
  /** Moment ou circonstance où l'on dit la formule (ex. « En sortant de chez soi »). */
  occasion?: string;
  title: string;
  arabic: string;
  transliteration?: string;
  translation: string;
  /** Nombre de répétitions conseillé (1 si absent). */
  count?: number;
  /** Indication libre quand le nombre varie (ex. « matin et soir »). */
  countLabel?: string;
  merit?: string;
  reference: string;
  /** Le texte arabe complet doit être contrôlé sur une édition imprimée. */
  toVerify?: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  phase: PhaseId;
  topic: 'fiqh' | 'aqida' | 'hadith' | 'sira' | 'tafsir' | 'adhkar' | 'tazkiya' | 'coran';
  description: string;
  /** Écoles concernées ; absent = toutes. */
  school?: 'malikite';
  freeUrl?: string;
  purchase?: string;
  toVerify?: boolean;
}
