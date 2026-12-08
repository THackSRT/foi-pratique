import type { Practice, PracticeValue } from '../../../domain/types';

interface Props {
  practice: Practice;
  value: PracticeValue | undefined;
  onChange(value: PracticeValue): void;
}

/** Une ligne de la grille du jour : case à cocher ou compteur. */
export function PracticeItem({ practice, value, onChange }: Props) {
  if (practice.kind === 'count') {
    const max = practice.max ?? 1;
    const current = typeof value === 'number' ? value : 0;
    return (
      <li className="practice">
        <div className="practice__text">
          <span className="practice__label">{practice.label}</span>
          {practice.reference && <span className="practice__ref">{practice.reference}</span>}
        </div>
        <div className="stepper" role="group" aria-label={practice.label}>
          {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className={`stepper__dot ${n <= current ? 'is-on' : ''}`}
              aria-label={`${n} sur ${max}`}
              aria-pressed={n <= current}
              onClick={() => onChange(n === current ? n - 1 : n)}
            >
              {n}
            </button>
          ))}
        </div>
      </li>
    );
  }

  const checked = value === true;
  return (
    <li className="practice">
      <label className="practice__check">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="practice__box" aria-hidden="true" />
        <span className="practice__text">
          <span className="practice__label">{practice.label}</span>
          {practice.reference && <span className="practice__ref">{practice.reference}</span>}
        </span>
      </label>
    </li>
  );
}
