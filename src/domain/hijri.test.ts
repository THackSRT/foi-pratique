import { describe, expect, it } from 'vitest';
import { dateRange, weekday } from '../shared/lib/date';
import { eventsIn, fastingDay, fastingPeriods, formatHijri, gregorianOf, hijriMonthDates, hijriOf, ISLAMIC_EVENTS } from './hijri';

describe('calendrier hégirien', () => {
  it('convertit une date civile (Umm al-Qurā)', () => {
    expect(hijriOf('2026-12-16')).toEqual({ day: 7, month: 7, year: 1448 });
    expect(formatHijri(hijriOf('2026-12-16')!)).toBe('7 Rajab 1448');
  });

  it('applique le décalage choisi, borné à ±2 jours', () => {
    expect(hijriOf('2026-12-16', 1)?.day).toBe(8);
    expect(hijriOf('2026-12-16', -1)?.day).toBe(6);
    expect(hijriOf('2026-12-16', 9)?.day).toBe(9);
  });
});

describe('statut des jours de jeûne', () => {
  const h = (day: number, month: number) => ({ day, month, year: 1448 });

  it('Ramaḍān est obligatoire', () => {
    expect(fastingDay(h(5, 9), 2).status).toBe('ramadan');
  });

  it('les deux fêtes et les jours de tashrīq sont interdits', () => {
    expect(fastingDay(h(1, 10), 1).status).toBe('interdit');
    expect(fastingDay(h(10, 12), 4).status).toBe('interdit');
    for (const d of [11, 12, 13]) expect(fastingDay(h(d, 12), 3).status).toBe('interdit');
  });

  it('reconnaît les jours recommandés', () => {
    expect(fastingDay(h(9, 12), 3).reasons.map((r) => r.label).join()).toMatch(/ʿArafa/);
    expect(fastingDay(h(10, 1), 3).reasons.map((r) => r.label).join()).toMatch(/ʿĀshūrāʾ/);
    expect(fastingDay(h(14, 7), 3).reasons.map((r) => r.label).join()).toMatch(/Jours blancs/);
    expect(fastingDay(h(3, 7), 1).status).toBe('recommande');
    expect(fastingDay(h(3, 7), 2).status).toBe('ordinaire');
  });

  it('met en garde contre le vendredi seul, pas un vendredi recommandé', () => {
    expect(fastingDay(h(3, 7), 5).warning?.reference).toMatch(/1144/);
    expect(fastingDay(h(14, 7), 5).warning).toBeUndefined();
  });

  it('met en garde la veille de Ramaḍān', () => {
    expect(fastingDay(h(29, 8), 2).warning?.reference).toMatch(/1914/);
  });

  it('sans calendrier, seuls lundi et jeudi sont reconnus', () => {
    expect(fastingDay(null, 4).status).toBe('recommande');
    expect(fastingDay(null, 2).status).toBe('ordinaire');
  });
});

describe('périodes à venir', () => {
  it('regroupe les jours consécutifs et ignore lundi et jeudi', () => {
    // Rajab 1448 : 13 à 15 Rajab = jours blancs.
    const periods = fastingPeriods(dateRange('2026-12-16', '2026-12-31'), 0, weekday);
    const white = periods.find((p) => p.reason.label.startsWith('Jours blancs'));
    expect(white).toBeDefined();
    expect(hijriOf(white!.from)?.day).toBe(13);
    expect(hijriOf(white!.to)?.day).toBe(15);
    expect(periods.some((p) => p.reason.weekly)).toBe(false);
  });
});

describe('mois et conversions', () => {
  it('liste les jours du mois hégirien en cours', () => {
    const dates = hijriMonthDates('2026-12-16');
    expect([29, 30]).toContain(dates.length);
    expect(hijriOf(dates[0])).toMatchObject({ day: 1, month: 7, year: 1448 });
    expect(hijriOf(dates[dates.length - 1])?.month).toBe(7);
    expect(dates).toContain('2026-12-16');
  });

  it('convertit une date hégirienne dans les deux sens', () => {
    expect(gregorianOf({ day: 7, month: 7, year: 1448 }, 0, '2026-12-16')).toBe('2026-12-16');
    const ramadan = gregorianOf({ day: 1, month: 9, year: 1448 }, 0, '2026-12-16');
    expect(ramadan).not.toBeNull();
    expect(hijriOf(ramadan!)).toEqual({ day: 1, month: 9, year: 1448 });
    // Loin de la date de référence.
    const past = gregorianOf({ day: 10, month: 1, year: 1400 }, 0, '2026-12-16');
    expect(hijriOf(past!)).toEqual({ day: 10, month: 1, year: 1400 });
  });

  it('tient compte du décalage', () => {
    const d = gregorianOf({ day: 1, month: 9, year: 1448 }, 1, '2026-12-16');
    expect(hijriOf(d!, 1)).toEqual({ day: 1, month: 9, year: 1448 });
  });

  it('trouve chaque événement une fois sur une année', () => {
    const from = '2026-12-16';
    const dates = Array.from({ length: 355 }, (_, i) => {
      const d = new Date(2026, 11, 16 + i);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    expect(dates[0]).toBe(from);
    const found = eventsIn(dates).map((e) => e.event.id);
    for (const e of ISLAMIC_EVENTS) expect(found.filter((id) => id === e.id), e.id).toHaveLength(1);
  });
});
