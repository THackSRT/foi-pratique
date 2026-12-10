import { describe, expect, it } from 'vitest';
import { activeNameAt, STARTS } from './activeName';

describe('nom prononcé dans la piste continue', () => {
  it('a un instant de début croissant pour chacun des 99 noms', () => {
    expect(STARTS).toHaveLength(99);
    for (let i = 1; i < STARTS.length; i++) expect(STARTS[i]).toBeGreaterThan(STARTS[i - 1]);
  });

  it('ne désigne aucun nom pendant l’introduction, puis suit la lecture', () => {
    expect(activeNameAt(0)).toBeNull();
    expect(activeNameAt(STARTS[0])).toBe(1);
    expect(activeNameAt(STARTS[1] - 0.01)).toBe(1);
    expect(activeNameAt(STARTS[1])).toBe(2);
    expect(activeNameAt(STARTS[98] + 500)).toBe(99);
  });
});
