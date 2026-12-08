import type { SupabaseClient } from '@supabase/supabase-js';
import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, PhaseId, UserSettings, WeeklyReview } from '../domain/types';
import type { ProgressRepository } from './repository';

/* Lignes telles que stockées dans Postgres (voir supabase/migrations). */
interface SettingsRow {
  user_id: string;
  phase: number;
  started_at: string;
  updated_at: string;
}
interface DayLogRow {
  user_id: string;
  date: string;
  entries: Record<string, boolean | number>;
  note: string;
  updated_at: string;
}
interface ReviewRow {
  user_id: string;
  week_start: string;
  stable: string;
  fragile: string;
  repair: string;
  updated_at: string;
}

interface AssessmentRow {
  user_id: string;
  id: string;
  date: string;
  ratings: FaithAssessment['ratings'];
  completed: boolean;
  updated_at: string;
}

const toAssessment = (r: AssessmentRow): FaithAssessment => ({
  id: r.id,
  date: r.date,
  ratings: r.ratings ?? {},
  completed: r.completed,
  updatedAt: r.updated_at,
});

const toSettings = (r: SettingsRow): UserSettings => ({
  phase: r.phase as PhaseId,
  startedAt: r.started_at,
  updatedAt: r.updated_at,
});
const toDayLog = (r: DayLogRow): DayLog => ({
  date: r.date,
  values: r.entries ?? {},
  note: r.note ?? '',
  updatedAt: r.updated_at,
});
const toReview = (r: ReviewRow): WeeklyReview => ({
  weekStart: r.week_start,
  stable: r.stable,
  fragile: r.fragile,
  repair: r.repair,
  updatedAt: r.updated_at,
});

/** Dépôt distant : chaque ligne est protégée par les politiques RLS (user_id = auth.uid()). */
export class SupabaseRepository implements ProgressRepository {
  private readonly client: SupabaseClient;
  private readonly userId: string;

  constructor(client: SupabaseClient, userId: string) {
    this.client = client;
    this.userId = userId;
  }

  async getSettings() {
    const { data, error } = await this.client
      .from('settings')
      .select('*')
      .eq('user_id', this.userId)
      .maybeSingle<SettingsRow>();
    if (error) throw error;
    return data ? toSettings(data) : null;
  }

  async saveSettings(s: UserSettings) {
    const { error } = await this.client.from('settings').upsert({
      user_id: this.userId,
      phase: s.phase,
      started_at: s.startedAt,
      updated_at: s.updatedAt,
    });
    if (error) throw error;
  }

  async getDayLog(date: string) {
    const { data, error } = await this.client
      .from('day_logs')
      .select('*')
      .eq('user_id', this.userId)
      .eq('date', date)
      .maybeSingle<DayLogRow>();
    if (error) throw error;
    return data ? toDayLog(data) : null;
  }

  async listDayLogs(from: string, to: string) {
    const { data, error } = await this.client
      .from('day_logs')
      .select('*')
      .eq('user_id', this.userId)
      .gte('date', from)
      .lte('date', to)
      .order('date');
    if (error) throw error;
    return (data as DayLogRow[]).map(toDayLog);
  }

  async saveDayLog(log: DayLog) {
    const { error } = await this.client.from('day_logs').upsert({
      user_id: this.userId,
      date: log.date,
      entries: log.values,
      note: log.note,
      updated_at: log.updatedAt,
    });
    if (error) throw error;
  }

  async getWeeklyReview(weekStart: string) {
    const { data, error } = await this.client
      .from('weekly_reviews')
      .select('*')
      .eq('user_id', this.userId)
      .eq('week_start', weekStart)
      .maybeSingle<ReviewRow>();
    if (error) throw error;
    return data ? toReview(data) : null;
  }

  async saveWeeklyReview(r: WeeklyReview) {
    const { error } = await this.client.from('weekly_reviews').upsert({
      user_id: this.userId,
      week_start: r.weekStart,
      stable: r.stable,
      fragile: r.fragile,
      repair: r.repair,
      updated_at: r.updatedAt,
    });
    if (error) throw error;
  }

  async listAssessments() {
    const { data, error } = await this.client
      .from('faith_assessments')
      .select('*')
      .eq('user_id', this.userId)
      .order('date');
    if (error) throw error;
    return (data as AssessmentRow[]).map(toAssessment);
  }

  async saveAssessment(a: FaithAssessment) {
    const { error } = await this.client.from('faith_assessments').upsert({
      user_id: this.userId,
      id: a.id,
      date: a.date,
      ratings: a.ratings,
      completed: a.completed,
      updated_at: a.updatedAt,
    });
    if (error) throw error;
  }
}
