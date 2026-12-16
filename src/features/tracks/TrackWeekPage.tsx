import { useMemo, useState, type ReactNode } from 'react';
import { PRACTICES } from '../../content/practices';
import { getTrack } from '../../content/tracks';
import { practicesOfTrack } from '../../domain/progress';
import type { TrackId } from '../../domain/types';
import { addDays, formatLong, todayKey, weekDays, weekStart } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { useSettings } from '../settings/useSettings';
import { WeekGrid } from '../tracking/components/WeekGrid';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import '../tracking/tracking.css';

interface Props {
  track: TrackId;
  /** Contenu ajouté sous la grille (statistiques propres à l'application). */
  children?: (days: string[]) => ReactNode;
}

/** Semaine d'une application de suivi : une ligne par pratique de la phase, une colonne par jour. */
export function TrackWeekPage({ track, children }: Props) {
  const currentWeek = weekStart(todayKey());
  const [start, setStart] = useState(currentWeek);
  const days = useMemo(() => weekDays(start), [start]);
  const { settings } = useSettings();
  const { logs } = useDayLogs(days[0], days[6]);
  const practices = useMemo(
    () => practicesOfTrack(PRACTICES, track).filter((p) => p.phase <= settings.phase),
    [track, settings.phase],
  );

  return (
    <>
      <PageHeader
        eyebrow={getTrack(track).label}
        title="Ma semaine"
        subtitle={`Du ${formatLong(days[0])} au ${formatLong(days[6])}`}
      />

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

      {practices.length > 0 ? (
        <Card title="Grille de suivi">
          <WeekGrid days={days} practices={practices} logs={logs} showPrayer={false} />
          <p className="legend">
            <span className="week-grid__cell is-done">✓</span> fait · <span className="week-grid__cell is-partial">½</span> en
            partie · <span className="week-grid__cell is-missed">·</span> non fait
          </p>
        </Card>
      ) : (
        <Card>
          <p className="muted">Aucune pratique de cette application dans ta phase pour l’instant.</p>
        </Card>
      )}

      {children?.(days)}
    </>
  );
}
