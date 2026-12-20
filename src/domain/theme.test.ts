import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, isHexColor, loadTheme, paletteFor, paletteFromColor, PRESETS } from './theme';

const lightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
};

describe('thèmes', () => {
  it('propose le rose', () => {
    expect(PRESETS.rose.label).toBe('Rose');
    expect(paletteFor({ preset: 'rose', custom: '#000000' }).main).toBe('#a4336e');
  });

  it('une couleur choisie donne une palette du plus sombre au plus clair', () => {
    for (const color of ['#e91e63', '#2196f3', '#00796b', '#ffeb3b', '#808080', '#000000', '#ffffff']) {
      const p = paletteFromColor(color);
      const l = [p.deep, p.main, p.mid, p.soft, p.page].map(lightness);
      expect(l[0]).toBeLessThan(l[1]);
      expect(l[1]).toBeLessThan(l[2]);
      expect(l[2]).toBeLessThan(l[3]);
      expect(l[3]).toBeLessThanOrEqual(l[4]);
      // Le texte blanc doit rester lisible sur la couleur principale.
      expect(l[1]).toBeLessThan(0.45);
    }
  });

  it('relit un thème enregistré et écarte ce qui est abîmé', () => {
    expect(loadTheme(undefined)).toEqual(DEFAULT_THEME);
    expect(loadTheme({ preset: 'rose', custom: '#123456' })).toEqual({ preset: 'rose', custom: '#123456' });
    expect(loadTheme({ preset: 'inconnu', custom: 'rouge' })).toEqual(DEFAULT_THEME);
    expect(loadTheme({ preset: 'perso', custom: 'nope' }).custom).toBe(DEFAULT_THEME.custom);
  });

  it('reconnaît les couleurs #rrggbb', () => {
    expect(isHexColor('#a4336e')).toBe(true);
    expect(isHexColor('a4336e')).toBe(false);
    expect(isHexColor('#fff')).toBe(false);
  });
});
