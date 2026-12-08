import type { BranchRating, FaithAssessment, FaithBranch, FaithTheme } from './faithTypes';

const MAX_RATING = 3;

/** Branches évaluées par défaut : seules les branches « personnelles ». */
export function evaluableBranches(branches: FaithBranch[]): FaithBranch[] {
  return branches.filter((b) => b.scope === 'personnel');
}

/** Note valable (0 à 3), en excluant « non concerné » et l'absence de réponse. */
function scored(rating: BranchRating | undefined): rating is 0 | 1 | 2 | 3 {
  return rating === 0 || rating === 1 || rating === 2 || rating === 3;
}

/** Score entre 0 et 1 sur un ensemble de branches ; `null` si aucune n'est notée. */
export function scoreOf(branches: FaithBranch[], ratings: FaithAssessment['ratings']): number | null {
  const values = branches.map((b) => ratings[b.n]).filter(scored);
  if (values.length === 0) return null;
  return values.reduce<number>((sum, v) => sum + v, 0) / (values.length * MAX_RATING);
}

/** Nombre de branches évaluables auxquelles une réponse a été donnée (y compris « non concerné »). */
export function answeredCount(branches: FaithBranch[], ratings: FaithAssessment['ratings']): number {
  return evaluableBranches(branches).filter((b) => b.n in ratings).length;
}

export function scoreByTheme(
  branches: FaithBranch[],
  ratings: FaithAssessment['ratings'],
): Record<FaithTheme, number | null> {
  const themes: FaithTheme[] = ['croyance', 'adoration', 'conduite', 'societe'];
  return Object.fromEntries(
    themes.map((t) => [t, scoreOf(evaluableBranches(branches).filter((b) => b.theme === t), ratings)]),
  ) as Record<FaithTheme, number | null>;
}

/** Branches à travailler en priorité : les plus faibles notes, dans l'ordre de la liste. */
export function weakestBranches(
  branches: FaithBranch[],
  ratings: FaithAssessment['ratings'],
  limit = 5,
): FaithBranch[] {
  return evaluableBranches(branches)
    .filter((b) => scored(ratings[b.n]))
    .sort((a, b) => (ratings[a.n] as number) - (ratings[b.n] as number) || a.n - b.n)
    .filter((b) => (ratings[b.n] as number) < MAX_RATING)
    .slice(0, limit);
}

/** Libellé qualitatif d'un score, volontairement prudent : seul Allah connaît la foi des cœurs. */
export function scoreLabel(score: number | null): string {
  if (score === null) return 'Pas encore évalué';
  if (score < 0.35) return 'Les fondations sont à construire';
  if (score < 0.6) return 'En chemin';
  if (score < 0.85) return 'Bien engagé';
  return 'Bien ancré : rester constant';
}
