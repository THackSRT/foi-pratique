import { useState } from 'react';
import { BOOKS } from '../../content/books';
import { PHASES } from '../../content/phases';
import type { PhaseId } from '../../domain/types';
import { PageHeader } from '../../shared/ui';
import { BookCard } from './components/BookCard';
import './library.css';

type Filter = PhaseId | 'all';

export function LibraryPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const books = filter === 'all' ? BOOKS : BOOKS.filter((b) => b.phase === filter);

  return (
    <>
      <PageHeader
        eyebrow="Bibliothèque"
        title="Livres de la feuille de route"
        subtitle="Les éditions gratuites et légales sont proposées en priorité. Pour les autres écoles, le précis d’initiation se choisit avec un professeur."
      />

      <div className="tabs" role="tablist" aria-label="Filtrer par phase">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`tabs__tab ${filter === 'all' ? 'is-active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tous
        </button>
        {PHASES.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={filter === p.id}
            className={`tabs__tab ${filter === p.id ? 'is-active' : ''}`}
            onClick={() => setFilter(p.id)}
          >
            Phase {p.id}
          </button>
        ))}
      </div>

      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </>
  );
}
