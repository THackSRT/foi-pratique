import { describe, expect, it } from 'vitest';
import { correctedDebt, debtSummary, FAST_KEY, fastOf, fastPatch, EMPTY_PLAN, loadFastingDoc, MONDAY_THURSDAY } from './fasting';
import type { DayLog } from './types';

const log = (date: string, values: DayLog['values']): DayLog => ({ date, values, note: '', updatedAt: 'x' });

describe('jeûne du jour', () => {
  it('lit le type noté et la pratique cochée depuis le parcours', () => {
    expect(fastOf({ [FAST_KEY]: 3 })).toBe('rattrapage');
    expect(fastOf({ [MONDAY_THURSDAY]: true })).toBe('surerogatoire');
    expect(fastOf({ [FAST_KEY]: 0 })).toBeNull();
  });

  it('un jour jeûné le lundi ou le jeudi coche la pratique du parcours', () => {
    expect(fastPatch('surerogatoire', 1)).toEqual({ [FAST_KEY]: 1, [MONDAY_THURSDAY]: true });
    expect(fastPatch('manque', 4)).toEqual({ [FAST_KEY]: 4, [MONDAY_THURSDAY]: false });
    expect(fastPatch(null, 4)).toEqual({ [FAST_KEY]: 0, [MONDAY_THURSDAY]: false });
  });
});

describe('jours à rattraper', () => {
  const logs = [
    log('2026-03-01', { [FAST_KEY]: 4 }),
    log('2026-03-02', { [FAST_KEY]: 4 }),
    log('2026-05-10', { [FAST_KEY]: 3 }),
    log('2025-01-01', { [FAST_KEY]: 4 }), // avant le point de départ
  ];

  it('ajoute les jours manqués et retire les rattrapages', () => {
    expect(debtSummary({ owed: 5, since: '2026-01-01' }, logs, '2026-01-01')).toEqual({ missed: 2, madeUp: 1, remaining: 6 });
  });

  it('corrige le total sans perdre le journal', () => {
    const summary = { missed: 2, madeUp: 1 };
    const fixed = correctedDebt(10, '2026-01-01', summary, '2026-12-17');
    expect(fixed).toEqual({ owed: 9, since: '2026-01-01' });
    expect(debtSummary(fixed, logs, fixed.since!).remaining).toBe(10);
  });

  it('repart de demain quand le journal dépasse le total voulu', () => {
    expect(correctedDebt(0, '2026-01-01', { missed: 2, madeUp: 1 }, '2026-12-17')).toEqual({ owed: 0, since: '2026-12-17' });
  });

  it('valide le document synchronisé', () => {
    expect(loadFastingDoc({ owed: -3, since: 'hier' })).toEqual({ owed: 0, since: null, plan: EMPTY_PLAN });
    expect(loadFastingDoc({ owed: 4.4, since: '2026-01-01', plan: { lundi: true, jeudi: 'oui' } })).toEqual({
      owed: 4,
      since: '2026-01-01',
      plan: { ...EMPTY_PLAN, lundi: true },
    });
    expect(loadFastingDoc(undefined)).toEqual({ owed: 0, since: null, plan: EMPTY_PLAN });
  });
});
