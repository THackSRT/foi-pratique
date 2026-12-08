import type { BranchRating, FaithAssessment, FaithBranch } from '../../../domain/faithTypes';
import { BranchCard } from './BranchCard';

interface Props {
  label: string;
  range: string;
  branches: FaithBranch[];
  ratings: FaithAssessment['ratings'];
  defaultOpen: boolean;
  onRate(branch: number, rating: BranchRating): void;
}

/** Un thème replié/dépliable, avec le nombre de branches déjà évaluées. */
export function ThemeSection({ label, range, branches, ratings, defaultOpen, onRate }: Props) {
  const evaluable = branches.filter((b) => b.scope === 'personnel');
  const done = evaluable.filter((b) => b.n in ratings).length;

  return (
    <details className="theme" open={defaultOpen}>
      <summary className="theme__summary">
        <span>
          <strong>{label}</strong>
          <span className="theme__range">Branches {range}</span>
        </span>
        <span className={`badge ${done === evaluable.length ? '' : 'badge--gold'}`}>
          {done} / {evaluable.length}
        </span>
      </summary>
      <div className="theme__body">
        {branches.map((b) => (
          <BranchCard key={b.n} branch={b} value={ratings[b.n]} onChange={(r) => onRate(b.n, r)} />
        ))}
      </div>
    </details>
  );
}
