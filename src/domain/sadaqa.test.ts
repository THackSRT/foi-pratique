import { describe, expect, it } from 'vitest';
import { AMOUNT_KEY, parseAmount, sadaqaByMonth, sadaqaKey, sadaqaOf } from './sadaqa';

const log = (date: string, values: Record<string, boolean | number>) => ({ date, values, note: '', updatedAt: '' });

describe('aumône', () => {
  it('lit les formes d’aumône et le montant du jour', () => {
    expect(sadaqaOf({ [sadaqaKey('argent')]: true, [sadaqaKey('aide')]: false, [AMOUNT_KEY]: 20 })).toEqual({
      kinds: ['argent'],
      amount: 20,
    });
    expect(sadaqaOf({ [AMOUNT_KEY]: -5 }).amount).toBe(0);
  });

  it('accepte la virgule et refuse un montant invalide', () => {
    expect(parseAmount('12,5')).toBe(12.5);
    expect(parseAmount('1 000')).toBe(1000);
    expect(parseAmount('abc')).toBe(0);
    expect(parseAmount('-3')).toBe(0);
  });

  it('regroupe par mois, du plus récent au plus ancien', () => {
    const months = sadaqaByMonth([
      log('2026-11-03', { [sadaqaKey('argent')]: true, [AMOUNT_KEY]: 10 }),
      log('2026-12-01', { [sadaqaKey('parole')]: true }),
      log('2026-12-05', { [sadaqaKey('argent')]: true, [AMOUNT_KEY]: 5 }),
      log('2026-12-06', { prieres: 5 }),
    ]);
    expect(months.map((m) => [m.month, m.days, m.amount])).toEqual([
      ['2026-12', 2, 5],
      ['2026-11', 1, 10],
    ]);
    expect(months[0].byKind).toEqual({ parole: 1, argent: 1 });
  });
});
