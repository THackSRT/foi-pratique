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
import { PracticeGroups } from '../components/PracticeGroup';
import { useDayLog } from '../hooks/useDayLog';
import '../tracking.css';

export function TodayPage() {
  const [date, setDate] = useState(todayKey());
  const { settings } = useSettings();
  const { log, setValue, setNote } = useDayLog(date);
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
              <>Coche tes prières et leurs actes dans <Link to="/suivi">Prières</Link> : ils compteront dans la journée.</>
            )}
          </p>
          <p className="today-summary__hint">
            « Les œuvres les plus aimées d’Allah sont les plus constantes, même si elles sont peu nombreuses. »
            <br />
            <span className="muted">Muslim 783</span>
          </p>
        </div>
      </Card>

      <PracticeGroups practices={practices} log={log} onChange={setValue} />

      <Card title="Bilan du soir">
        <label className="field">
          <span className="field__label">Quelle faute réparer demain, et comment ?</span>
          <textarea
            className="field__input"
            value={log.note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Par exemple : prier le Ẓuhr dès l’appel ; une aumône pour la prière retardée."
          />
        </label>
      </Card>
    </>
  );
}
