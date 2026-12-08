import { useState } from 'react';
import { ADHKAR, DHIKR_CATEGORIES } from '../../content/adhkar';
import type { DhikrCategory } from '../../domain/types';
import { PageHeader } from '../../shared/ui';
import { DhikrCard } from './components/DhikrCard';
import './adhkar.css';

export function AdhkarPage() {
  const [category, setCategory] = useState<DhikrCategory>('apres-priere');
  const items = ADHKAR.filter((d) => d.category === category);

  return (
    <>
      <PageHeader
        eyebrow="Évocations"
        title="Adhkār et invocations"
        subtitle="Formules authentiques, avec leur sens et leur référence. Les traductions sont des traductions de sens."
      />

      <div className="tabs" role="tablist" aria-label="Catégories">
        {DHIKR_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            className={`tabs__tab ${category === c.id ? 'is-active' : ''}`}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {items.map((d) => (
          <DhikrCard key={d.id} dhikr={d} />
        ))}
      </div>
    </>
  );
}
