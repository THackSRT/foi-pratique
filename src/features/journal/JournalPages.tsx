import { useEffect, useMemo, useState } from 'react';
import { useRepository } from '../../data/repositoryContext';
import type { WeeklyReview } from '../../domain/types';
import { addDays, formatLong, todayKey, weekStart } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { WeeklyReviewForm } from '../tracking/components/WeeklyReviewForm';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { useWeeklyReview } from '../tracking/hooks/useWeeklyReview';
import { TrackPractices } from '../tracks/components/TrackPractices';
import { useTrackDay } from '../tracks/hooks/useTrackDay';
import { TrackDayLayout } from '../tracks/TrackDayLayout';
import { DaySummary } from './DaySummary';
import './journal.css';

/** Bilan du soir : ce qui a été fait, et la faute à réparer demain. */
export function JournalDayPage() {
  const day = useTrackDay('journal');
  return (
    <TrackDayLayout
      track="journal"
      day={day}
      subtitle="« Faites votre propre compte avant qu’on ne vous demande des comptes. » (rapporté de ʿUmar ; Tirmidhī, après le n° 2459)"
    >
      <DaySummary log={day.log} phase={day.phase} date={day.date} />

      <Card title="Bilan du soir">
        <label className="field">
          <span className="field__label">Quelle faute réparer demain, et comment ?</span>
          <textarea
            className="field__input"
            value={day.log.note}
            onChange={(e) => day.setNote(e.target.value)}
            placeholder="Par exemple : prier le Ẓuhr dès l’appel ; une aumône pour la prière retardée."
          />
        </label>
        <p className="muted">Enregistré automatiquement.</p>
      </Card>

      <TrackPractices track="journal" phase={day.phase} date={day.date} log={day.log} onChange={day.setPractice} />
    </TrackDayLayout>
  );
}

/** Bilan de la semaine. */
export function JournalWeekPage() {
  const currentWeek = weekStart(todayKey());
  const [start, setStart] = useState(currentWeek);
  const { review, save } = useWeeklyReview(start);

  return (
    <>
      <PageHeader eyebrow="Journal" title="Bilan de la semaine" subtitle="Ne rien ajouter tant que l’habitude fragile n’est pas stable." />
      <div className="day-nav">
        <button type="button" className="day-nav__btn" aria-label="Semaine précédente" onClick={() => setStart(addDays(start, -7))}>
          ‹
        </button>
        <div className="day-nav__label">{start === currentWeek ? 'Cette semaine' : `Semaine du ${formatLong(start)}`}</div>
        <button
          type="button"
          className="day-nav__btn"
          aria-label="Semaine suivante"
          disabled={start >= currentWeek}
          onClick={() => setStart(addDays(start, 7))}
        >
          ›
        </button>
      </div>
      <WeeklyReviewForm key={`${review.weekStart}:${review.updatedAt}`} review={review} onSave={save} />
    </>
  );
}

const HISTORY_DAYS = 90;
const HISTORY_WEEKS = 12;

/** Historique : notes du soir et bilans de semaine des derniers mois. */
export function JournalHistoryPage() {
  const today = todayKey();
  const { logs, loading } = useDayLogs(addDays(today, -(HISTORY_DAYS - 1)), today);
  const { repository, version } = useRepository();
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);

  useEffect(() => {
    let active = true;
    const weeks = Array.from({ length: HISTORY_WEEKS }, (_, i) => addDays(weekStart(today), -7 * i));
    Promise.all(weeks.map((w) => repository.getWeeklyReview(w))).then((list) => {
      if (active) setReviews(list.filter((r): r is WeeklyReview => !!r && !!(r.stable || r.fragile || r.repair)));
    });
    return () => {
      active = false;
    };
  }, [repository, version, today]);

  const notes = useMemo(
    () => [...logs.values()].filter((l) => l.note.trim()).sort((a, b) => b.date.localeCompare(a.date)),
    [logs],
  );

  return (
    <>
      <PageHeader eyebrow="Journal" title="Historique" subtitle="Tes bilans des trois derniers mois." />

      <Card title="Bilans de semaine">
        {reviews.length === 0 ? (
          <p className="muted">Aucun bilan de semaine pour l’instant.</p>
        ) : (
          <ul className="journal-list">
            {reviews.map((r) => (
              <li key={r.weekStart}>
                <strong>Semaine du {formatLong(r.weekStart)}</strong>
                {r.stable && <p>Stable : {r.stable}</p>}
                {r.fragile && <p>Fragile : {r.fragile}</p>}
                {r.repair && <p>À réparer : {r.repair}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Bilans du soir">
        {!loading && notes.length === 0 ? (
          <p className="muted">Aucune note pour l’instant.</p>
        ) : (
          <ul className="journal-list">
            {notes.map((l) => (
              <li key={l.date}>
                <strong>{formatLong(l.date)}</strong>
                <p>{l.note}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
