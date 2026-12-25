import { describe, expect, it } from 'vitest';
import { completeLesson, dueCards, EMPTY_READING, loadReading, rateCard, toggleSurah } from './progress';

describe('progression en lecture', () => {
  const s = completeLesson(EMPTY_READING, 'l1', ['letter:ب', 'letter:ت'], '2026-12-22');
  it('propose les cartes d’une leçon dès le lendemain', () => {
    expect(dueCards(s, '2026-12-22')).toEqual([]);
    expect(dueCards(s, '2026-12-23')).toHaveLength(2);
  });
  it('espace une carte sue et ramène une carte oubliée au lendemain', () => {
    let n = rateCard(rateCard(s, 'letter:ب', true, '2026-12-23'), 'letter:ب', true, '2026-12-24');
    expect(n.cards['letter:ب'].next).toBe('2026-12-27');
    n = rateCard(n, 'letter:ب', false, '2026-12-27');
    expect(n.cards['letter:ب'].next).toBe('2026-12-28');
  });
  it('refaire une leçon ne remet pas ses cartes à zéro', () => {
    const rated = rateCard(s, 'letter:ب', true, '2026-12-23');
    expect(completeLesson(rated, 'l1', ['letter:ب'], '2026-12-24')).toEqual(rated);
  });
  it('coche et décoche une sourate', () => {
    const on = toggleSurah(s, 112, '2026-12-22');
    expect(on.surahs).toEqual({ 112: '2026-12-22' });
    expect(toggleSurah(on, 112, '2026-12-23').surahs).toEqual({});
  });
  it('compte les sourates à part pour chaque lecture et retient la lecture choisie', () => {
    const both = toggleSurah({ ...toggleSurah(s, 112, '2026-12-22'), riwaya: 'warsh' }, 112, '2026-12-23');
    expect(both.surahs).toEqual({ 112: '2026-12-22', w112: '2026-12-23' });
    expect(loadReading(both).riwaya).toBe('warsh');
    expect(loadReading({ riwaya: 'autre' }).riwaya).toBe('hafs');
  });
  it('relit l’état et écarte ce qui est abîmé', () => {
    expect(loadReading(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(loadReading({ lessons: { l1: 3 }, cards: { x: { box: 'a' } }, surahs: [] })).toEqual(EMPTY_READING);
  });
});
