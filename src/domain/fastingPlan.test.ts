import { describe, expect, it } from 'vitest';
import { EMPTY_PLAN, FAST_KEY } from './fasting';
import { describeReasons, lastShawwal, plannedDays, plannedReasons, planStats, shawwalDone, upcomingPlanned } from './fastingPlan';
import { fastingReminders } from './fastingReminders';
import { gregorianOf, hijriOf } from './hijri';
import type { DayLog } from './types';

// 7 Rajab 1448 = mercredi 16 décembre 2026 ; jours blancs : 22, 23 et 24 décembre (24 = jeudi).
const plan = { ...EMPTY_PLAN, jeudi: true, 'jours-blancs': true };
const log = (date: string, code: number): DayLog => ({ date, values: { [FAST_KEY]: code }, note: '', updatedAt: 'x' });

describe('jours prévus', () => {
  it('cumule les raisons choisies d’un même jour', () => {
    expect(plannedReasons('2026-12-24', plan, 0)).toEqual(['jeudi', 'jours-blancs']);
    expect(describeReasons(['jeudi', 'jours-blancs'])).toBe('jeudi et jour blanc');
    expect(plannedReasons('2026-12-21', plan, 0)).toEqual([]); // lundi non choisi
    expect(plannedReasons('2026-12-24', EMPTY_PLAN, 0)).toEqual([]);
  });

  it('ne prévoit rien un jour où le jeûne est interdit', () => {
    const tashriq = gregorianOf({ day: 13, month: 12, year: 1448 }, 0, '2026-12-16')!;
    expect(plannedReasons(tashriq, { ...plan, lundi: true, jeudi: true }, 0)).toEqual([]);
  });

  it('suit le décalage du calendrier', () => {
    // Avec +1 jour, le 13 Rajab tombe le 21 décembre.
    expect(plannedReasons('2026-12-21', { ...EMPTY_PLAN, 'jours-blancs': true }, 1)).toEqual(['jours-blancs']);
  });

  it('liste les prochains jours prévus', () => {
    expect(upcomingPlanned('2026-12-16', plan, 0, 4).map((d) => d.date)).toEqual([
      '2026-12-17',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
    ]);
  });
});

describe('suivi', () => {
  const dates = ['2026-12-17', '2026-12-22', '2026-12-23', '2026-12-24'];
  const logs = new Map([log('2026-12-22', 1), log('2026-12-23', 3), log('2026-12-24', 4)].map((l) => [l.date, l]));

  it('compte les jeûnes faits, rattrapage compris, et la série', () => {
    const days = plannedDays(dates, logs, plan, 0);
    expect(days.map((d) => d.done)).toEqual([false, true, true, false]);
    // Le 24 au soir : la journée en cours non notée ne compte pas encore.
    expect(planStats(days.slice(0, 3), '2026-12-24')).toEqual({ done: 2, planned: 3, streak: 2 });
    expect(planStats(days, '2026-12-25')).toEqual({ done: 2, planned: 4, streak: 0 });
  });

  it('compte les six jours de Shawwāl sans le jour de l’ʿĪd', () => {
    const shawwal = lastShawwal('2026-12-16', 0)!;
    expect(shawwal.year).toBe(1447);
    expect(hijriOf(shawwal.dates[0])).toMatchObject({ day: 2, month: 10, year: 1447 });
    const logs = new Map([log(shawwal.dates[0], 1), log(shawwal.dates[1], 3), log(shawwal.dates[2], 1)].map((l) => [l.date, l]));
    expect(shawwalDone(shawwal.dates, logs)).toBe(2);
  });
});

describe('rappel la veille', () => {
  it('prévient la veille d’un jeûne prévu, en un seul rappel', () => {
    const r = fastingReminders(new Date(2026, 11, 23, 20, 0), { enabled: true, time: '21:30' }, plan, 0);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ id: 'jeune-veille', time: '21:30', path: '/jeune' });
    expect(r[0].body).toContain('jeudi et jour blanc');
    expect(r[0].body).toContain('15 Rajab 1448');
  });

  it('se tait sans jeûne prévu demain ou s’il est désactivé', () => {
    expect(fastingReminders(new Date(2026, 11, 18, 20), { enabled: true, time: '21:30' }, plan, 0)).toEqual([]);
    expect(fastingReminders(new Date(2026, 11, 23, 20), { enabled: false, time: '21:30' }, plan, 0)).toEqual([]);
  });
});
