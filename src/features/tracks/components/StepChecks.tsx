import { PRAYERS, stepDone, type PrayerId } from '../../../domain/prayers';
import type { DayLog } from '../../../domain/types';
import { Card } from '../../../shared/ui';

interface Props {
  title: string;
  log: DayLog;
  /** Étapes à montrer (ids d'étape des cartes de prière). */
  steps: string[];
  onStep(prayer: PrayerId, step: string, done: boolean): void;
  hint?: string;
}

/**
 * Cases d'étapes de prière (surérogatoires, formules après la prière) : les mêmes
 * que dans l'application Prières, pour que tout reste cohérent.
 */
export function StepChecks({ title, log, steps, onStep, hint }: Props) {
  const rows = PRAYERS.flatMap((p) =>
    p.steps.filter((s) => steps.includes(s.id)).map((s) => ({ prayer: p, step: s })),
  );
  return (
    <Card title={title}>
      {hint && <p className="muted">{hint}</p>}
      <ul className="practice-list">
        {rows.map(({ prayer, step }) => (
          <li key={`${prayer.id}.${step.id}`} className="practice">
            <label className="practice__check">
              <input
                type="checkbox"
                checked={stepDone(log, prayer.id, step.id)}
                onChange={(e) => onStep(prayer.id, step.id, e.target.checked)}
              />
              <span className="practice__box" aria-hidden="true" />
              <span className="practice__text">
                <span className="practice__label">
                  {prayer.name} · {step.label}
                </span>
                <span className="practice__ref">{step.reference}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}
