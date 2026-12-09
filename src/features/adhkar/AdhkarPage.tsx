import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ADHKAR, DHIKR_CATEGORIES, isDhikrCategory } from '../../content/adhkar';
import { searchAdhkar } from '../../domain/adhkarSearch';
import type { DhikrCategory } from '../../domain/types';
import { PageHeader } from '../../shared/ui';
import { DhikrCard } from './components/DhikrCard';
import { SearchField } from './components/SearchField';
import './adhkar.css';

const DEFAULT_CATEGORY: DhikrCategory = 'apres-priere';

export function AdhkarPage() {
  // La catégorie vit dans l'adresse (#/adhkar?cat=matin-soir) : une notification peut ouvrir la bonne.
  const [params, setParams] = useSearchParams();
  const raw = params.get('cat');
  const category = isDhikrCategory(raw) ? raw : DEFAULT_CATEGORY;
  const [query, setQuery] = useState('');
  // #/adhkar?cat=…&id=… : fait défiler jusqu'à la formule visée (lien depuis le suivi des prières).
  const target = params.get('id');

  useEffect(() => {
    if (!target) return;
    const el = document.getElementById(`dhikr-${target}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [target, category]);

  const results = useMemo(() => searchAdhkar(ADHKAR, query), [query]);
  const searching = query.trim().length > 0;
  const items = ADHKAR.filter((d) => d.category === category);

  const selectCategory = (id: DhikrCategory) => {
    setQuery('');
    setParams({ cat: id }, { replace: true });
  };

  return (
    <>
      <PageHeader
        eyebrow="Évocations"
        title="Adhkār et invocations"
        subtitle={`${ADHKAR.length} formules authentiques, avec leur sens et leur référence. Les traductions sont des traductions de sens.`}
      />

      <SearchField value={query} onChange={setQuery} />

      {searching ? (
        <section aria-live="polite">
          <p className="muted adhkar__count">
            {results.length === 0
              ? 'Aucune formule ne correspond. Essaie un autre mot : « maison », « pluie », « colère »…'
              : `${results.length} formule${results.length > 1 ? 's' : ''}`}
          </p>
          {results.map((d) => (
            <DhikrCard key={d.id} dhikr={d} showCategory />
          ))}
        </section>
      ) : (
        <>
          <div className="tabs" role="tablist" aria-label="Catégories">
            {DHIKR_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                className={`tabs__tab ${category === c.id ? 'is-active' : ''}`}
                onClick={() => selectCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div role="tabpanel">
            {items.map((d) => (
              <DhikrCard key={d.id} dhikr={d} highlighted={d.id === target} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
