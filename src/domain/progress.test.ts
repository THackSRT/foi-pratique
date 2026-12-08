import { describe, expect, it } from 'vitest';
import { PHASES } from '../content/phases';
import { PRACTICES } from '../content/practices';
import {
  dayScore,
  evaluateIndicators,
  indexByDate,
  practiceRate,
  practicesForDay,
  practicesForPhase,
  streak,
  valueRate,
} from './progress';
import type { DayLog, Practice } from './types';

const prieres = PRACTICES.find((p) => p.id === 'prieres')!;
const vendredi = PRACTICES.find((p) => p.id === 'vendredi')!;

const log = (date: string, values: DayLog['values']): DayLog => ({
  date,
  values,
  note: '',
  updatedAt: `${date}T20:00:00.000Z`,
});

describe('practicesForPhase', () => {
  it('est cumulative : la phase 2 contient les pratiques de la phase 1', () => {
    const p1 = practicesForPhase(PRACTICES, 1);
    const p2 = practicesForPhase(PRACTICES, 2);
    expect(p1.every((p) => p2.includes(p))).toBe(true);
    expect(p2.length).toBeGreaterThan(p1.length);
  });
});

describe('practicesForDay', () => {
  it('n’affiche la pratique du vendredi que le vendredi', () => {
    // 2026-12-11 est un vendredi, 2026-12-10 un jeudi.
    expect(practicesForDay(PRACTICES, 1, '2026-12-11')).toContain(vendredi);
    expect(practicesForDay(PRACTICES, 1, '2026-12-10')).not.toContain(vendredi);
  });
});

describe('valueRate', () => {
  it('rapporte un compteur à son maximum', () => {
    expect(valueRate(prieres, 5)).toBe(1);
    expect(valueRate(prieres, 3)).toBeCloseTo(0.6);
    expect(valueRate(prieres, undefined)).toBe(0);
  });

  it('traite une case cochée comme 1', () => {
    const check: Practice = { ...vendredi, weekdays: undefined };
    expect(valueRate(check, true)).toBe(1);
    expect(valueRate(check, false)).toBe(0);
  });
});

describe('dayScore', () => {
  it('fait la moyenne des pratiques du jour', () => {
    const practices = practicesForPhase(PRACTICES, 1).filter((p) => p.frequency === 'daily');
    const values = Object.fromEntries(practices.map((p) => [p.id, p.kind === 'count' ? p.max! : true]));
    expect(dayScore(practices, log('2026-12-08', values))).toBe(1);
    expect(dayScore(practices, undefined)).toBe(0);
  });
});

describe('streak', () => {
  const dates = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];

  it('compte les jours consécutifs complets', () => {
    const logs = indexByDate([
      log('2026-12-05', { prieres: 2 }),
      log('2026-12-06', { prieres: 5 }),
      log('2026-12-07', { prieres: 5 }),
      log('2026-12-08', { prieres: 5 }),
    ]);
    expect(streak(prieres, logs, dates)).toBe(3);
  });

  it('ne coupe pas la série pour la journée en cours encore incomplète', () => {
    const logs = indexByDate([log('2026-12-06', { prieres: 5 }), log('2026-12-07', { prieres: 5 })]);
    expect(streak(prieres, logs, dates)).toBe(2);
  });
});

describe('practiceRate et indicateurs', () => {
  it('évalue les indicateurs de passage de la phase 1', () => {
    const dates = ['2026-12-07', '2026-12-08'];
    const logs = indexByDate([
      log('2026-12-07', { prieres: 5, 'adhkar-apres-priere': true }),
      log('2026-12-08', { prieres: 5, 'adhkar-apres-priere': true }),
    ]);
    expect(practiceRate(prieres, logs, dates)).toBe(1);
    const results = evaluateIndicators(PHASES[0], PRACTICES, logs, dates);
    expect(results.every((r) => r.met)).toBe(true);
  });
});
