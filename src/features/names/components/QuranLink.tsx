import type { DivineName } from '../../../domain/names';

const KIND_LABEL = {
  nom: 'ce nom apparaît dans le verset',
  racine: 'un mot de la même racine apparaît dans le verset',
} as const;

/** Référence coranique d'un nom, avec un lien vers le texte et ce que le verset contient exactement. */
export function QuranLink({ quran }: { quran: DivineName['quran'] }) {
  if (!quran) {
    return (
      <p className="names-ref">
        Ce nom n’apparaît pas tel quel dans le Coran : il figure dans la liste transmise par at-Tirmidhī (n° 3507) et Ibn Mājah (n° 3861).
      </p>
    );
  }
  const [sura, verse] = quran.ref.split(':');
  return (
    <p className="names-ref">
      <a href={`https://quran.com/${sura}/${verse}`} target="_blank" rel="noreferrer">
        Coran {quran.ref}
      </a>{' '}
      <span className="muted">— {KIND_LABEL[quran.kind]}.</span>
    </p>
  );
}
