import { FAITH_BRANCHES, FAITH_THEMES } from '../../../content/faithBranches';
import { evaluableBranches, scoreByTheme, scoreLabel, scoreOf, weakestBranches } from '../../../domain/faithScore';
import type { FaithAssessment } from '../../../domain/faithTypes';
import { formatLong } from '../../../shared/lib/date';
import { Card, ProgressBar, ProgressRing } from '../../../shared/ui';

/** Résultat d'une évaluation : score global, score par thème, branches à travailler. */
export function AssessmentResults({ assessment }: { assessment: FaithAssessment }) {
  const global = scoreOf(evaluableBranches(FAITH_BRANCHES), assessment.ratings);
  const byTheme = scoreByTheme(FAITH_BRANCHES, assessment.ratings);
  const weak = weakestBranches(FAITH_BRANCHES, assessment.ratings, 5);

  return (
    <>
      <Card className="result">
        <ProgressRing value={global ?? 0} size={112} label={`Score global : ${Math.round((global ?? 0) * 100)} %`} />
        <div>
          <p className="result__date">Évaluation du {formatLong(assessment.date)}</p>
          <p className="result__label">{scoreLabel(global)}</p>
          <p className="muted">Moyenne de tes réponses sur les branches évaluées (de « pas encore » à « bien ancré »).</p>
        </div>
      </Card>

      <Card title="Par thème">
        <ul className="theme-scores">
          {FAITH_THEMES.map((t) => (
            <li key={t.id}>
              <div className="theme-scores__head">
                <span>{t.label}</span>
                <span className="muted">{byTheme[t.id] === null ? '—' : `${Math.round(byTheme[t.id]! * 100)} %`}</span>
              </div>
              <ProgressBar value={byTheme[t.id] ?? 0} label={t.label} />
            </li>
          ))}
        </ul>
      </Card>

      {weak.length > 0 && (
        <Card title="Branches à travailler en priorité">
          <ol className="weak-list">
            {weak.map((b) => (
              <li key={b.n}>
                <strong>
                  {b.n}. {b.title}
                </strong>
                <span className="muted"> — {b.reflection}</span>
              </li>
            ))}
          </ol>
          <p className="muted">
            Conseil : choisis une seule de ces branches pour le mois à venir, comme dans la feuille de route.
          </p>
        </Card>
      )}
    </>
  );
}
