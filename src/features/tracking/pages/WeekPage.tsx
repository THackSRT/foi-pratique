import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRACTICES } from '../../../content/practices';
import { practicesForPhase } from '../../../domain/progress';
import { addDays, formatLong, todayKey, weekDays, weekStart } from '../../../shared/lib/date';
import { Card, PageHeader } from '../../../shared/ui';
import { useSettings } from '../../settings/useSettings';
import { WeekGrid } from '../components/WeekGrid';
import { useDayLogs } from '../hooks/useDayLogs';
import '../tracking.css';

export function WeekPage() {
  const currentWeek = weekStart(todayKey());
  const [start, setStart] = useState(currentWeek);
  const days = useMemo(() => weekDays(start), [start]);
  const { settings } = useSettings();
  const { logs } = useDayLogs(days[0], days[6]);
  const practices = useMemo(() => practicesForPhase(PRACTICES, settings.phase), [settings.phase]);

  return (
    <>
      <PageHeader eyebrow="Parcours" title="Ma semaine" subtitle={`Du ${formatLong(days[0])} au ${formatLong(days[6])}`} />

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

      <Card title="Grille de suivi">
        <WeekGrid days={days} practices={practices} logs={logs} />
        <p className="legend">
          <span className="week-grid__cell is-done">✓</span> fait · <span className="week-grid__cell is-partial">½</span> en partie ·{' '}
          <span className="week-grid__cell is-missed">·</span> non fait
        </p>
      </Card>

      <p className="muted">
        Le bilan de la semaine est dans l’application <Link to="/journal/semaine">Journal</Link>.
      </p>
    </>
  );
}
