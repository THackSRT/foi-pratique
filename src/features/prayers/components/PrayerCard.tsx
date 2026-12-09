import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRAYER_STATUSES, type PrayerInfo, type PrayerStatus, type PrayerStep } from '../../../domain/prayers';
import { formatTime } from '../formatTime';

interface Props {
  prayer: PrayerInfo;
  time: Date | null;
  status: PrayerStatus | null;
  isCurrent: boolean;
  isStepDone(step: string): boolean;
  onStatus(status: PrayerStatus | null): void;
  onStep(step: string, done: boolean): void;
}

function textLink(step: PrayerStep) {
  if (!step.text) return null;
  const params = new URLSearchParams({ cat: step.text.category });
  if (step.text.dhikrId) params.set('id', step.text.dhikrId);
  return (
    <Link className="prayer-step__link" to={`/adhkar?${params.toString()}`}>
      {step.text.label} →
    </Link>
  );
}

/** Une prière : heure, état, et ce qui l'accompagne avant et après. */
export function PrayerCard({ prayer, time, status, isCurrent, isStepDone, onStatus, onStep }: Props) {
  const [open, setOpen] = useState(isCurrent);
  const groups = (
    [
      ['avant', 'Avant'],
      ['priere', 'La prière'],
      ['apres', 'Après'],
    ] as const
  ).map(([when, label]) => ({ label, steps: prayer.steps.filter((s) => s.when === when) }));
  const doneSteps = prayer.steps.filter((s) => isStepDone(s.id)).length;

  const renderStep = (step: PrayerStep) => (
    <li key={step.id} className="prayer-step">
      <label className="practice__check">
        <input type="checkbox" checked={isStepDone(step.id)} onChange={(e) => onStep(step.id, e.target.checked)} />
        <span className="practice__box" aria-hidden="true" />
        <span className="practice__text">
          <span className="practice__label">{step.label}</span>
          <span className="practice__ref">{step.reference}</span>
        </span>
      </label>
      {textLink(step)}
    </li>
  );

  return (
    <article className={`card prayer ${isCurrent ? 'is-current' : ''} ${status ? `is-${status}` : ''}`}>
      <header className="prayer__head">
        <div className="prayer__names">
          <h2 className="prayer__name">{prayer.name}</h2>
          <span className="prayer__ar" lang="ar" dir="rtl">
            {prayer.arabic}
          </span>
          {isCurrent && <span className="badge">En cours</span>}
        </div>
        <div className="prayer__meta">
          {time && <span className="prayer__time">{formatTime(time)}</span>}
          <span className="prayer__rakat">{prayer.rakat} rakʿa</span>
        </div>
      </header>

      <div className="prayer-status" role="radiogroup" aria-label={`État de la prière du ${prayer.name}`}>
        {PRAYER_STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={status === s.id}
            className={`prayer-status__option is-${s.id} ${status === s.id ? 'is-selected' : ''}`}
            onClick={() => onStatus(status === s.id ? null : s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <button type="button" className="prayer__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          Avant, pendant et après · {doneSteps}/{prayer.steps.length}
        </span>
        <svg className="prayer__chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="prayer__steps">
          {groups
            .filter((g) => g.steps.length > 0)
            .map((g) => (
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
