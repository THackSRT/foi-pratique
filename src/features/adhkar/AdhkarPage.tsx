import { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ADHKAR, DHIKR_CATEGORIES, isDhikrCategory } from '../../content/adhkar';
import { searchAdhkar } from '../../domain/adhkarSearch';
import { PageHeader } from '../../shared/ui';
import { DhikrCard } from './components/DhikrCard';
import { SearchField } from './components/SearchField';
import './adhkar.css';

const DEFAULT_CATEGORY = 'apres-priere';

export function AdhkarPage() {
  // La catégorie vit dans l'adresse (#/dua/matin-soir) : une notification peut ouvrir la bonne.
  const { cat } = useParams();
  const [params] = useSearchParams();
  // #/dua/…?id=… : fait défiler jusqu'à la formule visée (lien depuis le suivi des prières).
  const target = params.get('id');
  const category = isDhikrCategory(cat ?? null) ? cat : undefined;
  // La recherche appartient à la catégorie ouverte : en changer la referme.
  const [search, setSearch] = useState({ category, text: '' });
  const query = search.category === category ? search.text : '';
  const setQuery = (text: string) => setSearch({ category, text });

  useEffect(() => {
    if (!target) return;
    const el = document.getElementById(`dhikr-${target}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [target, category]);

  const results = useMemo(() => searchAdhkar(ADHKAR, query), [query]);
  const searching = query.trim().length > 0;

  // Ancienne adresse (/dua?cat=…) ou catégorie inconnue : on ouvre une vraie catégorie.
  if (!category) {
    const legacy = params.get('cat');
    const to = isDhikrCategory(legacy) ? legacy : DEFAULT_CATEGORY;
    return <Navigate to={{ pathname: `/dua/${to}`, search: target ? `?id=${encodeURIComponent(target)}` : '' }} replace />;
  }

  const items = ADHKAR.filter((d) => d.category === category);
  const categoryLabel = DHIKR_CATEGORIES.find((c) => c.id === category)?.label;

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
          <h2 className="adhkar__category">{categoryLabel}</h2>
          <div>
            {items.map((d) => (
              <DhikrCard key={d.id} dhikr={d} highlighted={d.id === target} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
