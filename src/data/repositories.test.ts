import { describe, expect, it } from 'vitest';
import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog } from '../domain/types';
import { LocalFirstRepository } from './localFirstRepository';
import { LocalRepository, type KeyValueStore } from './localRepository';
import { isNetworkError, SyncEngine, type SyncRemote } from './syncEngine';
import { recordKey, updatedAtOf, type SyncRecord } from './syncRecords';
import { rowToRecord } from './supabaseRemote';

class FakeStore implements KeyValueStore {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

/** Serveur en mémoire qui se comporte comme le déclencheur sync_guard. */
class FakeRemote implements SyncRemote {
  rows = new Map<string, { record: SyncRecord; syncedAt: string }>();
  clock = 0;
  fail: Error | null = null;
  pushes = 0;
  /** Clés que le serveur refuse (contrainte non satisfaite). */
  refuse = new Set<string>();

  private tick() {
    this.clock++;
    return new Date(Date.UTC(2026, 11, 1, 0, 0, this.clock)).toISOString();
  }

  /** Écriture faite par un autre appareil. */
  write(record: SyncRecord) {
    this.rows.set(record.key, { record, syncedAt: this.tick() });
  }

  async pull(since: string | null) {
    if (this.fail) throw this.fail;
    const out = [...this.rows.values()].filter((r) => !since || r.syncedAt > since);
    const cursor = out.reduce<string | null>((m, r) => (!m || r.syncedAt > m ? r.syncedAt : m), null);
    return { records: out.map((r) => r.record), cursor };
  }

  async push(record: SyncRecord) {
    if (this.fail) throw this.fail;
    if (this.refuse.has(record.key)) throw new Error('violates check constraint');
    this.pushes++;
    const cur = this.rows.get(record.key);
    if (cur && updatedAtOf(record) < updatedAtOf(cur.record)) return; // version plus ancienne ignorée
    this.rows.set(record.key, { record, syncedAt: this.tick() });
  }
}

const log = (date: string, updatedAt: string, prieres: number): DayLog => ({ date, values: { prieres }, note: '', updatedAt });
const day = (l: DayLog): SyncRecord => ({ kind: 'day', key: recordKey.day(l.date), value: l });
const assessment = (id: string, updatedAt: string, rating: 0 | 1 | 2 | 3): FaithAssessment => ({
  id,
  date: '2026-12-08',
  ratings: { 1: rating },
  completed: false,
  updatedAt,
});

function setup(remote = new FakeRemote()) {
  const store = new FakeStore();
  const local = new LocalRepository('u1', store);
  const engine = new SyncEngine(local, remote, store, 'u1', { isOnline: () => true, pushDelayMs: 60_000 });
  const repo = new LocalFirstRepository(local, engine);
  return { store, local, engine, repo, remote };
}

describe('LocalRepository', () => {
  it('enregistre et relit un journal et une plage de dates', async () => {
    const repo = new LocalRepository('test', new FakeStore());
    await repo.saveDayLog(log('2026-12-07', '2026-12-07T10:00:00Z', 4));
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    expect((await repo.getDayLog('2026-12-08'))?.values.prieres).toBe(5);
    expect(await repo.listDayLogs('2026-12-08', '2026-12-31')).toHaveLength(1);
  });

  it('sépare les données de deux utilisateurs', async () => {
    const store = new FakeStore();
    await new LocalRepository('a', store).saveDayLog(log('2026-12-08', 'x', 5));
    expect(await new LocalRepository('b', store).getDayLog('2026-12-08')).toBeNull();
  });

  it('liste et efface ses enregistrements', async () => {
    const repo = new LocalRepository('t', new FakeStore());
    await repo.saveDayLog(log('2026-12-08', 'x', 5));
    await repo.saveAssessment(assessment('a', 'x', 1));
    expect(repo.recordKeys().sort()).toEqual(['assessment:a', 'day:2026-12-08']);
    repo.clear();
    expect(repo.isEmpty()).toBe(true);
  });
});

describe('SyncEngine', () => {
  it('un enregistrement refusé ne bloque pas les autres et reste en file', async () => {
    const { repo, engine, remote } = setup();
    remote.refuse.add('day:2026-12-07');
    await repo.saveDayLog(log('2026-12-07', '2026-12-07T10:00:00Z', 2));
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    await engine.sync();
    expect(remote.rows.has('day:2026-12-08')).toBe(true);
    expect(engine.getState().status).toBe('error');
    expect(engine.getState().pending).toBe(1);
    remote.refuse.clear();
    await engine.sync();
    expect(remote.rows.has('day:2026-12-07')).toBe(true);
    expect(engine.getState().pending).toBe(0);
    engine.stop();
  });

  it('envoie une écriture locale et vide la file', async () => {
    const { repo, engine, remote } = setup();
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    expect(engine.getState().pending).toBe(1);
    await engine.sync();
    expect(engine.getState().pending).toBe(0);
    expect(engine.getState().status).toBe('idle');
    expect(remote.rows.get('day:2026-12-08')?.record.value).toMatchObject({ values: { prieres: 5 } });
    engine.stop();
  });

  it('garde les écritures hors ligne et les envoie au retour du réseau', async () => {
    const remote = new FakeRemote();
    let online = false;
    const store = new FakeStore();
    const local = new LocalRepository('u1', store);
    const engine = new SyncEngine(local, remote, store, 'u1', { isOnline: () => online, pushDelayMs: 60_000 });
    const repo = new LocalFirstRepository(local, engine);

    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 3));
    await engine.sync();
    expect(engine.getState().status).toBe('offline');
    expect(remote.rows.size).toBe(0);

    // L'application est fermée puis rouverte : la file d'attente a survécu.
    const reopened = new SyncEngine(local, remote, store, 'u1', { isOnline: () => true });
    expect(reopened.getState().pending).toBe(1);
    online = true;
    await reopened.sync();
    expect(remote.rows.has('day:2026-12-08')).toBe(true);
    engine.stop();
    reopened.stop();
  });

