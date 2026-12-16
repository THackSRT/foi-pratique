import { PRAYERS, type PrayerId } from '../../domain/prayers';

/** Nom de chaque prière, pour les rappels (« Fajr », « Ẓuhr »…). */
export const PRAYER_NAMES = Object.fromEntries(PRAYERS.map((p) => [p.id, p.name])) as Record<PrayerId, string>;
