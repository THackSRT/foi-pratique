import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ruleOf } from '../../content/reading/rules';
import { basmalaOf, SHORT_SURAHS, versesOf } from '../../content/reading/surahText';
import { surahKey } from '../../domain/reading/progress';
import { riwayaOf, type Riwaya } from '../../domain/reading/riwaya';
import { Card, PageHeader } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

/** Écoute de la sourate dans la lecture choisie. */
const LISTEN: Record<Riwaya, { label: string; url(id: number): string }> = {
  hafs: { label: 'Écouter sur quran.com', url: (id) => `https://quran.com/${id}` },
  warsh: { label: 'Écouter al-Ḥuṣarī (Warsh)', url: (id) => `https://surahquran.com/sheikh-122-sora-${id}-mp3-fr.html` },
};

/** Lecture mot par mot : toucher un mot donne sa prononciation et ses règles. */
export function SurahPage() {
  const { id } = useParams();
  const { riwaya } = useReading();
  // La page repart de zéro en changeant de sourate ou de lecture.
  return <Surah key={`${riwaya}-${id}`} id={Number(id)} />;
}

function Surah({ id }: { id: number }) {
  const { state, riwaya, toggleSurah } = useReading();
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
  const read = Boolean(state.surahs[surahKey(id, riwaya)]);
  const listen = LISTEN[riwaya];

  return (
    <>
      <PageHeader eyebrow={surah.arabic} title={surah.name} subtitle={`Lecture de ${riwayaOf(riwaya).name}. Touche un mot pour voir sa prononciation et ses règles.`} />
      <label className="reading-toggle">
        <input type="checkbox" checked={help} onChange={(e) => setHelp(e.target.checked)} />
        Afficher la prononciation sous chaque mot
      </label>

      {(id !== 1 || riwaya === 'warsh') && (
        <p className="basmala" lang="ar" dir="rtl">
          {basmalaOf(riwaya)}
        </p>
      )}

      {versesOf(id, riwaya).map((words, v) => {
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
                  <span lang="ar">{word.text}</span>
                  {help && <small dir="ltr">{word.sound}</small>}
                </button>
              ))}
              <span className="verse__number" dir="ltr">
                {v + 1}
              </span>
            </div>
            {w >= 0 && (
              <div className="verse__detail" aria-live="polite">
                <strong>{words[w].sound}</strong>
                {words[w].rules.map((r) => {
                  const rule = ruleOf(r, riwaya)!;
                  return (
                    <p key={r}>
                      <Link to={`/lire/tajwid#${r}`}>{rule.name}</Link> : {rule.how}
                    </p>
                  );
                })}
                {words[w].rules.length === 0 && <p className="muted">Pas de règle particulière à signaler.</p>}
              </div>
            )}
          </section>
        );
      })}

      <p className="muted reading-count">
        Chaque mot est transcrit voyelle finale comprise. En fin de verset, cette voyelle tombe.{' '}
        {riwaya === 'warsh'
          ? 'Une première lettre entre parenthèses ne se dit pas : le mot d’avant la porte déjà. Quelques sourates commencent ou finissent par un signe de liaison avec la sourate voisine.'
          : 'En liaison, l’alif ٱ ne se dit pas.'}
      </p>
      <div className="reading-actions">
        <button type="button" className={`button ${read ? 'button--ghost' : ''}`} onClick={() => toggleSurah(id)}>
          {read ? 'Lue sans aide ✓ (annuler)' : 'Je la lis sans aide'}
        </button>
        <a className="button button--ghost" href={listen.url(id)} target="_blank" rel="noreferrer">
          {listen.label}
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
