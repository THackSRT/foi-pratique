import { describe, expect, it } from 'vitest';
import { createCustomDua, duaCount, duaKey, isDuaDone, loadCustomDuas, MAX_TARGET } from './customDua';

describe('invocations personnelles', () => {
  it('refuse un titre vide et nettoie les champs', () => {
    expect(createCustomDua({ title: '   ' })).toBeNull();
    const d = createCustomDua({ title: ' Ma doua ', arabic: ' رَبِّ ', target: 33.4 }, new Date(0), 'a')!;
    expect(d).toMatchObject({ id: 'a', title: 'Ma doua', arabic: 'رَبِّ', note: '', target: 33 });
  });

  it('borne la cible entre 1 et le maximum', () => {
    expect(createCustomDua({ title: 'x', target: 0 })!.target).toBe(1);
    expect(createCustomDua({ title: 'x', target: 99999 })!.target).toBe(MAX_TARGET);
    expect(createCustomDua({ title: 'x', target: Number.NaN })!.target).toBe(1);
  });

  it('relit une liste abîmée sans planter ni doublon', () => {
    expect(loadCustomDuas(undefined)).toEqual([]);
    const list = loadCustomDuas([{ id: 'a', title: 'Un' }, { id: 'a', title: 'Doublon' }, { id: 'b' }, null, { id: 'c', title: 'Trois', target: 3 }]);
    expect(list.map((d) => d.id)).toEqual(['a', 'c']);
    expect(list[1].target).toBe(3);
  });

  it('compte et termine selon la cible', () => {
    const d = createCustomDua({ title: 'x', target: 3 }, new Date(0), 'a')!;
    expect(duaCount(undefined, d)).toBe(0);
    expect(duaCount(2, d)).toBe(2);
    expect(duaCount(9, d)).toBe(3);
    expect(duaCount(true, d)).toBe(3);
    expect(isDuaDone(3, d)).toBe(true);
    expect(isDuaDone(2, d)).toBe(false);
    expect(duaKey('a')).toBe('dua:a');
  });
});
