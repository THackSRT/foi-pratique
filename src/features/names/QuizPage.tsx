import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAMES } from '../../content/names';
import { buildQuiz, recordQuiz } from '../../domain/names';
import { ArabicText, Card, PageHeader } from '../../shared/ui';
import { todayKey } from '../../shared/lib/date';
import { namesStore } from './namesStore';
import { NamesNav } from './components/NamesNav';
import './names.css';

const byId = new Map(NAMES.map((n) => [n.id, n]));

export function QuizPage() {
  const date = todayKey();
  // Les questions sont tirées une fois : répondre ne doit pas les changer en cours de route.
  const questions = useMemo(() => buildQuiz(namesStore.get(), NAMES, date), [date]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ nameId: number; correct: boolean }[]>([]);

  if (questions.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Révision" title="Questionnaire" />
        <NamesNav />
        <Card>
          <p>Découvre au moins quatre noms pour ouvrir le questionnaire.</p>
          <Link to="/noms/liste" className="button">
            Parcourir les noms
          </Link>
        </Card>
      </>
    );
  }

  if (index >= questions.length) {
    const score = answers.filter((a) => a.correct).length;
    return (
      <>
        <PageHeader eyebrow="Révision" title="Résultat" />
        <NamesNav />
        <Card>
          <p className="names-score">
            {score} / {answers.length}
          </p>
          <p>
            {score === answers.length
              ? 'Parfait, qu’Allah t’accorde de retenir.'
              : 'Les noms manqués reviendront demain à la révision.'}
          </p>
          <Link to="/noms/progres" className="button">
            Voir ma progression
          </Link>
        </Card>
      </>
    );
  }

  const q = questions[index];
  const name = byId.get(q.nameId)!;
  const answered = picked !== null;

  const choose = (id: number) => {
    if (answered) return;
    setPicked(id);
    setAnswers((a) => [...a, { nameId: q.nameId, correct: id === q.nameId }]);
  };

  const next = () => {
    const last = index === questions.length - 1;
    // Le résultat n'est enregistré qu'une fois le questionnaire terminé.
    if (last) namesStore.set(recordQuiz(namesStore.get(), answers, date));
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <>
      <PageHeader eyebrow={`Question ${index + 1} sur ${questions.length}`} title="Questionnaire" />
      <NamesNav />
      <Card>
        <p className="muted">{q.direction === 'ar2fr' ? 'Que signifie ce nom ?' : 'Quel nom correspond à ce sens ?'}</p>
        {q.direction === 'ar2fr' ? (
          <ArabicText className="arabic--lg">{name.arabic}</ArabicText>
        ) : (
          <p className="names-prompt">{name.meaning}</p>
        )}
        <div className="names-options" role="group" aria-label="Propositions">
          {q.options.map((o) => {
            const state = !answered ? '' : o.id === q.nameId ? 'is-right' : o.id === picked ? 'is-wrong' : '';
            return (
              <button key={o.id} type="button" className={`names-option ${state}`} disabled={answered} onClick={() => choose(o.id)}>
                {o.arabic && (
                  <span lang="ar" dir="rtl" className="names-option__ar">
                    {o.arabic}
                  </span>
                )}
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>
        {answered && (
          <>
            <p className="names-feedback" role="status">
              {picked === q.nameId ? 'Bonne réponse.' : `C’était : ${name.transliteration} — ${name.meaning}.`}
            </p>
            <button type="button" className="button" onClick={next}>
              {index === questions.length - 1 ? 'Voir le résultat' : 'Question suivante'}
            </button>
          </>
        )}
      </Card>
    </>
  );
}
