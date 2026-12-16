import type { SupabaseClient } from '@supabase/supabase-js';
import type { FaithAssessment } from '../domain/faithTypes';
import type { PhaseId } from '../domain/types';
import type { SyncRemote } from './syncEngine';
import { recordKey, type RecordKind, type SyncRecord } from './syncRecords';

/* Lignes telles que stockées dans Postgres (voir supabase/migrations). */
type Row = Record<string, unknown> & { synced_at: string; updated_at: string };

const TABLES: Record<RecordKind, string> = {
  settings: 'settings',
  day: 'day_logs',
  review: 'weekly_reviews',
  assessment: 'faith_assessments',
  doc: 'user_documents',
};

const PAGE = 500;

const isStr = (v: unknown): v is string => typeof v === 'string';
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/** Postgres renvoie « 2026-12-08T10:00:00+00:00 » ; on garde le format ISO de l'application. */
const iso = (v: unknown) => (isStr(v) && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null);

/** Convertit une ligne en enregistrement, ou null si elle est abîmée. */
export function rowToRecord(kind: RecordKind, r: Row): SyncRecord | null {
  const updatedAt = iso(r.updated_at);
  if (!updatedAt) return null;
  switch (kind) {
    case 'settings': {
      const phase = Number(r.phase);
      if (![1, 2, 3, 4].includes(phase) || !isStr(r.started_at)) return null;
      return { kind, key: recordKey.settings(), value: { phase: phase as PhaseId, startedAt: r.started_at, updatedAt } };
    }
    case 'day':
      if (!isStr(r.date) || !isObj(r.entries)) return null;
      return {
        kind,
        key: recordKey.day(r.date),
        value: {
          date: r.date,
          values: r.entries as Record<string, boolean | number>,
          note: isStr(r.note) ? r.note : '',
          updatedAt,
        },
      };
    case 'review':
      if (!isStr(r.week_start)) return null;
      return {
        kind,
        key: recordKey.review(r.week_start),
        value: {
          weekStart: r.week_start,
          stable: isStr(r.stable) ? r.stable : '',
          fragile: isStr(r.fragile) ? r.fragile : '',
          repair: isStr(r.repair) ? r.repair : '',
          updatedAt,
        },
      };
    case 'assessment':
      if (!isStr(r.id) || !isStr(r.date)) return null;
      return {
        kind,
        key: recordKey.assessment(r.id),
        value: {
          id: r.id,
          date: r.date,
          ratings: (isObj(r.ratings) ? r.ratings : {}) as FaithAssessment['ratings'],
          completed: r.completed === true,
          updatedAt,
        },
      };
    case 'doc':
      if (!isStr(r.key)) return null;
      return { kind, key: recordKey.doc(r.key), value: { name: r.key, data: r.value, updatedAt } };
  }
}

function recordToRow(record: SyncRecord, userId: string): Record<string, unknown> {
  const base = { user_id: userId, updated_at: record.value.updatedAt };
  switch (record.kind) {
    case 'settings':
      return { ...base, phase: record.value.phase, started_at: record.value.startedAt };
    case 'day':
      return { ...base, date: record.value.date, entries: record.value.values, note: record.value.note };
    case 'review': {
      const { weekStart, stable, fragile, repair } = record.value;
      return { ...base, week_start: weekStart, stable, fragile, repair };
    }
    case 'assessment': {
      const { id, date, ratings, completed } = record.value;
      return { ...base, id, date, ratings, completed };
    }
    case 'doc':
      return { ...base, key: record.value.name, value: record.value.data };
  }
}

/**
 * Serveur Supabase. Chaque ligne est protégée par les politiques RLS
 * (user_id = auth.uid()) ; un déclencheur ignore une écriture plus ancienne
 * que la ligne existante et date chaque écriture (`synced_at`, heure serveur).
 */
export class SupabaseRemote implements SyncRemote {
  private readonly client: SupabaseClient;
  private readonly userId: string;

  constructor(client: SupabaseClient, userId: string) {
    this.client = client;
    this.userId = userId;
  }

  async pull(since: string | null) {
    const records: SyncRecord[] = [];
    let cursor: string | null = null;
    for (const kind of Object.keys(TABLES) as RecordKind[]) {
      for (let from = 0; ; from += PAGE) {
        let query = this.client.from(TABLES[kind]).select('*').eq('user_id', this.userId);
        if (since) query = query.gt('synced_at', since);
        const { data, error } = await query.order('synced_at').range(from, from + PAGE - 1);
        if (error) throw error;
        const rows = (data ?? []) as Row[];
        for (const row of rows) {
          const rec = rowToRecord(kind, row);
          if (rec) records.push(rec);
          const at = iso(row.synced_at);
          if (at && (!cursor || at > cursor)) cursor = at;
        }
        if (rows.length < PAGE) break;
      }
    }
    return { records, cursor };
  }

  async push(record: SyncRecord) {
    const { error } = await this.client.from(TABLES[record.kind]).upsert(recordToRow(record, this.userId));
    if (error) throw error;
  }
}
