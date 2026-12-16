import { Link } from 'react-router-dom';
import { PRACTICES } from '../../content/practices';
import { TRACKS } from '../../content/tracks';
import { prayerCounts } from '../../domain/prayers';
import { trackProgress } from '../../domain/progress';
import type { DayLog, PhaseId } from '../../domain/types';
import { Card } from '../../shared/ui';

/** Résumé de la journée dans chaque application de suivi, avec un lien vers elle. */
export function DaySummary({ log, phase, date }: { log: DayLog; phase: PhaseId; date: string }) {
  const rows = TRACKS.filter((t) => t.id !== 'journal').map((t) => {
    if (t.id === 'prieres') {
      const { done, onTime } = prayerCounts(log);
      return { track: t, text: `${done}/5 prières · ${onTime} à l’heure`, full: onTime === 5 };
    }
    const { done, total } = trackProgress(PRACTICES, t.id, phase, date, log);
    return { track: t, text: total === 0 ? 'rien de prévu' : `${done}/${total}`, full: total > 0 && done === total, total };
  });

  return (
    <Card title="Ma journée en bref">
      <ul className="journal-summary">
        {rows
          .filter((r) => r.track.id === 'prieres' || (r.total ?? 0) > 0)
          .map((r) => (
            <li key={r.track.id} className={r.full ? 'is-full' : ''}>
              <Link to={r.track.path}>{r.track.label}</Link>
              <span>{r.text}</span>
            </li>
          ))}
      </ul>
    </Card>
  );
}
