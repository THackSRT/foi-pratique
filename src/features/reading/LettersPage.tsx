import { useState } from 'react';
import { LETTERS } from '../../content/reading/letters';
import { PageHeader } from '../../shared/ui';
import { LetterCard } from './components';
import './reading.css';

/** Tableau de toutes les lettres, pour s'y reporter à tout moment. */
export function LettersPage() {
  const [current, setCurrent] = useState(LETTERS[0]);
  return (
    <>
      <PageHeader eyebrow="الحروف" title="Les lettres" subtitle="Touche une lettre pour voir ses formes et sa prononciation." />
      <div aria-live="polite">
        <LetterCard letter={current} />
      </div>
      <div className="letters-grid" dir="rtl">
        {LETTERS.map((l) => (
          <button key={l.char} type="button" aria-label={l.name} aria-pressed={l === current} onClick={() => setCurrent(l)}>
            <span lang="ar">{l.char}</span>
          </button>
        ))}
      </div>
    </>
  );
}
