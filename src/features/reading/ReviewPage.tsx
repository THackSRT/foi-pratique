import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SESSION_SIZE } from '../../domain/reading/progress';
import { Card, PageHeader, ProgressBar } from '../../shared/ui';
import { cardOf } from './cards';
import { useReading } from './useReading';
import './reading.css';

/** Révision espacée : on lit la carte, on vérifie, on dit si on savait. */
export function ReviewPage() {
  const { state, riwaya, due, rate } = useReading();
  // La séance est figée au départ : noter une carte la retire des échéances.
  const [session, setSession] = useState<string[]>(() => due.slice(0, SESSION_SIZE));
  const [index, setIndex] = useState(0);
  const [known, setKnown] = useState(0);
  const [open, setOpen] = useState(false);

  const card = session[index] ? cardOf(session[index], riwaya) : null;
  const total = Object.keys(state.cards).length;

  const answer = (ok: boolean) => {
    rate(session[index], ok);
    if (ok) setKnown(known + 1);
    setOpen(false);
    setIndex(index + 1);
  };
  const restart = () => {
    setSession(due.slice(0, SESSION_SIZE));
    setIndex(0);
    setKnown(0);
  };

  return (
    <>
      <PageHeader eyebrow="المراجعة" title="Réviser" subtitle="Ce que tu sais revient de moins en moins souvent, le reste revient demain." />
      {card ? (
        <Card>
          <ProgressBar value={index / session.length} label="Avancement de la révision" />
          <p className="muted reading-count">
            Carte {index + 1} sur {session.length}
          </p>
          <p className="flash" lang="ar" dir="rtl">
            {card.front}
          </p>
          {open ? (
            <>
              <p className="flash__answer">{card.answer}</p>
              <p className="flash__detail">{card.detail}</p>
              <div className="reading-actions">
                <button type="button" className="button button--ghost" onClick={() => answer(false)}>
                  À revoir
                </button>
                <button type="button" className="button" onClick={() => answer(true)}>
                  Je savais
                </button>
              </div>
            </>
          ) : (
            <div className="reading-actions">
              <button type="button" className="button" onClick={() => setOpen(true)}>
                Voir la réponse
              </button>
            </div>
          )}
        </Card>
      ) : (
        <Card title={session.length ? 'Révision terminée' : 'Rien à réviser aujourd’hui'}>
          <p>
            {session.length
              ? `Tu savais ${known} carte${known > 1 ? 's' : ''} sur ${session.length}.`
              : total
                ? 'Tes cartes reviendront le moment venu.'
                : 'Termine une première leçon : ses lettres et ses mots arriveront ici le lendemain.'}
          </p>
          <div className="reading-actions">
            {due.length > 0 && (
              <button type="button" className="button" onClick={restart}>
                Continuer ({due.length})
              </button>
            )}
            <Link to="/lire" className="button button--ghost">
              Aller aux leçons
            </Link>
          </div>
        </Card>
      )}
    </>
  );
}
