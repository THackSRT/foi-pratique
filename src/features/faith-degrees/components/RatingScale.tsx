import { RATING_LABELS, type BranchRating } from '../../../domain/faithTypes';

interface Props {
  branch: number;
  value: BranchRating | undefined;
  onChange(rating: BranchRating): void;
}

const LEVELS = [0, 1, 2, 3] as const;

/** Échelle de 0 à 3, plus « non concerné ». */
export function RatingScale({ branch, value, onChange }: Props) {
  return (
    <div className="rating" role="radiogroup" aria-label={`Branche ${branch} : où en es-tu ?`}>
      {LEVELS.map((level) => (
        <button
          key={level}
          type="button"
          role="radio"
          aria-checked={value === level}
          className={`rating__opt rating__opt--${level} ${value === level ? 'is-on' : ''}`}
          onClick={() => onChange(level)}
        >
          {RATING_LABELS[level]}
        </button>
      ))}
      <button
        type="button"
        role="radio"
        aria-checked={value === null}
        className={`rating__opt rating__opt--na ${value === null ? 'is-on' : ''}`}
        onClick={() => onChange(null)}
      >
        Non concerné
      </button>
    </div>
  );
}
