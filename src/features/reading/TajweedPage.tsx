import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RULE_GROUPS, rulesFor } from '../../content/reading/rules';
import { versesOf } from '../../content/reading/surahText';
import { riwayaOf, type Riwaya } from '../../domain/reading/riwaya';
import { Card, PageHeader } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

function Example({ value, riwaya }: { value: string; riwaya: Riwaya }) {
  const [s, v, range] = value.split(':');
  const [from, to] = range.split('-').map(Number);
  return (
    <Link className="rule__example" to={`/lire/sourates/${s}`}>
      <span lang="ar" dir="rtl">
        {versesOf(Number(s), riwaya)[Number(v) - 1]
          .slice(from - 1, to)
          .map((w) => w.text)
          .join(' ')}
      </span>
      <small>
        {s}:{v}
      </small>
    </Link>
  );
}

export function TajweedPage() {
  const { hash } = useLocation();
  const { riwaya } = useReading();
  const rules = rulesFor(riwaya);
  // Venu d'un mot : on affiche directement sa règle.
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <>
      <PageHeader eyebrow="التجويد" title="Règles de tajwīd" subtitle={`Lecture de ${riwayaOf(riwaya).full}. Un temps dure à peu près le temps de plier un doigt.`} />
      <p className="notice reading-notice">Ces règles se transmettent à l’oral : fais-toi corriger par un enseignant.</p>
      {RULE_GROUPS.filter((g) => rules.some((r) => r.group === g.id)).map((g) => (
        <Card key={g.id} title={g.title}>
          <p className="muted">{g.intro}</p>
          {rules.filter((r) => r.group === g.id).map((r) => (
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
                  <Example key={e} value={e} riwaya={riwaya} />
                ))}
              </div>
            </article>
          ))}
        </Card>
      ))}
      <p className="muted">
        Sources : <em>Tuḥfat al-Aṭfāl</em> de Sulaymān al-Jamzūrī et <em>al-Muqaddima</em> d’Ibn al-Jazarī. Durées selon la voie
        d’ash-Shāṭibiyya.{' '}
        {riwaya === 'warsh'
          ? 'Warsh est présenté par la voie d’al-Azraq. Certains mots ont deux lectures transmises : l’application ne signale que les cas nets, ton enseignant te donnera les autres.'
          : 'Les règles du rāʾ ne sont pas détaillées ici.'}
      </p>
    </>
  );
}
