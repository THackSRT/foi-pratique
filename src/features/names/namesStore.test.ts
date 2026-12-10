import { describe, expect, it } from 'vitest';
import { loadNamesState } from './namesStore';

describe('lecture de la progression des noms', () => {
  it('repart de zéro si rien ou n’importe quoi est enregistré', () => {
    expect(loadNamesState(undefined).progress).toEqual({});
    expect(loadNamesState('abc').perDay).toBe(1);
  });

  it('écarte les entrées abîmées et garde les bonnes', () => {
    const s = loadNamesState({
      progress: {
        '1': { box: 2, seen: 3, firstSeen: '2026-12-01', lastReviewed: '2026-12-02', nextReview: '2026-12-05' },
        '500': { box: 1, seen: 1, firstSeen: 'a', lastReviewed: 'b', nextReview: 'c' },
        '2': { box: 'x' },
      },
      daily: { '2026-12-01': [1, 'a', 200] },
      quizzes: [{ date: '2026-12-02', week: '2026-W49', score: 3, total: 4 }, { nope: true }],
      perDay: 99,
    });
    expect(Object.keys(s.progress)).toEqual(['1']);
    expect(s.daily['2026-12-01']).toEqual([1]);
    expect(s.quizzes).toHaveLength(1);
    expect(s.perDay).toBe(5);
  });
});
