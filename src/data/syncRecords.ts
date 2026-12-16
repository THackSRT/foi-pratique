import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, UserSettings, WeeklyReview } from '../domain/types';

/**
 * Un enregistrement synchronisé, identifié par une clé stable :
 * « settings », « day:2026-12-08 », « review:2026-12-07 », « assessment:<id> », « doc:names ».
 * Chaque valeur porte son `updatedAt` : la version la plus récente gagne.
 */
export type SyncRecord =
  | { kind: 'settings'; key: string; value: UserSettings }
  | { kind: 'day'; key: string; value: DayLog }
  | { kind: 'review'; key: string; value: WeeklyReview }
  | { kind: 'assessment'; key: string; value: FaithAssessment }
  | { kind: 'doc'; key: string; value: DocumentValue };

/** Document libre (progression des 99 noms, invocations personnelles). */
export interface DocumentValue {
  name: string;
  data: unknown;
  updatedAt: string;
}

export type RecordKind = SyncRecord['kind'];

export const recordKey = {
  settings: () => 'settings',
  day: (date: string) => `day:${date}`,
  review: (weekStart: string) => `review:${weekStart}`,
  assessment: (id: string) => `assessment:${id}`,
  doc: (name: string) => `doc:${name}`,
};

export function parseRecordKey(key: string): { kind: RecordKind; id: string } | null {
  if (key === 'settings') return { kind: 'settings', id: '' };
  const i = key.indexOf(':');
  if (i < 1) return null;
  const kind = key.slice(0, i);
  const id = key.slice(i + 1);
  if (!id) return null;
  if (kind === 'day' || kind === 'review' || kind === 'assessment' || kind === 'doc') return { kind, id };
  return null;
}

export const updatedAtOf = (r: SyncRecord): string => r.value.updatedAt;
