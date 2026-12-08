import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, UserSettings, WeeklyReview } from '../domain/types';
import { newest, type ProgressRepository } from './repository';

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';

/**
 * Dépôt « local d'abord » : chaque écriture est enregistrée localement puis
 * envoyée au serveur ; chaque lecture compare les deux versions et garde la
 * plus récente (dernier écrit gagne). L'application reste utilisable hors ligne.
 */
export class SyncedRepository implements ProgressRepository {
  private readonly local: ProgressRepository;
  private readonly remote: ProgressRepository;
  private readonly onStatus: (status: SyncStatus) => void;

  constructor(
    local: ProgressRepository,
    remote: ProgressRepository,
    onStatus: (status: SyncStatus) => void = () => {},
  ) {
    this.local = local;
    this.remote = remote;
    this.onStatus = onStatus;
  }

  private async tryRemote<T>(op: () => Promise<T>): Promise<T | null> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.onStatus('offline');
      return null;
    }
    this.onStatus('syncing');
    try {
      const result = await op();
      this.onStatus('idle');
      return result;
    } catch {
      this.onStatus('error');
      return null;
    }
  }

  async getSettings() {
    const [l, r] = await Promise.all([this.local.getSettings(), this.tryRemote(() => this.remote.getSettings())]);
    const best = newest<UserSettings>(l, r);
    if (best && best !== l) await this.local.saveSettings(best);
    return best;
  }

  async saveSettings(s: UserSettings) {
    await this.local.saveSettings(s);
    await this.tryRemote(() => this.remote.saveSettings(s));
  }

  async getDayLog(date: string) {
    const [l, r] = await Promise.all([this.local.getDayLog(date), this.tryRemote(() => this.remote.getDayLog(date))]);
    const best = newest<DayLog>(l, r);
    if (best && best !== l) await this.local.saveDayLog(best);
    return best;
  }

  async listDayLogs(from: string, to: string) {
    const [localLogs, remoteLogs] = await Promise.all([
      this.local.listDayLogs(from, to),
      this.tryRemote(() => this.remote.listDayLogs(from, to)),
    ]);
    const merged = new Map<string, DayLog>();
    for (const log of localLogs) merged.set(log.date, log);
    for (const log of remoteLogs ?? []) {
      const best = newest(merged.get(log.date) ?? null, log);
      if (best) merged.set(log.date, best);
    }
    // Les journées plus récentes en local sont renvoyées au serveur.
    const remoteByDate = new Map((remoteLogs ?? []).map((l) => [l.date, l]));
    for (const log of merged.values()) {
      const r = remoteByDate.get(log.date) ?? null;
      if (remoteLogs && (!r || log.updatedAt > r.updatedAt)) {
        await this.tryRemote(() => this.remote.saveDayLog(log));
      } else if (r && r === log) {
        await this.local.saveDayLog(log);
      }
    }
    return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  async saveDayLog(log: DayLog) {
    await this.local.saveDayLog(log);
    await this.tryRemote(() => this.remote.saveDayLog(log));
  }

  async getWeeklyReview(weekStart: string) {
    const [l, r] = await Promise.all([
      this.local.getWeeklyReview(weekStart),
      this.tryRemote(() => this.remote.getWeeklyReview(weekStart)),
    ]);
    const best = newest<WeeklyReview>(l, r);
    if (best && best !== l) await this.local.saveWeeklyReview(best);
    return best;
  }

  async saveWeeklyReview(review: WeeklyReview) {
    await this.local.saveWeeklyReview(review);
    await this.tryRemote(() => this.remote.saveWeeklyReview(review));
  }

  async listAssessments() {
    const [localList, remoteList] = await Promise.all([
      this.local.listAssessments(),
      this.tryRemote(() => this.remote.listAssessments()),
    ]);
    const merged = new Map<string, FaithAssessment>(localList.map((a) => [a.id, a]));
    for (const a of remoteList ?? []) {
      const best = newest(merged.get(a.id) ?? null, a);
      if (best) merged.set(a.id, best);
    }
    if (remoteList) {
      const remoteById = new Map(remoteList.map((a) => [a.id, a]));
      for (const a of merged.values()) {
        const r = remoteById.get(a.id);
        if (!r || a.updatedAt > r.updatedAt) await this.tryRemote(() => this.remote.saveAssessment(a));
        else if (r === a) await this.local.saveAssessment(a);
      }
    }
    return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date) || a.updatedAt.localeCompare(b.updatedAt));
  }

  async saveAssessment(assessment: FaithAssessment) {
    await this.local.saveAssessment(assessment);
    await this.tryRemote(() => this.remote.saveAssessment(assessment));
  }
}
