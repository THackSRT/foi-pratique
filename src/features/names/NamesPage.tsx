import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAMES } from '../../content/names';
import { MIN_QUIZ_POOL, searchNames, statusOf, type NameStatus } from '../../domain/names';
import { Card, PageHeader, ProgressRing } from '../../shared/ui';
import { SearchField } from '../adhkar/components/SearchField';
import { NameCard } from './components/NameCard';
import { useNames } from './hooks/useNames';
import './names.css';

type Filter = 'all' | NameStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'new', label: 'Nouveaux' },
  { id: 'learning', label: 'En cours' },
  { id: 'learned', label: 'Appris' },
];

export function NamesPage() {
  const { state, todayNames, due, stats, setStatus, consult, setPerDay } = useNames();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(
    () =>
      searchNames(NAMES, query).filter((n) => filter === 'all' || statusOf(state.progress[n.id]) === filter),
    [query, filter, state.progress],
  );
  const canQuiz = stats.seen >= MIN_QUIZ_POOL;

  return (
    <>
      <PageHeader
        eyebrow="الأسماء الحسنى"
        title="Les 99 noms d’Allah"
        subtitle="Un nom par jour, sa prononciation, son sens et le verset où il apparaît. Les sens sont des traductions de sens."
      />

      <Card title={todayNames.length > 1 ? 'Les noms du jour' : 'Le nom du jour'}>
        {todayNames.map((n) => (
          <NameCard
            key={n.id}
            name={n}
            open
            status={statusOf(state.progress[n.id])}
            onStatus={(s) => setStatus(n.id, s)}
          />
        ))}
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
      </Card>

      <Card title="Ma progression">
        <div className="names-progress">
          <ProgressRing value={stats.learned / stats.total} label={`${stats.learned} noms appris sur ${stats.total}`} />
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
          </ul>
        </div>
        <div className="names-actions">
          {canQuiz ? (
            <Link to="/noms/quiz" className="button">
              Réviser{due.length > 0 ? ` (${due.length} à revoir)` : ''}
            </Link>
          ) : (
            <p className="muted">Le questionnaire s’ouvre dès que {MIN_QUIZ_POOL} noms sont découverts.</p>
          )}
          <Link to="/noms/ecoute" className="button button--ghost">
            Écouter les 99 noms
          </Link>
        </div>
      </Card>

      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Chercher un nom : miséricordieux, rahman, الغفور…"
        label="Chercher un nom"
      />
      <div className="tabs" role="tablist" aria-label="Filtrer par statut">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`tabs__tab ${filter === f.id ? 'is-active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="muted names-count" aria-live="polite">
        {list.length === 0 ? 'Aucun nom ne correspond.' : `${list.length} nom${list.length > 1 ? 's' : ''}`}
      </p>
      {list.map((n) => (
        <NameCard
          key={n.id}
          name={n}
          status={statusOf(state.progress[n.id])}
          onStatus={(s) => setStatus(n.id, s)}
          onOpen={() => consult(n.id)}
        />
      ))}

      <p className="notice names-note">
        La liste des 99 noms suit les énumérations d’at-Tirmidhī (n° 3507) et d’Ibn Mājah (n° 3861). Le hadith authentique
        est celui qui promet le Paradis à qui dénombre les 99 noms (Bukhārī 2736, Muslim 2677) ; at-Tirmidhī précise lui-même
        que l’énumération n’a pas de chaîne authentique. Les noms d’Allah ne se limitent pas à ces 99.
      </p>
    </>
  );
}
