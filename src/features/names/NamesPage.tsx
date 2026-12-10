import { Link } from 'react-router-dom';
import { MIN_QUIZ_POOL, namesStreak, statusOf } from '../../domain/names';
import { Card, PageHeader } from '../../shared/ui';
import { NamesNav } from './components/NamesNav';
import { TodayName } from './components/TodayName';
import { useNames } from './hooks/useNames';
import './names.css';

/** Accueil des 99 noms : le nom du jour et ce qu'il reste à faire aujourd'hui. */
export function NamesPage() {
  const { state, today, todayNames, due, stats, setStatus, setPerDay } = useNames();
  const streak = namesStreak(state, today);
  const canQuiz = stats.seen >= MIN_QUIZ_POOL;

  return (
    <>
      <PageHeader eyebrow="الأسماء الحسنى" title="Les 99 noms d’Allah" />
      <NamesNav />

      {todayNames.map((n) => (
        <TodayName key={n.id} name={n} status={statusOf(state.progress[n.id])} onStatus={(s) => setStatus(n.id, s)} />
      ))}

      <Card title="À faire aujourd’hui">
        <ul className="names-todo">
          <li className="is-done">
            <span aria-hidden="true">✓</span> Découvrir {todayNames.length > 1 ? 'les noms du jour' : 'le nom du jour'}
          </li>
          <li className={canQuiz && due.length === 0 ? 'is-done' : ''}>
            <span aria-hidden="true">{canQuiz && due.length === 0 ? '✓' : '○'}</span>
            {!canQuiz
              ? `Réviser (dès ${MIN_QUIZ_POOL} noms découverts)`
              : due.length === 0
                ? 'Aucune révision en retard'
                : `Réviser ${due.length} nom${due.length > 1 ? 's' : ''}`}
          </li>
        </ul>
        <div className="names-actions">
          {canQuiz && (
            <Link to="/noms/quiz" className="button">
              Réviser
            </Link>
          )}
          <Link to="/noms/ecoute" className="button button--ghost">
            Écouter les 99 noms
          </Link>
        </div>
      </Card>

      <div className="names-kpis">
        <div className="names-kpi">
          <strong>{streak}</strong>
          <span>jour{streak > 1 ? 's' : ''} de suite</span>
        </div>
        <div className="names-kpi">
          <strong>{stats.learned}</strong>
          <span>appris sur 99</span>
        </div>
        <Link to="/noms/progres" className="names-kpi names-kpi--link">
          <strong>→</strong>
          <span>ma progression</span>
        </Link>
      </div>

      <label className="names-perday">
        Nouveaux noms par jour
        <select value={state.perDay} onChange={(e) => setPerDay(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
