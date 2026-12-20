import { describe, expect, it } from 'vitest';
import { buildAgenda, type AgendaInput } from './agenda';
import { DEFAULT_FASTING_PREFS } from './fastingReminders';
import { DEFAULT_PRAYER_PREFS, DEFAULT_REMINDERS, type Reminder } from './reminders';

const NAMES = { fajr: 'Fajr', dhuhr: 'Ẓuhr', asr: 'ʿAṣr', maghrib: 'Maghrib', isha: 'ʿIshāʾ' };
const at = (day: Date, h: number, m: number) => {
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
};

function input(over: Partial<AgendaInput> = {}): AgendaInput {
  return {
    now: new Date(2026, 11, 14, 10, 0, 0), // lundi 14 décembre 2026, 10 h
    reminders: DEFAULT_REMINDERS.map((r) => ({ ...r, enabled: true })),
    paused: false,
    prayer: DEFAULT_PRAYER_PREFS,
    fasting: DEFAULT_FASTING_PREFS,
    plan: { selected: [], makeUp: [] } as never,
    hijriOffset: 0,
    timesFor: () => null,
    prayerNames: NAMES,
    ...over,
  };
}

describe('planning des notifications', () => {
  it('ne contient que des moments à venir, du plus proche au plus lointain', () => {
    const items = buildAgenda(input());
    const times = items.map((i) => new Date(i.at).getTime());
    expect(times.every((t) => t > new Date(2026, 11, 14, 10, 0).getTime())).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it('saute les rappels du jour déjà passés et garde ceux de la soirée', () => {
    const tags = buildAgenda(input()).map((i) => i.tag);
    expect(tags).not.toContain('matin-2026-12-14'); // 06:30, déjà passé
    expect(tags).toContain('soir-2026-12-14'); // 17:30
    expect(tags).toContain('matin-2026-12-15');
  });

  it('respecte les jours de la semaine (vendredi seulement)', () => {
    const fridays = buildAgenda(input()).filter((i) => i.tag.startsWith('vendredi-'));
    expect(fridays.map((i) => i.tag)).toEqual(['vendredi-2026-12-18']);
  });

  it('ignore les rappels désactivés et tout rendre vide en pause', () => {
    const off: Reminder[] = DEFAULT_REMINDERS.map((r) => ({ ...r, enabled: r.id === 'soir' }));
    expect(new Set(buildAgenda(input({ reminders: off })).map((i) => i.tag.split('-2026')[0]))).toEqual(new Set(['soir']));
    expect(buildAgenda(input({ paused: true }))).toEqual([]);
  });

  it('calcule les prières de chaque jour avec leurs horaires du jour', () => {
    const items = buildAgenda(
      input({
        reminders: [],
        prayer: { prayers: { fajr: true, dhuhr: false, asr: false, maghrib: false, isha: false }, offset: 10 },
        // Le Fajr avance d'une minute par jour.
        timesFor: (day) => {
          const base = at(day, 5, 30 - (day.getDate() - 14));
          return { fajr: base, sunrise: base, dhuhr: base, asr: base, maghrib: base, isha: base };
        },
      }),
    );
    // Il est 10 h le 14 : le Fajr du jour est passé, restent les 6 jours suivants.
    expect(items).toHaveLength(6);
    expect(items[0].title).toBe('Fajr dans 10 min');
    expect(new Date(items[0].at).getHours()).toBe(5);
    expect(new Date(items[0].at).getMinutes()).toBe(19); // 15 déc. : 05:29 moins 10 min
    expect(new Date(items[1].at).getMinutes()).toBe(18);
  });

  it('couvre 7 jours', () => {
    const days = new Set(buildAgenda(input()).map((i) => i.tag.slice(-10)));
    expect(days.size).toBe(7);
  });
});
