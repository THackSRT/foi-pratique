import { TOPIC_LABELS } from '../../../content/books';
import type { Book } from '../../../domain/types';

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="card book">
      <div className="book__tags">
        <span className="badge">{TOPIC_LABELS[book.topic]}</span>
        <span className="badge badge--gold">Phase {book.phase}</span>
        {book.school === 'malikite' && <span className="badge badge--gold">École malékite</span>}
      </div>
      <h2 className="book__title">{book.title}</h2>
      <p className="book__author">{book.author}</p>
      <p className="book__desc">{book.description}</p>
      <div className="book__links">
        {book.freeUrl && (
          <a className="button" href={book.freeUrl} target="_blank" rel="noreferrer">
            Lire gratuitement
          </a>
        )}
        {book.purchase && <p className="book__purchase">À acheter : {book.purchase}</p>}
      </div>
    </article>
  );
}
