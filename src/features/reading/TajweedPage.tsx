import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { RULE_GROUPS, RULES } from '../../content/reading/rules';
import { versesOf } from '../../content/reading/surahText';
import { Card, PageHeader } from '../../shared/ui';
import './reading.css';

function Example({ value }: { value: string }) {
  const [s, v, range] = value.split(':');
  const [from, to] = range.split('-').map(Number);
  return (
    <a className="rule__example" href={`https://quran.com/${s}/${v}`} target="_blank" rel="noreferrer">
      <span lang="ar" dir="rtl">
        {versesOf(Number(s))[Number(v) - 1].split(' ').slice(from - 1, to).join(' ')}
      </span>
      <small>
        {s}:{v}
      </small>
    </a>
  );
}

export function TajweedPage() {
  const { hash } = useLocation();
  // Venu d'un mot : on affiche directement sa règle.
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <>
      <PageHeader eyebrow="التجويد" title="Règles de tajwīd" subtitle="Lecture de Ḥafṣ ʿan ʿĀṣim. Un temps dure à peu près le temps de plier un doigt." />
      <p className="notice reading-notice">Ces règles se transmettent à l’oral : fais-toi corriger par un enseignant.</p>
      {RULE_GROUPS.map((g) => (
        <Card key={g.id} title={g.title}>
          <p className="muted">{g.intro}</p>
          {RULES.filter((r) => r.group === g.id).map((r) => (
            <article key={r.id} id={r.id} className={`rule ${hash === `#${r.id}` ? 'is-target' : ''}`}>
              <h3>
                {r.name} <span lang="ar">{r.arabic}</span>
              </h3>
              {r.letters && (
                <p className="rule__letters" lang="ar" dir="auto">
                  {r.letters}
                </p>
              )}
              <p>
                <strong>Quand :</strong> {r.when}
              </p>
              <p>
                <strong>Comment :</strong> {r.how}
              </p>
              <div className="rule__examples">
                {r.examples.map((e) => (
                  <Example key={e} value={e} />
                ))}
              </div>
            </article>
          ))}
        </Card>
      ))}
      <p className="muted">
        Sources : <em>Tuḥfat al-Aṭfāl</em> de Sulaymān al-Jamzūrī et <em>al-Muqaddima</em> d’Ibn al-Jazarī. Durées selon la voie
        d’ash-Shāṭibiyya. Les règles du rāʾ ne sont pas détaillées ici.
      </p>
    </>
  );
}
