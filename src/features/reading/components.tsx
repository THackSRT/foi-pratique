import { useState } from 'react';
import { formsOf, type ArabicLetter } from '../../content/reading/letters';
import { wordAt } from '../../content/reading/surahText';
import { transliterate } from '../../domain/reading/transliterate';

/** Une lettre, sa prononciation et ses formes. */
export function LetterCard({ letter }: { letter: ArabicLetter }) {
  return (
    <article className="letter">
      <div className="letter__head">
        <span className="letter__char" lang="ar" dir="rtl">
          {letter.char}
        </span>
        <div>
          <h3>
            {letter.name} <span className="badge">{letter.sound}</span>
          </h3>
          <p>{letter.hint}</p>
          <p className="muted">{letter.place}</p>
        </div>
      </div>
      <ul className="letter__forms" dir="rtl">
        {formsOf(letter).map((f) => (
          <li key={f.label}>
            <span lang="ar">{f.text}</span>
            <small dir="ltr">{f.label}</small>
          </li>
        ))}
      </ul>
    </article>
  );
}

/** Mot à déchiffrer : la prononciation reste cachée tant qu'on ne touche pas le mot. */
export function WordButton({ wordRef, answer }: { wordRef: string; answer?: string }) {
  const [open, setOpen] = useState(false);
  const word = wordAt(wordRef);
  const [s, v] = wordRef.split(':');
  return (
    <button type="button" className="word" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className="word__arabic" lang="ar" dir="rtl">
        {word}
      </span>
      <span className="word__sound">{open ? (answer ?? transliterate(word)) : 'Voir'}</span>
      <small className="muted">
        {s}:{v}
      </small>
    </button>
  );
}
