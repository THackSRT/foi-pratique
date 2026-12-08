import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, UserSettings, WeeklyReview } from '../domain/types';

/**
 * Contrat d'accès aux données de suivi. L'interface ne dépend d'aucun moyen de
 * stockage : l'application peut utiliser le stockage local, Supabase, ou les
 * deux (voir SyncedRepository).
 */
export interface ProgressRepository {
  getSettings(): Promise<UserSettings | null>;
  saveSettings(settings: UserSettings): Promise<void>;

  getDayLog(date: string): Promise<DayLog | null>;
  listDayLogs(from: string, to: string): Promise<DayLog[]>;
  saveDayLog(log: DayLog): Promise<void>;

  getWeeklyReview(weekStart: string): Promise<WeeklyReview | null>;
  saveWeeklyReview(review: WeeklyReview): Promise<void>;

  /** Évaluations « Mon degré de foi », de la plus ancienne à la plus récente. */
  listAssessments(): Promise<FaithAssessment[]>;
  saveAssessment(assessment: FaithAssessment): Promise<void>;
}

/** Retourne l'élément le plus récent selon `updatedAt` (stratégie « dernier écrit gagne »). */
export function newest<T extends { updatedAt: string }>(a: T | null, b: T | null): T | null {
  if (!a) return b;
  if (!b) return a;
  return a.updatedAt >= b.updatedAt ? a : b;
}
