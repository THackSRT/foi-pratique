import { describe, expect, it } from 'vitest';
import { NAMES } from './names';

describe('les 99 noms', () => {
  it('sont 99, numérotés de 1 à 99, sans doublon', () => {
    expect(NAMES.map((n) => n.id)).toEqual(Array.from({ length: 99 }, (_, i) => i + 1));
    expect(new Set(NAMES.map((n) => n.transliteration)).size).toBe(99);
    expect(new Set(NAMES.map((n) => n.arabic)).size).toBe(99);
  });

  it('ont chacun arabe, sens et explication', () => {
    for (const n of NAMES) {
      expect(n.arabic.length, String(n.id)).toBeGreaterThan(1);
      expect(n.meaning.length, String(n.id)).toBeGreaterThan(2);
      expect(n.explanation.length, String(n.id)).toBeGreaterThan(10);
    }
  });

  it('ne citent que des versets bien formés', () => {
    for (const n of NAMES) {
      if (n.quran) expect(n.quran.ref, String(n.id)).toMatch(/^\d{1,3}:\d{1,3}$/);
    }
  });
});
