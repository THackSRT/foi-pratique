import { describe, expect, it } from 'vitest';
import { NAMES } from '../content/names';
import {
  applyReview,
  buildQuiz,
  dueIds,
  EMPTY_STATE,
  ensureToday,
  markSeen,
  namesStreak,
  upcomingReviews,
  namesStats,
  recordQuiz,
  searchNames,
  setStatus,
  statusOf,
  weekKey,
  type NamesState,
} from './names';

const IDS = NAMES.map((n) => n.id);
const seeded = (): (() => number) => {
  let x = 7;
  return () => ((x = (x * 16807) % 2147483647) / 2147483647);
};

describe('répétition espacée des noms', () => {
  it('un nom vu est « en cours », il est appris à partir de la boîte 4', () => {
    let s = markSeen(EMPTY_STATE, 1, '2026-12-01');
    expect(statusOf(s.progress[1])).toBe('learning');
    for (let i = 0; i < 4; i++) s = applyReview(s, 1, true, '2026-12-02');
    expect(s.progress[1].box).toBe(4);
    expect(statusOf(s.progress[1])).toBe('learned');
    expect(statusOf(undefined)).toBe('new');
  });

  it('une erreur ramène à la boîte 0 et le nom est à revoir le lendemain', () => {
    let s = applyReview(EMPTY_STATE, 5, true, '2026-12-01');
    s = applyReview(s, 5, true, '2026-12-01');
    s = applyReview(s, 5, false, '2026-12-03');
    expect(s.progress[5].box).toBe(0);
    expect(s.progress[5].nextReview).toBe('2026-12-04');
  });

  it('les noms à réviser sont ceux dont l’échéance est atteinte, pas ceux vus aujourd’hui', () => {
    const s = markSeen(markSeen(EMPTY_STATE, 1, '2026-12-01'), 2, '2026-12-02');
    expect(dueIds(s, '2026-12-02')).toEqual([1]);
    expect(dueIds(s, '2026-12-03')).toEqual([1, 2]);
  });

  it('« je le connais » et « à revoir » fixent le statut à la main', () => {
    let s = setStatus(EMPTY_STATE, 3, 'learned', '2026-12-01');
    expect(statusOf(s.progress[3])).toBe('learned');
    s = setStatus(s, 3, 'learning', '2026-12-02');
    expect(statusOf(s.progress[3])).toBe('learning');
    s = setStatus(s, 3, 'new', '2026-12-02');
    expect(s.progress[3]).toBeUndefined();
  });

  it('compte les noms en cours et appris', () => {
    let s = markSeen(EMPTY_STATE, 1, '2026-12-01');
    s = setStatus(s, 2, 'learned', '2026-12-01');
    expect(namesStats(s, 99)).toEqual({ total: 99, seen: 2, learning: 1, learned: 1 });
  });
});

describe('nom du jour', () => {
  it('propose chaque jour le prochain nom jamais vu, dans l’ordre', () => {
    let s = ensureToday(EMPTY_STATE, '2026-12-01', IDS);
    expect(s.daily['2026-12-01']).toEqual([1]);
    s = ensureToday(s, '2026-12-02', IDS);
    expect(s.daily['2026-12-02']).toEqual([2]);
    expect(Object.keys(s.progress).map(Number)).toEqual([1, 2]);
  });

  it('est idempotent dans la journée', () => {
    const once = ensureToday(EMPTY_STATE, '2026-12-01', IDS);
    expect(ensureToday(once, '2026-12-01', IDS)).toBe(once);
  });

  it('peut proposer plusieurs noms par jour', () => {
    const s = ensureToday({ ...EMPTY_STATE, perDay: 3 }, '2026-12-01', IDS);
    expect(s.daily['2026-12-01']).toEqual([1, 2, 3]);
  });

  it('une fois les 99 vus, reprend les noms les moins récemment révisés', () => {
    let s: NamesState = EMPTY_STATE;
    IDS.forEach((_, i) => {
      s = ensureToday(s, `2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`, IDS);
    });
    expect(Object.keys(s.progress)).toHaveLength(99);
    const again = ensureToday(s, '2027-06-01', IDS);
    expect(again.daily['2027-06-01']).toHaveLength(1);
    expect(again.daily['2027-06-01'][0]).toBe(1);
  });
});

describe('questionnaire', () => {
  const learnedFour = () => [1, 2, 3, 4].reduce((s, id) => markSeen(s, id, '2026-12-01'), EMPTY_STATE);

  it('reste vide tant que moins de 4 noms sont connus', () => {
    const s = [1, 2, 3].reduce((acc, id) => markSeen(acc, id, '2026-12-01'), EMPTY_STATE);
    expect(buildQuiz(s, NAMES, '2026-12-05')).toEqual([]);
  });

  it('pose une question par nom connu, avec 4 propositions dont la bonne', () => {
    const quiz = buildQuiz(learnedFour(), NAMES, '2026-12-05', seeded());
    expect(quiz).toHaveLength(4);
    for (const q of quiz) {
      expect(q.options).toHaveLength(4);
      expect(q.options.some((o) => o.id === q.nameId)).toBe(true);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
    }
    expect(new Set(quiz.map((q) => q.direction))).toEqual(new Set(['ar2fr', 'fr2ar']));
  });

  it('enregistre le résultat et fait avancer les noms réussis', () => {
    const s = recordQuiz(learnedFour(), [
      { nameId: 1, correct: true },
      { nameId: 2, correct: false },
    ], '2026-12-05');
    expect(s.progress[1].box).toBe(1);
    expect(s.progress[2].box).toBe(0);
    expect(s.quizzes).toEqual([{ date: '2026-12-05', week: '2026-W49', score: 1, total: 2 }]);
  });

  it('calcule la semaine ISO', () => {
    expect(weekKey('2026-12-10')).toBe('2026-W50');
    expect(weekKey('2027-01-01')).toBe('2026-W53');
  });
});

describe('recherche', () => {
  it('trouve par sens, translittération sans accents ou arabe', () => {
    expect(searchNames(NAMES, 'miséricordieux').map((n) => n.id)).toContain(1);
    expect(searchNames(NAMES, 'rahman').map((n) => n.id)).toContain(1);
    expect(searchNames(NAMES, 'الغفور').map((n) => n.id)).toContain(34);
    expect(searchNames(NAMES, '')).toHaveLength(99);
    expect(searchNames(NAMES, 'zzzzz')).toEqual([]);
  });
});

describe('série et échéances', () => {
  it('compte les jours consécutifs, sans casser la série tant que la journée n’est pas commencée', () => {
    let s = ensureToday(EMPTY_STATE, '2026-12-01', IDS);
    s = ensureToday(s, '2026-12-02', IDS);
    s = ensureToday(s, '2026-12-03', IDS);
    expect(namesStreak(s, '2026-12-03')).toBe(3);
    expect(namesStreak(s, '2026-12-04')).toBe(3);
    expect(namesStreak(s, '2026-12-05')).toBe(0);
    expect(namesStreak(EMPTY_STATE, '2026-12-05')).toBe(0);
  });

  it('répartit les révisions à venir, retards compris le premier jour', () => {
    let s = markSeen(EMPTY_STATE, 1, '2026-12-01'); // échéance 12-02
    s = markSeen(s, 2, '2026-12-05'); // échéance 12-06
    s = setStatus(s, 3, 'learned', '2026-12-01'); // appris : ignoré
    const up = upcomingReviews(s, '2026-12-05', 3);
    expect(up.map((u) => u.count)).toEqual([1, 1, 0]);
    expect(up[0].date).toBe('2026-12-05');
  });
});
