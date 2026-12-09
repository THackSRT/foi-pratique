import { formatCountdown, nextPrayer, type PrayerTimeSettings } from '../../../domain/prayerTimes';
import { PRAYERS } from '../../../domain/prayers';
import { formatTime } from '../formatTime';

/** Bandeau « Prochaine prière : Ẓuhr à 13:03, dans 1 h 05 ». */
export function NextPrayerBanner({ settings, now }: { settings: PrayerTimeSettings; now: Date }) {
  const next = nextPrayer(settings, now);
  if (!next) return null;
  const info = PRAYERS.find((p) => p.id === next.id)!;

  return (
    <section className="next-prayer" aria-live="polite">
      <div>
        <p className="next-prayer__label">Prochaine prière{settings.place ? ` · ${settings.place}` : ''}</p>
        <p className="next-prayer__name">
          {info.name}{' '}
          <span lang="ar" dir="rtl" className="next-prayer__ar">
            {info.arabic}
          </span>
        </p>
      </div>
      <div className="next-prayer__time">
        <strong>{formatTime(next.at)}</strong>
        <span>{formatCountdown(next.at.getTime() - now.getTime())}</span>
      </div>
    </section>
  );
}
