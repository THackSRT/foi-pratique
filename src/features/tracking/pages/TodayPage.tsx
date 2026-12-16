import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPhase } from '../../../content/phases';
import { PRACTICES } from '../../../content/practices';
import { prayerScore } from '../../../domain/prayers';
import { dayScore, practicesForDay } from '../../../domain/progress';
import { formatLong, todayKey } from '../../../shared/lib/date';
import { Card, PageHeader, ProgressRing } from '../../../shared/ui';
import { useSettings } from '../../settings/useSettings';
import { DayNavigator } from '../components/DayNavigator';
import { TrackGroups } from '../../tracks/components/TrackGroups';
import { useDayLog } from '../hooks/useDayLog';
import '../tracking.css';

export function TodayPage() {
  const [date, setDate] = useState(todayKey());
  const { settings } = useSettings();
  const { log, setValue } = useDayLog(date);
  const phase = getPhase(settings.phase);

  const practices = useMemo(() => practicesForDay(PRACTICES, settings.phase, date), [settings.phase, date]);
  const score = dayScore(practices, log);
  const prayer = prayerScore(log);

  return (
    <>
      <PageHeader
        eyebrow={`Phase ${phase.id} · ${phase.title}`}
        title={formatLong(date)}
        subtitle="Une seule nouvelle habitude à la fois : la constance avant la quantité."
      />

      <DayNavigator date={date} onChange={setDate} />

      <Card className="today-summary">
        <ProgressRing value={score} label={`Journée accomplie à ${Math.round(score * 100)} %`} />
        <div>
          <strong>Ma journée</strong>
          <p className="today-summary__prayer">
            {prayer.tracked ? (
              <>
                Prière et ses actes : {Math.round(prayer.score * 100)} % ({prayer.acts.done} actes), compris dans la journée.
              </>
            ) : (
              <>Coche tes prières et leurs actes dans <Link to="/prieres">Prières</Link> : ils compteront dans la journée.</>
            )}
          </p>
          <p className="today-summary__hint">
            « Les œuvres les plus aimées d’Allah sont les plus constantes, même si elles sont peu nombreuses. »
            <br />
            <span className="muted">Muslim 783</span>
          </p>
        </div>
      </Card>

      <TrackGroups practices={practices} log={log} onChange={setValue} />

      <p className="muted">
        Le bilan du soir et celui de la semaine sont dans l’application <Link to="/journal">Journal</Link>.
      </p>
    </>
  );
}
