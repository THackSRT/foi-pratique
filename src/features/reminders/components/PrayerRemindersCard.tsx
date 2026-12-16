import { Link } from 'react-router-dom';
import { PRAYERS, type PrayerId } from '../../../domain/prayers';
import { computeTimes, hasLocation } from '../../../domain/prayerTimes';
import { PRAYER_OFFSETS } from '../../../domain/reminders';
import { Card } from '../../../shared/ui';
import { formatTime } from '../../prayers/formatTime';
import { useNow } from '../../prayers/hooks/useNow';
import { usePrayerSettings } from '../../prayers/hooks/usePrayerSettings';
import { useReminders } from '../hooks/useReminders';

/** Rappels à l'heure de chaque prière (ou quelques minutes avant), selon le lieu enregistré. */
export function PrayerRemindersCard({ onEnable }: { onEnable(): void }) {
  const { prayer, setPrayer } = useReminders();
  const { settings } = usePrayerSettings();
  const now = useNow(60_000);
  const located = hasLocation(settings);
  const times = located ? computeTimes(settings, now) : null;

  const toggle = (id: PrayerId, on: boolean) => {
    setPrayer({ ...prayer, prayers: { ...prayer.prayers, [id]: on } });
    if (on) onEnable();
  };

  return (
    <Card title="Prières">
      {!located ? (
        <p className="notice">
          Pour recevoir un rappel à l’heure des prières, indique d’abord ton lieu dans{' '}
          <Link to="/prieres/horaires">Prières · Horaires</Link>.
        </p>
      ) : (
        <>
          <p className="muted">
            Heures calculées pour {settings.place || 'ton lieu'} ; elles changent chaque jour avec le soleil.
          </p>
          <ul className="prayer-reminders">
            {PRAYERS.map((p) => (
              <li key={p.id}>
                <label className="reminder__toggle">
                  <input
                    type="checkbox"
                    role="switch"
                    checked={prayer.prayers[p.id]}
                    onChange={(e) => toggle(p.id, e.target.checked)}
                  />
                  <span className="reminder__switch" aria-hidden="true" />
                  <span className="reminder__text">
                    <span className="reminder__title">{p.name}</span>
                    {times && <span className="reminder__body">aujourd’hui à {formatTime(times[p.id])}</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <label className="field prayer-reminders__offset">
            <span className="field__label">Moment du rappel</span>
            <select
              className="field__input"
              value={prayer.offset}
              onChange={(e) => setPrayer({ ...prayer, offset: Number(e.target.value) })}
            >
              {PRAYER_OFFSETS.map((o) => (
                <option key={o} value={o}>
                  {o === 0 ? 'À l’heure de la prière' : `${o} minutes avant`}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
    </Card>
  );
}
