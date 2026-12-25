import { Link, useParams } from 'react-router-dom';
import { letterOf } from '../../content/reading/letters';
import { lessonsFor } from '../../content/reading/lessons';
import { Card, PageHeader } from '../../shared/ui';
import { LetterCard, WordButton } from './components';
import { useReading } from './useReading';
import './reading.css';

export function LessonPage() {
  const { id } = useParams();
  const { state, riwaya, complete } = useReading();
  const lessons = lessonsFor(riwaya);
  const index = lessons.findIndex((l) => l.id === id);
  const lesson = lessons[index];
  if (!lesson) {
    return (
      <Card title="Leçon introuvable">
        <Link to="/lire">Retour aux leçons</Link>
      </Card>
    );
  }
  const done = Boolean(state.lessons[lesson.id]);
  const next = lessons[index + 1];

  return (
    <>
      <PageHeader eyebrow={`Leçon ${index + 1} sur ${lessons.length}`} title={lesson.title} subtitle={lesson.intro} />

      {lesson.letters?.map((c) => <LetterCard key={c} letter={letterOf(c)!} />)}

      {lesson.signs && (
        <Card title="À reconnaître">
          <ul className="signs">
            {lesson.signs.map((s) => (
              <li key={s.id}>
                <span className="signs__arabic" lang="ar" dir="rtl">
                  {s.arabic}
                </span>
                <div>
                  <strong>{s.name}</strong> <span className="badge">{s.sound}</span>
                  <p>{s.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {lesson.words && (
        <Card title={lesson.id === 'formes' ? 'Retrouve les lettres' : 'À toi de lire'}>
          <p className="muted">Essaie d’abord seul, puis touche le mot pour vérifier.</p>
          <div className="words" dir="rtl">
            {lesson.words.map((w) => (
              <WordButton key={w} wordRef={w} />
            ))}
          </div>
        </Card>
      )}

      {lesson.pauses && (
        <Card title="En t’arrêtant sur le mot">
          <p className="muted">Dis le mot comme si le verset s’arrêtait là, puis vérifie.</p>
          <div className="words" dir="rtl">
            {lesson.pauses.map((p) => (
              <WordButton key={p.ref} wordRef={p.ref} answer={p.pause} />
            ))}
          </div>
        </Card>
      )}

      {lesson.tip && <p className="notice reading-notice">{lesson.tip}</p>}

      <div className="reading-actions">
        {!done && (
          <button type="button" className="button" onClick={() => complete(lesson)}>
            J’ai terminé cette leçon
          </button>
        )}
        {done && (
          <Link className="button" to={next ? `/lire/lecon/${next.id}` : '/lire/sourates'}>
            {next ? `Suite : ${next.title}` : 'Lire les sourates'}
          </Link>
        )}
        <Link className="button button--ghost" to="/lire">
          Toutes les leçons
        </Link>
      </div>
      {done && <p className="muted reading-count">Leçon terminée. Ses cartes reviennent dans « Réviser ».</p>}
    </>
  );
}
