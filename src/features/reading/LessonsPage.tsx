import { Link } from 'react-router-dom';
import { lessonsFor, PARTS } from '../../content/reading/lessons';
import { riwayaOf } from '../../domain/reading/riwaya';
import { Card, PageHeader, ProgressBar } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

/** Accueil de l'application : la suite à faire et toutes les leçons. */
export function LessonsPage() {
  const { state, riwaya, due } = useReading();
  const lessons = lessonsFor(riwaya);
  const done = lessons.filter((l) => state.lessons[l.id]).length;
  const next = lessons.find((l) => !state.lessons[l.id]);

  return (
    <>
      <PageHeader eyebrow="اقرأ" title="Lire le Coran" subtitle="De la première lettre aux sourates courtes." />

      <p className="reading-riwaya">
        Lecture : <strong>{riwayaOf(riwaya).full}</strong> <Link to="/reglages#lecture">Changer</Link>
      </p>

      <Card title={next ? 'Ta prochaine leçon' : 'Leçons terminées'}>
        {next ? (
          <Link to={`/lire/lecon/${next.id}`} className="button">
            {next.title}
          </Link>
        ) : (
          <Link to="/lire/sourates" className="button">
            Lire les sourates courtes
          </Link>
        )}
        {due.length > 0 && (
          <Link to="/lire/reviser" className="button button--ghost reading-gap">
            Réviser {due.length} carte{due.length > 1 ? 's' : ''}
          </Link>
        )}
        <p className="muted reading-count">
          {done} leçon{done > 1 ? 's' : ''} sur {lessons.length}
        </p>
        <ProgressBar value={done / lessons.length} label="Leçons terminées" />
      </Card>

      <p className="notice reading-notice">
        Cette application t’apprend à reconnaître et à déchiffrer. La prononciation juste s’apprend en écoutant et en récitant
        devant un enseignant.
      </p>

      {PARTS.map((part) => (
        <Card key={part.id} title={part.title}>
          <ol className="reading-list">
            {lessons.filter((l) => l.part === part.id).map((l) => (
              <li key={l.id}>
                <Link to={`/lire/lecon/${l.id}`} className={state.lessons[l.id] ? 'is-done' : ''}>
                  <span>{l.title}</span>
                  <span aria-label={state.lessons[l.id] ? 'terminée' : 'à faire'}>{state.lessons[l.id] ? '✓' : '○'}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      ))}
    </>
  );
}
