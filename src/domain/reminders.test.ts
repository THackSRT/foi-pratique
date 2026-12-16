import { describe, expect, it } from 'vitest';
import {
  createCustomReminder,
  DEFAULT_REMINDERS,
  describeDays,
  dueReminders,
  isValidTime,
  msUntilNext,
  nextOccurrence,
  prayerReminders,
  type Reminder,
} from './reminders';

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

describe('rappels par jour, de prière et personnels', () => {
  it('ne montre un rappel du vendredi que le vendredi', () => {
    const friday = new Date(2026, 11, 11, 9, 1); // vendredi 11 décembre 2026
    const thursday = new Date(2026, 11, 10, 9, 1);
    const r = [{ ...on('vendredi', '09:00'), weekdays: [5] }];
    expect(dueReminders(r, {}, friday, '2026-12-11')).toHaveLength(1);
    expect(dueReminders(r, {}, thursday, '2026-12-10')).toHaveLength(0);
  });

  it('calcule la prochaine occurrence un jour prévu', () => {
    const thursday = new Date(2026, 11, 10, 10, 0);
    expect(nextOccurrence('09:00', thursday, [5]).getDate()).toBe(11);
    expect(nextOccurrence('09:00', thursday, [1]).getDate()).toBe(14); // lundi suivant
  });

  it('crée les rappels de prière à l’heure ou avant, seulement pour les prières choisies', () => {
    const d = (h: number, m: number) => new Date(2026, 11, 8, h, m);
    const times = { fajr: d(6, 40), sunrise: d(8, 20), dhuhr: d(12, 55), asr: d(14, 50), maghrib: d(17, 5), isha: d(18, 45) };
    const names = { fajr: 'Fajr', dhuhr: 'Ẓuhr', asr: 'ʿAṣr', maghrib: 'Maghrib', isha: 'ʿIshāʾ' };
    const prefs = { prayers: { fajr: true, dhuhr: false, asr: false, maghrib: true, isha: false }, offset: 10 };
    const list = prayerReminders(times, prefs, names);
    expect(list.map((r) => [r.id, r.time])).toEqual([
      ['priere-fajr', '06:30'],
      ['priere-maghrib', '16:55'],
    ]);
    expect(list[0].title).toBe('Fajr dans 10 min');
    expect(prayerReminders(null, prefs, names)).toEqual([]);
  });

  it('valide un rappel personnel', () => {
    expect(createCustomReminder({ title: ' ', time: '08:00', weekdays: [], path: '/prieres' })).toBeNull();
    expect(createCustomReminder({ title: 'x', time: '25:00', weekdays: [], path: '/prieres' })).toBeNull();
    const r = createCustomReminder({ title: 'Jeûne', time: '07:00', weekdays: [4, 1, 1, 9], path: '/inconnu' }, 'a')!;
    expect(r).toMatchObject({ id: 'perso-a', app: 'perso', weekdays: [1, 4], path: '/prieres' });
    expect(describeDays([1, 4])).toBe('Lundi, jeudi');
    expect(describeDays([])).toBe('Tous les jours');
  });
});
