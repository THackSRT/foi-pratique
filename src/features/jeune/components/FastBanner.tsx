import { computeTimes, formatCountdown, type PrayerTimeSettings } from '../../../domain/prayerTimes';
import { formatTime } from '../../prayers/formatTime';

/**
 * Bandeau du moment, sur le modèle de « Prochaine prière » : fin du suḥūr avant
 * l'aube, ifṭār dans la journée, suḥūr du lendemain après le coucher du soleil.
 */
export function FastBanner({ settings, now }: { settings: PrayerTimeSettings; now: Date }) {
  const today = computeTimes(settings, now);
  if (!today) return null;

  let label = 'Ifṭār';
  let arabic = 'إفطار';
  let at = today.maghrib;
  if (now < today.fajr) {
    label = 'Fin du suḥūr';
    arabic = 'سحور';
    at = today.fajr;
  } else if (now >= today.maghrib) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const next = computeTimes(settings, tomorrow);
    if (!next) return null;
    label = 'Fin du suḥūr demain';
    arabic = 'سحور';
    at = next.fajr;
  }

  return (
    <section className="next-prayer" aria-live="polite">
      <div>
        <p className="next-prayer__label">Jeûne{settings.place ? ` · ${settings.place}` : ''}</p>
        <p className="next-prayer__name">
          {label}{' '}
          <span lang="ar" dir="rtl" className="next-prayer__ar">
            {arabic}
          </span>
        </p>
      </div>
      <div className="next-prayer__time">
        <strong>{formatTime(at)}</strong>
        <span>{formatCountdown(at.getTime() - now.getTime())}</span>
      </div>
    </section>
  );
}
