import { useState } from 'react';
import type { DivineName, NameStatus } from '../../../domain/names';
import { ArabicText } from '../../../shared/ui';
import { AudioButton } from './AudioButton';
import { QuranLink } from './QuranLink';

const STATUS_LABEL: Record<NameStatus, string> = { new: 'Nouveau', learning: 'En cours', learned: 'Appris' };

interface Props {
  name: DivineName;
  status: NameStatus;
  onStatus: (status: NameStatus) => void;
  onOpen?: () => void;
  /** Fiche dépliée dès l'affichage (nom du jour). */
  open?: boolean;
  /** Nom prononcé en ce moment par la piste continue. */
  active?: boolean;
}

export function NameCard({ name, status, onStatus, onOpen, open = false, active = false }: Props) {
  const [expanded, setExpanded] = useState(open);

  const toggle = () => {
    if (!expanded) onOpen?.();
    setExpanded(!expanded);
  };

  return (
    <article id={`nom-${name.id}`} className={`card names-card ${active ? 'is-active' : ''}`}>
      <div className="names-card__row">
        <button type="button" className="names-card__main" aria-expanded={expanded} onClick={toggle}>
          <span className="names-card__num">{name.id}</span>
          <span className="names-card__text">
            <span className="names-card__translit">{name.transliteration}</span>
            <span className="names-card__meaning">{name.meaning}</span>
          </span>
          {!expanded && (
            <span className="names-card__arabic" lang="ar" dir="rtl">
              {name.arabic}
            </span>
          )}
        </button>
        <AudioButton id={name.id} name={name.transliteration} />
      </div>

      {expanded && (
        <div className="names-card__more">
          <ArabicText className="arabic--lg">{name.arabic}</ArabicText>
          <p>{name.explanation}</p>
          <QuranLink quran={name.quran} />
          <div className="names-card__status">
            <span className={`badge ${status === 'learned' ? 'badge--gold' : ''}`}>{STATUS_LABEL[status]}</span>
            {status !== 'learned' ? (
              <button type="button" className="button button--ghost" onClick={() => onStatus('learned')}>
                Je le connais
              </button>
            ) : (
              <button type="button" className="button button--ghost" onClick={() => onStatus('learning')}>
                À revoir
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
