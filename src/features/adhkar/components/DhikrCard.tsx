import type { Dhikr } from '../../../domain/types';
import { ArabicText } from '../../../shared/ui';
import { DhikrCounter } from './DhikrCounter';

export function DhikrCard({ dhikr }: { dhikr: Dhikr }) {
  const repeat = dhikr.countLabel ?? (dhikr.count && dhikr.count > 1 ? `×${dhikr.count}` : '×1');
  return (
    <article className="card dhikr">
      <header className="dhikr__head">
        <h2 className="dhikr__title">{dhikr.title}</h2>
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
