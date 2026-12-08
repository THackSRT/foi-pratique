import type { BranchRating, FaithBranch } from '../../../domain/faithTypes';
import { RatingScale } from './RatingScale';

interface Props {
  branch: FaithBranch;
  value: BranchRating | undefined;
  onChange(rating: BranchRating): void;
}

const SCOPE_NOTES: Record<FaithBranch['scope'], string> = {
  personnel: '',
  collectif: 'Relève de la communauté ou d’une autorité légitime : non évaluée.',
  historique: 'Concerne une situation qui n’existe plus : non évaluée.',
};

export function BranchCard({ branch, value, onChange }: Props) {
  const evaluable = branch.scope === 'personnel';
  return (
    <article className={`branch ${evaluable ? '' : 'is-muted'}`} id={`branche-${branch.n}`}>
      <header className="branch__head">
        <span className="branch__num" aria-hidden="true">
          {branch.n}
        </span>
        <h3 className="branch__title">
          <span className="visually-hidden">Branche {branch.n} : </span>
          {branch.title}
        </h3>
      </header>

      <p className="branch__text">{branch.explanation}</p>
      <p className="branch__ref">Réf. {branch.reference}</p>

      {evaluable ? (
        <>
          <p className="branch__question">{branch.reflection}</p>
          <RatingScale branch={branch.n} value={value} onChange={onChange} />
        </>
      ) : (
        <>
          {!branch.reflection.startsWith('Non évaluée') && (
            <p className="branch__question">Pour soi : {branch.reflection}</p>
          )}
          <p className="badge badge--gold">{SCOPE_NOTES[branch.scope]}</p>
        </>
      )}
    </article>
  );
}
