import { Link } from 'react-router-dom';
import { NAMES } from '../../content/names';
import { namesStreak, statusOf, upcomingReviews } from '../../domain/names';
import { formatWeekdayShort } from '../../shared/lib/date';
import { Card, PageHeader, ProgressRing } from '../../shared/ui';
import { NamesNav } from './components/NamesNav';
import { useNames } from './hooks/useNames';
import './names.css';

/** Où j'en suis : anneau, grille des 99 noms, révisions à venir et résultats des questionnaires. */
export function NamesProgressPage() {
  const { state, today, stats } = useNames();
  const upcoming = upcomingReviews(state, today, 7);
  const max = Math.max(1, ...upcoming.map((u) => u.count));
  const recent = state.quizzes.slice(-8).reverse();

  return (
    <>
      <PageHeader eyebrow="الأسماء الحسنى" title="Ma progression" />
      <NamesNav />

      <Card>
        <div className="names-progress">
          <ProgressRing value={stats.learned / stats.total} size={112} label={`${stats.learned} noms appris sur ${stats.total}`} />
          <ul className="names-progress__list">
            <li>
              <strong>{stats.learned}</strong> appris
            </li>
            <li>
              <strong>{stats.learning}</strong> en cours
            </li>
            <li>
              <strong>{stats.total - stats.seen}</strong> à découvrir
            </li>
            <li>
              <strong>{namesStreak(state, today)}</strong> jour(s) de suite
            </li>
          </ul>
        </div>
      </Card>

      <Card title="Les 99 noms">
        <div className="names-grid" role="list">
          {NAMES.map((n) => {
            const status = statusOf(state.progress[n.id]);
            return (
              <Link
                key={n.id}
                to={`/noms/liste?nom=${n.id}`}
                role="listitem"
                className={`names-grid__cell is-${status}`}
                aria-label={`${n.id}. ${n.transliteration}, ${status === 'new' ? 'nouveau' : status === 'learning' ? 'en cours' : 'appris'}`}
              >
                {n.id}
              </Link>
            );
          })}
        </div>
        <p className="names-legend">
          <span className="names-legend__dot is-new" /> nouveau <span className="names-legend__dot is-learning" /> en cours{' '}
          <span className="names-legend__dot is-learned" /> appris
        </p>
      </Card>

      <Card title="Révisions des 7 prochains jours">
        <div className="names-bars">
          {upcoming.map((u, i) => (
            <div key={u.date} className="names-bars__col">
              <span className="names-bars__count">{u.count}</span>
              <span className="names-bars__bar" style={{ height: `${(u.count / max) * 64 + 4}px` }} />
              <span className="names-bars__day">{i === 0 ? 'auj.' : formatWeekdayShort(u.date)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Mes questionnaires">
        {recent.length === 0 ? (
          <p className="muted">Pas encore de questionnaire. Il s’ouvre dès 4 noms découverts.</p>
        ) : (
          <ul className="names-history">
            {recent.map((q, i) => (
              <li key={`${q.date}-${i}`}>
                <span>{q.date.split('-').reverse().join('/')}</span>
                <span className="names-history__bar">
                  <span style={{ width: `${(q.score / q.total) * 100}%` }} />
                </span>
                <strong>
                  {q.score}/{q.total}
                </strong>
              </li>
            ))}
          </ul>
        )}
        <Link to="/noms/quiz" className="button">
          Réviser maintenant
        </Link>
      </Card>
    </>
  );
}
