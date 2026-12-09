import { DEFAULT_PRAYER_SETTINGS, METHODS, type PrayerTimeSettings } from '../../domain/prayerTimes';
import { createLocalStore } from '../../shared/lib/localStore';

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Position et méthode de calcul : propres à l'appareil, comme la localisation. */
export const prayerSettingsStore = createLocalStore<PrayerTimeSettings>('foi-pratique:prayer-times', (raw) => {
  const r = (raw ?? {}) as Partial<PrayerTimeSettings>;
  const d = DEFAULT_PRAYER_SETTINGS;
  const adj = (r.adjustments ?? {}) as Partial<PrayerTimeSettings['adjustments']>;
  return {
    latitude: num(r.latitude),
    longitude: num(r.longitude),
    place: typeof r.place === 'string' ? r.place : '',
    method: METHODS.some((m) => m.id === r.method) ? r.method! : d.method,
    asr: r.asr === 'hanafi' ? 'hanafi' : 'standard',
    adjustments: {
      fajr: num(adj.fajr) ?? 0,
      dhuhr: num(adj.dhuhr) ?? 0,
      asr: num(adj.asr) ?? 0,
      maghrib: num(adj.maghrib) ?? 0,
      isha: num(adj.isha) ?? 0,
    },
  };
});