  it('reçoit ce qu’un autre appareil a écrit', async () => {
    const { engine, local, remote } = setup();
    remote.write(day(log('2026-12-07', '2026-12-07T20:00:00Z', 5)));
    let changed = 0;
    engine.onDataChange(() => changed++);
    await engine.sync();
    expect((await local.getDayLog('2026-12-07'))?.values.prieres).toBe(5);
    expect(changed).toBe(1);
    engine.stop();
  });

  it('la version la plus récente gagne, dans les deux sens', async () => {
    const { repo, engine, local, remote } = setup();
    // Le serveur a plus récent que l'appareil pour le 7, l'appareil plus récent pour le 8.
    remote.write(day(log('2026-12-07', '2026-12-07T22:00:00Z', 5)));
    remote.write(day(log('2026-12-08', '2026-12-08T08:00:00Z', 1)));
    await repo.saveDayLog(log('2026-12-07', '2026-12-07T21:00:00Z', 2));
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T09:00:00Z', 4));
    await engine.sync();
    expect((await local.getDayLog('2026-12-07'))?.values.prieres).toBe(5);
    expect(remote.rows.get('day:2026-12-08')?.record.value).toMatchObject({ values: { prieres: 4 } });
    expect(engine.getState().pending).toBe(0);
    engine.stop();
  });

  it('ne réécrit pas l’appareil quand rien n’a changé', async () => {
    const { repo, engine } = setup();
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    await engine.sync();
    let changed = 0;
    engine.onDataChange(() => changed++);
    await engine.sync();
    expect(changed).toBe(0);
    engine.stop();
  });

  it('reprend les données du mode invité sans écraser plus récent', async () => {
    const { engine, local } = setup();
    await local.saveDayLog(log('2026-12-08', '2026-12-08T12:00:00Z', 5));
    const guest = [day(log('2026-12-08', '2026-12-08T09:00:00Z', 1)), day(log('2026-12-06', '2026-12-06T09:00:00Z', 2))];
    expect(engine.adopt(guest)).toBe(1);
    expect((await local.getDayLog('2026-12-08'))?.values.prieres).toBe(5);
    expect((await local.getDayLog('2026-12-06'))?.values.prieres).toBe(2);
    engine.stop();
  });

  it('signale une erreur du serveur et garde la file', async () => {
    const { repo, engine, remote } = setup();
    await repo.saveAssessment(assessment('a', '2026-12-08T10:00:00Z', 2));
    remote.fail = new Error('new row violates row-level security policy');
    await engine.sync();
    expect(engine.getState().status).toBe('error');
    expect(engine.getState().error).toContain('row-level security');
    expect(engine.getState().pending).toBe(1);
    engine.stop();
  });

  it('distingue une coupure réseau d’une erreur du serveur', () => {
    expect(isNetworkError(new TypeError('Failed to fetch'))).toBe(true);
    expect(isNetworkError(new Error('permission denied'))).toBe(false);
  });

  it('oublie la file et le curseur à la déconnexion', async () => {
    const { repo, engine, store } = setup();
    await repo.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    engine.forget();
    expect([...store.data.keys()].some((k) => k.startsWith('foi-sync:'))).toBe(false);
    expect(engine.getState().pending).toBe(0);
  });
});

describe('lecture des lignes du serveur', () => {
  it('écarte une ligne abîmée et normalise les dates', () => {
    expect(rowToRecord('day', { date: '2026-12-08', entries: null, updated_at: 'x', synced_at: 'x' })).toBeNull();
    const rec = rowToRecord('day', {
      date: '2026-12-08',
      entries: { prieres: 5 },
      note: null,
      updated_at: '2026-12-08T10:00:00+00:00',
      synced_at: '2026-12-08T10:00:01+00:00',
    });
    expect(rec?.value).toEqual({ date: '2026-12-08', values: { prieres: 5 }, note: '', updatedAt: '2026-12-08T10:00:00.000Z' });
    expect(rowToRecord('settings', { phase: 9, started_at: '2026-01-01', updated_at: '2026-12-08T10:00:00Z', synced_at: '' })).toBeNull();
  });
});
