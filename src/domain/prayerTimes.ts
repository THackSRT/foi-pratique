import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan';
import type { PrayerId } from './prayers';

export type MethodId =
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'UmmAlQura'
  | 'Dubai'
  | 'Kuwait'
  | 'Qatar'
  | 'Singapore'
  | 'Turkey'
  | 'NorthAmerica'
  | 'MoonsightingCommittee'
  | 'France12';

export const METHODS: { id: MethodId; label: string }[] = [
  { id: 'MuslimWorldLeague', label: 'Ligue islamique mondiale (Fajr 18°, ʿIshāʾ 17°)' },
  { id: 'Egyptian', label: 'Autorité égyptienne (19,5° / 17,5°)' },
  { id: 'UmmAlQura', label: 'Umm al-Qurā, La Mecque' },
  { id: 'Karachi', label: 'Université des sciences islamiques, Karachi (18° / 18°)' },
  { id: 'NorthAmerica', label: 'ISNA, Amérique du Nord (15° / 15°)' },
  { id: 'MoonsightingCommittee', label: 'Moonsighting Committee' },
  { id: 'Dubai', label: 'Dubaï' },
  { id: 'Kuwait', label: 'Koweït' },
  { id: 'Qatar', label: 'Qatar' },
  { id: 'Singapore', label: 'Singapour' },
  { id: 'Turkey', label: 'Diyanet, Turquie' },
  { id: 'France12', label: 'France, angle de 12° (Fajr et ʿIshāʾ)' },
];

/** Heure du ʿAṣr : ombre égale à l'objet (majorité, dont les malékites) ou au double (ḥanafites). */
export type AsrRule = 'standard' | 'hanafi';

export interface PrayerTimeSettings {
  latitude: number | null;
  longitude: number | null;
  /** Nom du lieu, saisi librement. */
  place: string;
  method: MethodId;
  asr: AsrRule;
  /** Décalage en minutes par prière, pour s'aligner sur la mosquée locale. */
  adjustments: Record<PrayerId, number>;
}

export const DEFAULT_PRAYER_SETTINGS: PrayerTimeSettings = {
  latitude: null,
  longitude: null,
  place: '',
  method: 'MuslimWorldLeague',
  asr: 'standard',
  adjustments: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};

export interface DayTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export function hasLocation(s: PrayerTimeSettings): s is PrayerTimeSettings & { latitude: number; longitude: number } {
  return (
    s.latitude !== null &&
    s.longitude !== null &&
    Math.abs(s.latitude) <= 90 &&
    Math.abs(s.longitude) <= 180
  );
}

function parameters(s: PrayerTimeSettings, coordinates: Coordinates): CalculationParameters {
  const params =
    s.method === 'France12' ? new CalculationParameters('Other', 12, 12) : CalculationMethod[s.method]();
  params.madhab = s.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
  params.adjustments = { ...params.adjustments, ...s.adjustments };
  return params;
}

/** Horaires du jour donné (date locale), ou null sans position. */
export function computeTimes(s: PrayerTimeSettings, date: Date): DayTimes | null {
  if (!hasLocation(s)) return null;
  const coordinates = new Coordinates(s.latitude, s.longitude);
  const t = new PrayerTimes(coordinates, date, parameters(s, coordinates));
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
}

const ORDER: PrayerId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Prochaine prière après `now` (celle du Fajr du lendemain après l'ʿIshāʾ). */
export function nextPrayer(s: PrayerTimeSettings, now: Date): { id: PrayerId; at: Date } | null {
  const today = computeTimes(s, now);
  if (!today) return null;
  for (const id of ORDER) if (today[id] > now) return { id, at: today[id] };
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next = computeTimes(s, tomorrow);
  return next ? { id: 'fajr', at: next.fajr } : null;
}

/** Prière dont le temps est en cours (entre son heure et la suivante), sinon null (avant le Fajr). */
export function currentPrayer(times: DayTimes, now: Date): PrayerId | null {
  let current: PrayerId | null = null;
  for (const id of ORDER) if (times[id] <= now) current = id;
  if (current === 'fajr' && now >= times.sunrise) return null; // entre le lever du soleil et le Ẓuhr
  return current;
}

/** « dans 1 h 05 », « dans 12 min ». */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `dans ${m} min`;
  return `dans ${h} h ${String(m).padStart(2, '0')}`;
}
