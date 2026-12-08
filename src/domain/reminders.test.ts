import { describe, expect, it } from 'vitest';
import { DEFAULT_REMINDERS, dueReminders, isValidTime, msUntilNext, nextOccurrence, type Reminder } from './reminders';

const at = (h: number, m: number) => new Date(2026, 11, 8, h, m, 0, 0);
const on = (id: string, time: string): Reminder => ({ ...DEFAULT_REMINDERS[0], id, time, enabled: true });

describe('rappels', () => {
  it('valide le format HH:MM', () => {
    expect(isValidTime('06:30')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('6:30')).toBe(false);
  });

  it('calcule la prochaine occurrence, le lendemain si l’heure est passée', () => {
    expect(nextOccurrence('07:00', at(6, 0))).toEqual(at(7, 0));
    expect(nextOccurrence('07:00', at(7, 0)).getDate()).toBe(9);
  });

  it('montre un rappel atteint récemment, une seule fois par jour', () => {
    const r = [on('matin', '06:30')];
    expect(dueReminders(r, {}, at(6, 31), '2026-12-08').map((x) => x.id)).toEqual(['matin']);
    expect(dueReminders(r, { matin: '2026-12-08' }, at(6, 31), '2026-12-08')).toEqual([]);
    expect(dueReminders(r, {}, at(6, 29), '2026-12-08')).toEqual([]);
    expect(dueReminders(r, {}, at(9, 0), '2026-12-08')).toEqual([]); // trop tard : pas de rattrapage
  });

  it('ignore les rappels désactivés et donne le délai du plus proche', () => {
    const r = [on('a', '08:00'), on('b', '07:00'), { ...on('c', '06:10'), enabled: false }];
    expect(msUntilNext(r, at(6, 0))).toBe(60 * 60 * 1000);
    expect(msUntilNext([], at(6, 0))).toBeNull();
  });
});
