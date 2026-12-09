import { describe, expect, it } from 'vitest';
import { ADHKAR } from '../content/adhkar';
import { DEFAULT_PRAYER_SETTINGS, computeTimes, currentPrayer, formatCountdown, nextPrayer } from './prayerTimes';
import { PRACTICES } from '../content/practices';
import { dayScore } from './progress';
import { PRAYERS, derivedPractices, prayerCounts, prayerScore, prayerStats, prayerStatus, statusKey, statusValue, stepKey } from './prayers';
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

describe('les actes de la prière dans la progression', () => {
  it('score : 60 % pour les cinq prières, 40 % pour les actes', () => {
    const all = Object.fromEntries(PRAYERS.map((p) => [statusKey(p.id), statusValue('a-l-heure')]));
    expect(prayerScore(log(all)).score).toBeCloseTo(0.6);
    const steps = Object.fromEntries(PRAYERS.flatMap((p) => p.steps.map((s) => [stepKey(p.id, s.id), true])));
    expect(prayerScore(log({ ...all, ...steps })).score).toBeCloseTo(1);
    expect(prayerScore(log({ [statusKey('fajr')]: statusValue('en-retard') })).obligatory).toBeCloseTo(0.1);
  });

  it('le score du jour intègre les actes de la prière à la place des pratiques liées', () => {
    const practices = PRACTICES.filter((p) => p.phase === 1 && p.frequency === 'daily');
    const values = Object.fromEntries(practices.map((p) => [p.id, p.kind === 'count' ? p.max! : true]));
    // Tout coché dans « Pratiques », rien dans « Prières » : 100 %.
    expect(dayScore(practices, log(values))).toBeCloseTo(1);
    // Une fois les prières suivies, c'est leur détail qui compte.
    const withPrayer = { ...values, [statusKey('fajr')]: statusValue('a-l-heure') };
    expect(dayScore(practices, log(withPrayer))).toBeLessThan(1);
  });

  it('statistiques sur une période', () => {
    const logs = new Map([['2026-12-09', log({ [statusKey('fajr')]: statusValue('a-l-heure'), [stepKey('fajr', 'jamaa')]: true })]]);
    const stats = prayerStats(logs, ['2026-12-09', '2026-12-10']);
    expect(stats.onTime).toBeCloseTo(1 / 10);
    expect(stats.steps.find((s) => s.id === 'jamaa')!.rate).toBeCloseTo(1 / 10);
  });
});
