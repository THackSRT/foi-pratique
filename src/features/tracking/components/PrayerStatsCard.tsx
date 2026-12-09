import type { DayLog } from '../../../domain/types';
import { prayerStats } from '../../../domain/prayers';
import { Card, ProgressBar } from '../../../shared/ui';

const pct = (x: number) => `${Math.round(x * 100)} %`;

/** La prière et les actes qui l'accompagnent, sur la période d'évaluation. */
export function PrayerStatsCard({ logs, dates }: { logs: Map<string, DayLog>; dates: string[] }) {
  const stats = prayerStats(logs, dates);
  const rows = [{ id: 'a-l-heure', label: 'Prières à l’heure', rate: stats.onTime }, ...stats.steps];

  return (
    <Card title={`La prière et ses actes sur ${dates.length} jours`}>
      <p>
        Score moyen : <strong>{pct(stats.score)}</strong>. Il compte pour 60 % les cinq prières (à l’heure 1, en retard ½,
        rattrapée ¼) et pour 40 % les actes cochés autour d’elles.
      </p>
      <ul className="indicators">
        {rows.map((r) => (
          <li key={r.id} className="indicator">
            <div className="indicator__head">
              <span>{r.label}</span>
              <span className="badge">{pct(r.rate)}</span>
            </div>
            <ProgressBar value={r.rate} label={r.label} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
