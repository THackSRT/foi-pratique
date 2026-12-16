import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FAST_STEPS, FAST_TYPES, type FastStep, type FastType } from '../../../domain/fasting';
import type { FastDay, FastStatus } from '../../../domain/hijri';
import type { DayTimes } from '../../../domain/prayerTimes';
import { formatTime } from '../../prayers/formatTime';

const OPTIONS: Record<'ramadan' | 'autre', { id: FastType; label: string }[]> = {
  ramadan: [
    { id: 'ramadan', label: 'Jeûné' },
    { id: 'manque', label: 'Non jeûné' },
  ],
  autre: [
    { id: 'surerogatoire', label: 'Surérogatoire' },
    { id: 'rattrapage', label: 'Rattrapage' },
  ],
};

const SHORT: Record<FastType, string> = {
  surerogatoire: 'Surérogatoire',
  ramadan: 'Jeûné',
  rattrapage: 'Rattrapage',
  manque: 'Non jeûné',
};

interface Props {
  info: FastDay;
  /** Raisons choisies dans « Mes jeûnes » qui tombent ce jour-là. */
  planned: string;
  type: FastType | null;
  times: DayTimes | null;
  isStepDone(id: string): boolean;
  onType(type: FastType | null): void;
  onStep(id: string, done: boolean): void;
}

/** Le jeûne du jour, sur le modèle de la carte d'une prière : état, horaires, et ce qui l'accompagne. */
export function FastCard({ info, planned, type, times, isStepDone, onType, onStep }: Props) {
  const [open, setOpen] = useState(type !== null && type !== 'manque');
  const forbidden = info.status === 'interdit';
  const options = [...OPTIONS[info.status === 'ramadan' ? 'ramadan' : 'autre']];
  // Un choix déjà noté reste visible même si le calendrier a été décalé depuis.
  if (type && !options.some((o) => o.id === type)) options.push({ id: type, label: SHORT[type] });

  const groups = (
    [
      ['avant', 'Avant'],
      ['pendant', 'Pendant'],
      ['apres', 'À la rupture'],
    ] as const
  ).map(([when, label]) => ({ label, steps: FAST_STEPS.filter((s) => s.when === when) }));
  const doneSteps = FAST_STEPS.filter((s) => isStepDone(s.id)).length;
  const typeLabel = FAST_TYPES.find((t) => t.id === type)?.hint;

  const renderStep = (step: FastStep) => (
    <li key={step.id} className="prayer-step">
      <label className="practice__check">
        <input type="checkbox" checked={isStepDone(step.id)} onChange={(e) => onStep(step.id, e.target.checked)} />
        <span className="practice__box" aria-hidden="true" />
        <span className="practice__text">
          <span className="practice__label">{step.label}</span>
          <span className="practice__ref">{step.reference}</span>
        </span>
      </label>
      {step.link && (
        <Link className="prayer-step__link" to={step.link.to}>
          {step.link.label} →
        </Link>
      )}
    </li>
  );

  return (
    <article className={`card prayer fast fast--${info.status as FastStatus} ${type ? `is-${type}` : ''}`}>
      <header className="prayer__head">
        <div className="prayer__names">
          <h2 className="prayer__name">Jeûne du jour</h2>
          <span className="prayer__ar" lang="ar" dir="rtl">
            الصيام
          </span>
          {planned && <span className="badge">Prévu</span>}
        </div>
        {times && !forbidden && (
          <div className="prayer__meta fast__times">
            <span className="prayer__time">
              {formatTime(times.fajr)} → {formatTime(times.maghrib)}
            </span>
            <span className="prayer__rakat">suḥūr → ifṭār</span>
          </div>
        )}
      </header>

      {planned && <p className="fast__planned">Dans mes jeûnes : {planned}</p>}

      {info.reasons.length > 0 && (
        <ul className="fast__reasons">
          {info.reasons.map((r) => (
            <li key={r.label}>
              {r.label} <span className="practice__ref">· {r.reference}</span>
            </li>
          ))}
        </ul>
      )}
      {info.warning && (
        <p className="jeune-warning">
          {info.warning.label} <span className="practice__ref">{info.warning.reference}</span>
        </p>
      )}

      {forbidden ? (
        <p className="fast__forbidden">Jour de fête : on ne jeûne pas aujourd’hui.</p>
      ) : (
        <div
          className="prayer-status fast__status"
          style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
          role="radiogroup"
          aria-label="Jeûne du jour"
        >
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={type === o.id}
              className={`prayer-status__option fast__option is-${o.id} ${type === o.id ? 'is-selected' : ''}`}
              onClick={() => onType(type === o.id ? null : o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      {typeLabel && <p className="fast__hint">{typeLabel}</p>}

      <button type="button" className="prayer__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          Avant, pendant et à la rupture · {doneSteps}/{FAST_STEPS.length}
        </span>
        <svg className="prayer__chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="prayer__steps">
          {groups.map((g) => (
            <section key={g.label}>
              <p className="prayer__group">{g.label}</p>
              <ul className="practice-list">{g.steps.map(renderStep)}</ul>
            </section>
          ))}
        </div>
      )}
    </article>
  );
}
