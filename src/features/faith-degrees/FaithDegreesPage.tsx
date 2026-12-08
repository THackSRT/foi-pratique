import { FAITH_BRANCHES, FAITH_THEMES } from '../../content/faithBranches';
import { answeredCount, evaluableBranches } from '../../domain/faithScore';
import { Card, PageHeader, ProgressBar } from '../../shared/ui';
import { AssessmentHistory } from './components/AssessmentHistory';
import { AssessmentResults } from './components/AssessmentResults';
import { ThemeSection } from './components/ThemeSection';
import { useAssessments } from './hooks/useAssessments';
import './faith.css';

const TOTAL = evaluableBranches(FAITH_BRANCHES).length;

export function FaithDegreesPage() {
  const { loaded, draft, completed, start, rate, finish } = useAssessments();
  const last = completed.at(-1) ?? null;
  const ratings = draft?.ratings ?? {};
  const answered = answeredCount(FAITH_BRANCHES, ratings);
  const firstOpenTheme =
    FAITH_THEMES.find((t) =>
      FAITH_BRANCHES.some((b) => b.theme === t.id && b.scope === 'personnel' && !(b.n in ratings)),
    )?.id ?? 'croyance';

  return (
    <>
      <PageHeader
        eyebrow="Auto-évaluation"
        title="Mon degré de foi"
        subtitle="Les 77 branches de la foi, d’après al-Bayhaqī (Shuʿab al-Īmān), pour savoir où progresser."
      />

      <Card className="faith-intro">
        <p>
          « La foi comporte soixante-dix et quelques branches. La plus haute est de dire <em>lā ilāha illā-Llāh</em>,
          la plus basse est d’écarter ce qui gêne de la route, et la pudeur est une branche de la foi. »{' '}
          <span className="muted">Muslim 35 ; Bukhārī 9</span>
        </p>
        <p className="faith-intro__warning">
          Cette évaluation est un outil pour progresser, pas une mesure de la foi : seul Allah connaît ce qu’il y a dans
          les cœurs. « Ne vantez pas vous-mêmes votre pureté : c’est Lui qui connaît le mieux ceux qui Le craignent »{' '}
          <span className="muted">(an-Najm 53:32)</span>.
        </p>
      </Card>

      {!loaded ? null : draft ? (
        <>
          <Card className="faith-progress">
            <div className="faith-progress__head">
              <strong>Évaluation en cours</strong>
              <span className="muted">
                {answered} / {TOTAL} branches
              </span>
            </div>
            <ProgressBar value={answered / TOTAL} label="Progression de l’évaluation" />
            <p className="muted">Tes réponses sont enregistrées au fur et à mesure. Réponds avec honnêteté, pour toi seul.</p>
          </Card>

          {FAITH_THEMES.map((t) => (
            <ThemeSection
              key={t.id}
              label={t.label}
              range={t.range}
              branches={FAITH_BRANCHES.filter((b) => b.theme === t.id)}
              ratings={ratings}
              defaultOpen={t.id === firstOpenTheme}
              onRate={rate}
            />
          ))}

          <div className="faith-finish">
            {answered < TOTAL && (
              <p className="muted">
                Il reste {TOTAL - answered} branche{TOTAL - answered > 1 ? 's' : ''} sans réponse ; elles ne seront pas
                comptées.
              </p>
            )}
            <button className="button" type="button" disabled={answered === 0} onClick={finish}>
              Terminer et voir mon résultat
            </button>
          </div>
        </>
      ) : (
        <>
          {last ? (
            <AssessmentResults assessment={last} />
          ) : (
            <Card title="Commencer">
              <p>
                Pour chaque branche, lis l’explication et la question, puis choisis où tu en es : « pas encore »,
                « rarement », « souvent » ou « bien ancré ». Compte une vingtaine de minutes ; tu peux t’arrêter et
                reprendre.
              </p>
            </Card>
          )}
          <AssessmentHistory items={completed} />
          <div className="faith-finish">
            <button className="button" type="button" onClick={start}>
              {last ? 'Faire une nouvelle évaluation' : 'Commencer l’évaluation'}
            </button>
            {last && <p className="muted">Conseil : refaire l’évaluation une fois par mois pour mesurer tes progrès.</p>}
          </div>
        </>
      )}
    </>
  );
}
