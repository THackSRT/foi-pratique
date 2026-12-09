import { describe, expect, it } from 'vitest';
import { BackupError, backupFileName, countDays, createBackup, parseBackup, restoreBackup, type KeyValueStore } from './backup';

class MemoryStore implements KeyValueStore {
  data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

const log = (date: string, updatedAt: string, values = {}) => ({ date, values, note: '', updatedAt });
const state = (dayLogs: Record<string, unknown>) =>
  JSON.stringify({ settings: null, dayLogs, reviews: {}, assessments: {} });

describe('sauvegarde des données', () => {
  it('ne garde que les clés de l’application', () => {
    const s = new MemoryStore();
    s.setItem('foi-app:v1:invite', state({}));
    s.setItem('foi-pratique:prayer-times', '{}');
    s.setItem('autre-site', 'x');
    s.setItem('foi-pratique:chunk-reload', '1');
    expect(Object.keys(createBackup(s).entries).sort()).toEqual(['foi-app:v1:invite', 'foi-pratique:prayer-times']);
  });

  it('un aller-retour sauvegarde → restauration rend les mêmes données sur un appareil vide', () => {
    const a = new MemoryStore();
    a.setItem('foi-app:v1:invite', state({ '2026-12-09': log('2026-12-09', '2026-12-09T08:00:00Z', { 'salat.fajr': 1 }) }));
    a.setItem('foi-pratique:reminders', '[{"id":"matin","enabled":true,"time":"06:00"}]');
    const text = JSON.stringify(createBackup(a));
    const b = new MemoryStore();
    restoreBackup(b, parseBackup(text));
    expect(JSON.parse(b.getItem('foi-app:v1:invite')!).dayLogs['2026-12-09'].values).toEqual({ 'salat.fajr': 1 });
    expect(b.getItem('foi-pratique:reminders')).toContain('06:00');
    expect(countDays(parseBackup(text))).toBe(1);
  });

  it('la restauration garde, jour par jour, la version la plus récente', () => {
    const device = new MemoryStore();
    device.setItem(
      'foi-app:v1:invite',
      state({
        '2026-12-08': log('2026-12-08', '2026-12-08T22:00:00Z', { recent: true }),
        '2026-12-09': log('2026-12-09', '2026-12-09T09:00:00Z'),
      }),
    );
    const old = new MemoryStore();
    old.setItem(
      'foi-app:v1:invite',
      state({
        '2026-12-07': log('2026-12-07', '2026-12-07T20:00:00Z'),
        '2026-12-08': log('2026-12-08', '2026-12-08T10:00:00Z', { recent: false }),
      }),
    );
    restoreBackup(device, parseBackup(JSON.stringify(createBackup(old))));
    const logs = JSON.parse(device.getItem('foi-app:v1:invite')!).dayLogs;
    expect(Object.keys(logs).sort()).toEqual(['2026-12-07', '2026-12-08', '2026-12-09']);
    expect(logs['2026-12-08'].values).toEqual({ recent: true });
  });

  it('refuse un fichier étranger ou abîmé', () => {
    expect(() => parseBackup('pas du json')).toThrow(BackupError);
    expect(() => parseBackup('{"format":"autre","entries":{}}')).toThrow(BackupError);
    expect(() => parseBackup('{"format":"foi-pratique-sauvegarde","version":99,"entries":{}}')).toThrow(BackupError);
    const filtered = parseBackup('{"format":"foi-pratique-sauvegarde","version":1,"entries":{"autre":"x","foi-app:v1:a":"{}"}}');
    expect(Object.keys(filtered.entries)).toEqual(['foi-app:v1:a']);
  });

  it('nomme le fichier avec la date', () => {
    expect(backupFileName(new Date(2026, 11, 9))).toBe('foi-pratique-sauvegarde-2026-12-09.json');
  });
});
