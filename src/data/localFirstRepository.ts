import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, UserSettings, WeeklyReview } from '../domain/types';
import type { LocalRepository } from './localRepository';
import type { ProgressRepository } from './repository';
import type { SyncEngine } from './syncEngine';
import { recordKey } from './syncRecords';

/**
 * Dépôt utilisé par les pages quand on est connecté : lectures et écritures
 * sur l'appareil (rapides, hors ligne), chaque écriture étant mise dans la
 * file d'envoi du moteur de synchronisation.
 */
export class LocalFirstRepository implements ProgressRepository {
  private readonly local: LocalRepository;
  private readonly engine: SyncEngine;

  constructor(local: LocalRepository, engine: SyncEngine) {
    this.local = local;
    this.engine = engine;
  }

  getSettings() {
    return this.local.getSettings();
  }
  async saveSettings(s: UserSettings) {
    await this.local.saveSettings(s);
    this.engine.markDirty(recordKey.settings());
  }

  getDayLog(date: string) {
    return this.local.getDayLog(date);
  }
  listDayLogs(from: string, to: string) {
    return this.local.listDayLogs(from, to);
  }
  async saveDayLog(log: DayLog) {
    await this.local.saveDayLog(log);
    this.engine.markDirty(recordKey.day(log.date));
  }

  getWeeklyReview(weekStart: string) {
    return this.local.getWeeklyReview(weekStart);
  }
  async saveWeeklyReview(review: WeeklyReview) {
    await this.local.saveWeeklyReview(review);
    this.engine.markDirty(recordKey.review(review.weekStart));
  }

  listAssessments() {
    return this.local.listAssessments();
  }
  async saveAssessment(a: FaithAssessment) {
    await this.local.saveAssessment(a);
    this.engine.markDirty(recordKey.assessment(a.id));
  }
}
