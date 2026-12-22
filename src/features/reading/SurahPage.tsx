import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ruleOf } from '../../content/reading/rules';
import { SHORT_SURAHS, versesOf } from '../../content/reading/surahText';
import { versetRules } from '../../domain/reading/tajweed';
import { transliterate } from '../../domain/reading/transliterate';
import { Card, PageHeader } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

/** Lecture mot par mot : toucher un mot donne sa prononciation et ses règles. */
export function SurahPage() {
  const { id } = useParams();
  // La page repart de zéro en changeant de sourate.
  return <Surah key={id} id={Number(id)} />;
}

function Surah({ id }: { id: number }) {
  const { state, toggleSurah } = useReading();
  const [selected, setSelected] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const index = SHORT_SURAHS.findIndex((s) => s.id === id);
  const surah = SHORT_SURAHS[index];
  if (!surah) {
    return (
      <Card title="Sourate absente">
        <Link to="/lire/sourates">Retour aux sourates courtes</Link>
      </Card>
    );
  }
  const next = SHORT_SURAHS[index + 1];

  return (
    <>
      <PageHeader eyebrow={surah.arabic} title={surah.name} subtitle="Touche un mot pour voir sa prononciation et ses règles." />
      <label className="reading-toggle">
        <input type="checkbox" checked={help} onChange={(e) => setHelp(e.target.checked)} />
        Afficher la prononciation sous chaque mot
      </label>

      {id !== 1 && (
        <p className="basmala" lang="ar" dir="rtl">
          {versesOf(1)[0]}
        </p>
      )}

      {versesOf(id).map((verse, v) => {
        const words = verse.split(' ');
        const rules = versetRules(words);
        const w = selected?.startsWith(`${v}:`) ? Number(selected.split(':')[1]) : -1;
        return (
          <section key={v} className="verse" aria-label={`Verset ${v + 1}`}>
            <div className="verse__words" dir="rtl">
              {words.map((word, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={i === w}
                  className="verse__word"
                  onClick={() => setSelected(i === w ? null : `${v}:${i}`)}
                >
                  <span lang="ar">{word}</span>
                  {help && <small dir="ltr">{transliterate(word)}</small>}
                </button>
              ))}
              <span className="verse__number" dir="ltr">
                {v + 1}
              </span>
            </div>
            {w >= 0 && (
              <div className="verse__detail" aria-live="polite">
                <strong>{transliterate(words[w])}</strong>
                {rules[w].map((r) => {
                  const rule = ruleOf(r)!;
                  return (
                    <p key={r}>
                      <Link to={`/lire/tajwid#${r}`}>{rule.name}</Link> : {rule.how}
                    </p>
                  );
                })}
                {rules[w].length === 0 && <p className="muted">Pas de règle particulière à signaler.</p>}
              </div>
            )}
          </section>
        );
      })}

      <p className="muted reading-count">
        Chaque mot est transcrit comme si on le lisait seul, voyelle finale comprise. En liaison, l’alif ٱ ne se dit pas ; en fin
        de verset, la dernière voyelle tombe.
      </p>
      <div className="reading-actions">
        <button type="button" className={`button ${state.surahs[id] ? 'button--ghost' : ''}`} onClick={() => toggleSurah(id)}>
          {state.surahs[id] ? 'Lue sans aide ✓ (annuler)' : 'Je la lis sans aide'}
        </button>
        <a className="button button--ghost" href={`https://quran.com/${id}`} target="_blank" rel="noreferrer">
          Écouter sur quran.com
        </a>
        {next && (
          <Link className="button button--ghost" to={`/lire/sourates/${next.id}`}>
            Suivante : {next.name}
          </Link>
        )}
      </div>
    </>
  );
}
