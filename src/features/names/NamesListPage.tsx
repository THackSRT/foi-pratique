import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NAMES } from '../../content/names';
import { searchNames, statusOf, type NameStatus } from '../../domain/names';
import { PageHeader } from '../../shared/ui';
import { SearchField } from '../adhkar/components/SearchField';
import { NameCard } from './components/NameCard';
import { NamesNav } from './components/NamesNav';
import { useNames } from './hooks/useNames';
import './names.css';

type Filter = 'all' | NameStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'new', label: 'Nouveaux' },
  { id: 'learning', label: 'En cours' },
  { id: 'learned', label: 'Appris' },
];

/** Les 99 noms à parcourir : recherche, filtre par statut, fiche dépliable avec écoute. */
export function NamesListPage() {
  const { state, setStatus, consult } = useNames();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  // /noms/liste?nom=34 : ouvre et montre ce nom (lien depuis la page Progrès).
  const target = Number(useSearchParams()[0].get('nom')) || null;

  useEffect(() => {
    if (target) document.getElementById(`nom-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [target]);

  const list = useMemo(
    () => searchNames(NAMES, query).filter((n) => filter === 'all' || statusOf(state.progress[n.id]) === filter),
    [query, filter, state.progress],
  );

  return (
    <>
      <PageHeader eyebrow="الأسماء الحسنى" title="Apprendre les noms" subtitle="Touche un nom pour voir son explication et son verset." />
      <NamesNav />
      <SearchField value={query} onChange={setQuery} placeholder="Chercher : miséricordieux, rahman, الغفور…" label="Chercher un nom" />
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
          open={n.id === target}
          status={statusOf(state.progress[n.id])}
          onStatus={(s) => setStatus(n.id, s)}
          onOpen={() => consult(n.id)}
        />
      ))}
      <p className="notice names-note">
        La liste suit les énumérations d’at-Tirmidhī (n° 3507) et d’Ibn Mājah (n° 3861). Le hadith authentique est celui qui
        promet le Paradis à qui dénombre les 99 noms (Bukhārī 2736, Muslim 2677) ; at-Tirmidhī précise lui-même que
        l’énumération n’a pas de chaîne authentique. Les noms d’Allah ne se limitent pas à ces 99.
      </p>
    </>
  );
}
