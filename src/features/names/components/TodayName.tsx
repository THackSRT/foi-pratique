import type { DivineName, NameStatus } from '../../../domain/names';
import { AudioButton } from './AudioButton';
import { QuranLink } from './QuranLink';

interface Props {
  name: DivineName;
  status: NameStatus;
  onStatus: (status: NameStatus) => void;
}

/** Le nom du jour en grand : l'arabe d'abord, puis le sens, l'explication et le verset. */
export function TodayName({ name, status, onStatus }: Props) {
  return (
    <article className="today-name">
      <div className="today-name__top">
        <span className="today-name__num">Nom n° {name.id} sur 99</span>
        <AudioButton id={name.id} name={name.transliteration} />
      </div>
      <p className="today-name__arabic" lang="ar" dir="rtl">
        {name.arabic}
      </p>
      <h2 className="today-name__translit">{name.transliteration}</h2>
      <p className="today-name__meaning">{name.meaning}</p>
      <p className="today-name__explanation">{name.explanation}</p>
      <QuranLink quran={name.quran} />
      <button
        type="button"
        className={`button ${status === 'learned' ? 'button--ghost' : ''}`}
        onClick={() => onStatus(status === 'learned' ? 'learning' : 'learned')}
      >
        {status === 'learned' ? 'Je dois le revoir' : 'Je le connais par cœur'}
      </button>
    </article>
  );
}
