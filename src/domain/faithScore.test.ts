import { describe, expect, it } from 'vitest';
import { FAITH_BRANCHES, FAITH_THEMES } from '../content/faithBranches';
import { answeredCount, evaluableBranches, scoreByTheme, scoreLabel, scoreOf, weakestBranches } from './faithScore';

describe('contenu des 77 branches', () => {
  it('contient 77 branches numérotées de 1 à 77, sans doublon', () => {
    expect(FAITH_BRANCHES).toHaveLength(77);
    expect(FAITH_BRANCHES.map((b) => b.n)).toEqual(Array.from({ length: 77 }, (_, i) => i + 1));
  });

  it('chaque branche a une explication, une question et une référence', () => {
    for (const b of FAITH_BRANCHES) {
      expect(b.explanation.length, String(b.n)).toBeGreaterThan(20);
      expect(b.reflection.length, String(b.n)).toBeGreaterThan(5);
      expect(b.reference.length, String(b.n)).toBeGreaterThan(2);
    }
  });

  it('la pudeur est la branche 54 et le thème de chaque branche existe', () => {
    expect(FAITH_BRANCHES[53].title).toContain('pudeur');
    const themes = new Set(FAITH_THEMES.map((t) => t.id));
    for (const b of FAITH_BRANCHES) expect(themes.has(b.theme)).toBe(true);
  });

  it('les branches collectives et historiques ne sont pas évaluées', () => {
    const excluded = FAITH_BRANCHES.filter((b) => b.scope !== 'personnel').map((b) => b.n);
    expect(excluded).toEqual([26, 27, 28, 29, 30, 59]);
    expect(evaluableBranches(FAITH_BRANCHES)).toHaveLength(71);
  });
});

describe('calcul du score', () => {
  const branches = FAITH_BRANCHES.slice(0, 4);

  it('rapporte la moyenne des notes au maximum (3)', () => {
    expect(scoreOf(branches, { 1: 3, 2: 3, 3: 0, 4: 0 })).toBeCloseTo(0.5);
  });

  it('ignore « non concerné » et les branches non répondues', () => {
    expect(scoreOf(branches, { 1: 3, 2: null })).toBe(1);
    expect(scoreOf(branches, {})).toBeNull();
  });

  it('compte les réponses, y compris « non concerné »', () => {
    expect(answeredCount(FAITH_BRANCHES, { 1: 2, 2: null, 26: 3 })).toBe(2);
  });

  it('calcule un score par thème', () => {
    const scores = scoreByTheme(FAITH_BRANCHES, { 1: 3, 21: 0 });
    expect(scores.croyance).toBe(1);
    expect(scores.adoration).toBe(0);
    expect(scores.conduite).toBeNull();
  });

  it('propose les branches les plus faibles, sans celles déjà bien ancrées', () => {
    const weak = weakestBranches(FAITH_BRANCHES, { 1: 3, 2: 1, 3: 0, 4: 2 }, 5);
    expect(weak.map((b) => b.n)).toEqual([3, 2, 4]);
  });

  it('donne un libellé prudent', () => {
    expect(scoreLabel(null)).toBe('Pas encore évalué');
    expect(scoreLabel(0.9)).toContain('constant');
  });
});
