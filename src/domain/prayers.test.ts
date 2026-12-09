import { describe, expect, it } from 'vitest';
import { ADHKAR } from '../content/adhkar';
import { DEFAULT_PRAYER_SETTINGS, computeTimes, currentPrayer, formatCountdown, nextPrayer } from './prayerTimes';
import { PRAYERS, derivedPractices, prayerCounts, prayerStatus, statusKey, statusValue, stepKey } from './prayers';
import type { DayLog } from './types';

const dakar = { ...DEFAULT_PRAYER_SETTINGS, latitude: 14.69, longitude: -17.44 };
const log = (values: DayLog['values']): DayLog => ({ date: '2026-12-09', values, note: '', updatedAt: '' });

describe('horaires de prière', () => {
  it('sans position, pas d’horaires', () => {
    expect(computeTimes(DEFAULT_PRAYER_SETTINGS, new Date())).toBeNull();
  });

  it('donne des horaires dans l’ordre', () => {
    const t = computeTimes(dakar, new Date(2026, 11, 9))!;
    const seq = [t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].map((d) => d.getTime());
    expect([...seq].sort((a, b) => a - b)).toEqual(seq);
  });

  it('applique les décalages en minutes', () => {
    const base = computeTimes(dakar, new Date(2026, 11, 9))!;
    const moved = computeTimes({ ...dakar, adjustments: { ...dakar.adjustments, isha: 10 } }, new Date(2026, 11, 9))!;
    expect(moved.isha.getTime() - base.isha.getTime()).toBe(10 * 60000);
  });

  it('le ʿAṣr ḥanafite vient après le ʿAṣr majoritaire', () => {
    const d = new Date(2026, 11, 9);
    expect(computeTimes({ ...dakar, asr: 'hanafi' }, d)!.asr > computeTimes(dakar, d)!.asr).toBe(true);
  });

  it('trouve la prochaine prière, le Fajr du lendemain après l’ʿIshāʾ', () => {
    const t = computeTimes(dakar, new Date(2026, 11, 9))!;
    expect(nextPrayer(dakar, new Date(t.dhuhr.getTime() - 60000))!.id).toBe('dhuhr');
    const late = nextPrayer(dakar, new Date(t.isha.getTime() + 60000))!;
    expect(late.id).toBe('fajr');
    expect(late.at.getDate()).toBe(10);
    expect(currentPrayer(t, new Date(t.asr.getTime() + 60000))).toBe('asr');
    expect(currentPrayer(t, new Date(t.sunrise.getTime() + 60000))).toBeNull();
  });

  it('formate le compte à rebours', () => {
    expect(formatCountdown(12 * 60000)).toBe('dans 12 min');
    expect(formatCountdown(65 * 60000)).toBe('dans 1 h 05');
  });
});

describe('suivi des prières', () => {
  it('lit le statut et compte les prières', () => {
    const l = log({ [statusKey('fajr')]: statusValue('a-l-heure'), [statusKey('dhuhr')]: statusValue('en-retard'), [statusKey('asr')]: statusValue('non-faite') });
    expect(prayerStatus(l, 'fajr')).toBe('a-l-heure');
    expect(prayerStatus(l, 'maghrib')).toBeNull();
    expect(prayerCounts(l)).toEqual({ done: 2, onTime: 1 });
  });

  it('déduit les pratiques de la feuille de route', () => {
    const d = derivedPractices({
      [statusKey('fajr')]: statusValue('a-l-heure'),
      [stepKey('fajr', 'sunna-avant')]: true,
      [stepKey('isha', 'witr')]: true,
    });
    expect(d).toMatchObject({ prieres: 1, 'raghiba-fajr': true, witr: true, sunan: false, 'adhkar-apres-priere': false });
  });

  it('chaque lien vers un texte vise une formule ou une catégorie existante', () => {
    for (const p of PRAYERS)
      for (const s of p.steps) {
        if (!s.text) continue;
        expect(ADHKAR.some((d) => d.category === s.text!.category), s.id).toBe(true);
        if (s.text.dhikrId) expect(ADHKAR.find((d) => d.id === s.text!.dhikrId)?.category, s.id).toBe(s.text.category);
      }
  });
});
