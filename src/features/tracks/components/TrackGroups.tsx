import { Link } from 'react-router-dom';
import { TRACKS } from '../../../content/tracks';
import { valueRate } from '../../../domain/progress';
import type { DayLog, Practice, PracticeValue } from '../../../domain/types';
import { Card } from '../../../shared/ui';
import { PracticeItem } from '../../tracking/components/PracticeItem';

interface Props {
  practices: Practice[];
  log: DayLog;
  onChange(practiceId: string, value: PracticeValue): void;
}

/** Vue d'ensemble du parcours : les pratiques du jour regroupées par application, chacune avec son lien. */
export function TrackGroups({ practices, log, onChange }: Props) {
  return (
    <>
      {TRACKS.map((t) => {
        const items = practices.filter((p) => p.track === t.id);
        if (items.length === 0) return null;
        const done = items.filter((p) => valueRate(p, log.values[p.id]) >= 1).length;
        return (
          <Card key={t.id}>
            <div className="track-group__head">
              <h2 className="card__title">
                {t.label} <span className="muted">· {done}/{items.length}</span>
              </h2>
              {t.path !== '/parcours' && <Link to={t.path}>Ouvrir →</Link>}
            </div>
            <ul className="practice-list">
              {items.map((p) => (
                <PracticeItem key={p.id} practice={p} value={log.values[p.id]} onChange={(v) => onChange(p.id, v)} />
              ))}
            </ul>
          </Card>
        );
      })}
    </>
  );
}
