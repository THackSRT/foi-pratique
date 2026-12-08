import { describe, expect, it } from 'vitest';
import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog } from '../domain/types';
import { LocalRepository, type KeyValueStore } from './localRepository';
import { SyncedRepository } from './syncedRepository';

class FakeStore implements KeyValueStore {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

const log = (date: string, updatedAt: string, prieres: number): DayLog => ({
  date,
  values: { prieres },
  note: '',
  updatedAt,
});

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
});

describe('SyncedRepository', () => {
  it('garde la version la plus récente et met à jour le local', async () => {
    const local = new LocalRepository('l', new FakeStore());
    const remote = new LocalRepository('r', new FakeStore());
    await local.saveDayLog(log('2026-12-08', '2026-12-08T08:00:00Z', 2));
    await remote.saveDayLog(log('2026-12-08', '2026-12-08T09:00:00Z', 5));

    const synced = new SyncedRepository(local, remote);
    expect((await synced.getDayLog('2026-12-08'))?.values.prieres).toBe(5);
    expect((await local.getDayLog('2026-12-08'))?.values.prieres).toBe(5);
  });

  it('renvoie au serveur les journées plus récentes en local', async () => {
    const local = new LocalRepository('l', new FakeStore());
    const remote = new LocalRepository('r', new FakeStore());
    await local.saveDayLog(log('2026-12-07', '2026-12-07T21:00:00Z', 5));

    const synced = new SyncedRepository(local, remote);
    const logs = await synced.listDayLogs('2026-12-01', '2026-12-31');
    expect(logs).toHaveLength(1);
    expect((await remote.getDayLog('2026-12-07'))?.values.prieres).toBe(5);
  });

  it('continue de fonctionner si le serveur échoue', async () => {
    const local = new LocalRepository('l', new FakeStore());
    const failing = new LocalRepository('r', new FakeStore());
    failing.saveDayLog = async () => {
      throw new Error('réseau');
    };
    const statuses: string[] = [];
    const synced = new SyncedRepository(local, failing, (s) => statuses.push(s));
    await synced.saveDayLog(log('2026-12-08', '2026-12-08T10:00:00Z', 5));
    expect((await local.getDayLog('2026-12-08'))?.values.prieres).toBe(5);
    expect(statuses).toContain('error');
  });
});

const assessment = (id: string, updatedAt: string, rating: 0 | 1 | 2 | 3): FaithAssessment => ({
  id,
  date: '2026-12-08',
  ratings: { 1: rating },
  completed: false,
  updatedAt,
});

describe('évaluations « Mon degré de foi »', () => {
  it('sont enregistrées et relues localement', async () => {
    const repo = new LocalRepository('t', new FakeStore());
    await repo.saveAssessment(assessment('a', '2026-12-08T10:00:00Z', 2));
    expect(await repo.listAssessments()).toHaveLength(1);
  });

  it('se fusionnent entre le local et le serveur en gardant la plus récente', async () => {
    const local = new LocalRepository('l', new FakeStore());
    const remote = new LocalRepository('r', new FakeStore());
    await local.saveAssessment(assessment('a', '2026-12-08T10:00:00Z', 1));
    await remote.saveAssessment(assessment('a', '2026-12-08T11:00:00Z', 3));
    await remote.saveAssessment(assessment('b', '2026-12-08T09:00:00Z', 0));

    const list = await new SyncedRepository(local, remote).listAssessments();
    expect(list).toHaveLength(2);
    expect(list.find((a) => a.id === 'a')?.ratings[1]).toBe(3);
    expect(await local.listAssessments()).toHaveLength(2);
  });
});
