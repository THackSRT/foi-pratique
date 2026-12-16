import { PHASES } from '../../../content/phases';
import type { PhaseId } from '../../../domain/types';

interface Props {
  value: PhaseId;
  onChange(phase: PhaseId): void;
}

export function PhaseSelector({ value, onChange }: Props) {
  return (
    <fieldset className="phase-selector">
      <legend className="visually-hidden">Phase en cours</legend>
      {PHASES.map((p) => (
        <label key={p.id} className={`phase-option ${value === p.id ? 'is-active' : ''}`}>
          <input
            type="radio"
            name="phase"
            value={p.id}
            checked={value === p.id}
            onChange={() => onChange(p.id)}
          />
          <span className="phase-option__num">{p.id}</span>
          <span>
            <strong>{p.title}</strong>
            <span className="phase-option__sub">
              {p.months} · {p.subtitle}
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
