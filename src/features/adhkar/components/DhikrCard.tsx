import { DHIKR_CATEGORIES } from '../../../content/adhkar';
import type { Dhikr } from '../../../domain/types';
import { ArabicText } from '../../../shared/ui';
import { DhikrCounter } from './DhikrCounter';

interface Props {
  dhikr: Dhikr;
  /** Affiche la catégorie (utile dans les résultats de recherche). */
  showCategory?: boolean;
  /** Formule visée par un lien : mise en évidence. */
  highlighted?: boolean;
}

export function DhikrCard({ dhikr, showCategory = false, highlighted = false }: Props) {
  const category = showCategory ? DHIKR_CATEGORIES.find((c) => c.id === dhikr.category)?.label : undefined;
  const context = [category, dhikr.occasion].filter(Boolean).join(' · ');
  const repeat = dhikr.countLabel ?? (dhikr.count && dhikr.count > 1 ? `×${dhikr.count}` : '×1');
  return (
    <article id={`dhikr-${dhikr.id}`} className={`card dhikr ${highlighted ? 'is-highlighted' : ''}`}>
      <header className="dhikr__head">
        <div>
          {context && <p className="dhikr__occasion">{context}</p>}
          <h2 className="dhikr__title">{dhikr.title}</h2>
        </div>
        <span className="badge">{repeat}</span>
      </header>

      <ArabicText>{dhikr.arabic}</ArabicText>
      {dhikr.transliteration && <p className="dhikr__translit">{dhikr.transliteration}</p>}
      <p className="dhikr__translation">{dhikr.translation}</p>
      {dhikr.merit && (
        <p className="dhikr__merit">
          <strong>Mérite :</strong> {dhikr.merit}
        </p>
      )}

      {dhikr.count && dhikr.count > 1 && <DhikrCounter target={dhikr.count} label={dhikr.title} />}

      <footer className="dhikr__ref">
        <span>Réf. {dhikr.reference}</span>
        {dhikr.toVerify && <span className="badge badge--red">texte arabe à vérifier</span>}
      </footer>
    </article>
  );
}
