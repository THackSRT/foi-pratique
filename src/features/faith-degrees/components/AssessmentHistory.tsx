import { FAITH_BRANCHES } from '../../../content/faithBranches';
import { evaluableBranches, scoreOf } from '../../../domain/faithScore';
import type { FaithAssessment } from '../../../domain/faithTypes';
import { formatLong } from '../../../shared/lib/date';
import { Card } from '../../../shared/ui';

/** Historique des évaluations terminées, pour voir l'évolution dans le temps. */
export function AssessmentHistory({ items }: { items: FaithAssessment[] }) {
  if (items.length < 2) return null;
  const evaluable = evaluableBranches(FAITH_BRANCHES);

  return (
    <Card title="Évolution">
      <ul className="history">
        {[...items].reverse().map((a) => {
          const score = scoreOf(evaluable, a.ratings) ?? 0;
          return (
            <li key={a.id} className="history__row">
              <span>{formatLong(a.date)}</span>
              <span className="history__bar" aria-hidden="true">
                <span style={{ width: `${Math.round(score * 100)}%` }} />
              </span>
              <span className="history__value">{Math.round(score * 100)} %</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
