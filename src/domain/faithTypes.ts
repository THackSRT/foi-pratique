/** Types de la fonctionnalité « Mon degré de foi ». */

export type FaithTheme = 'croyance' | 'adoration' | 'conduite' | 'societe';

/** personnel = évaluable ; collectif / historique = non évalué par défaut. */
export type FaithScope = 'personnel' | 'collectif' | 'historique';

export interface FaithBranch {
  /** Numéro dans la liste d'al-Bayhaqī (1 à 77). */
  n: number;
  title: string;
  theme: FaithTheme;
  scope: FaithScope;
  explanation: string;
  /** Question d'auto-évaluation. */
  reflection: string;
  reference: string;
}

/** Échelle : 0 pas encore, 1 rarement, 2 souvent, 3 bien ancré ; null = non concerné. */
export type BranchRating = 0 | 1 | 2 | 3 | null;

export const RATING_LABELS: Record<0 | 1 | 2 | 3, string> = {
  0: 'Pas encore',
  1: 'Rarement',
  2: 'Souvent',
  3: 'Bien ancré',
};

export interface FaithAssessment {
  id: string;
  /** Date de l'évaluation (AAAA-MM-JJ). */
  date: string;
  /** Note par numéro de branche ; absente = non répondue. */
  ratings: Record<number, BranchRating>;
  completed: boolean;
  updatedAt: string;
}
