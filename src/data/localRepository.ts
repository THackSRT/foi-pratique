import type { FaithAssessment } from '../domain/faithTypes';
import type { DayLog, UserSettings, WeeklyReview } from '../domain/types';
import type { ProgressRepository } from './repository';
import { parseRecordKey, recordKey, type SyncRecord } from './syncRecords';

/** Stockage clé-valeur minimal, compatible avec `window.localStorage`. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface LocalState {
  settings: UserSettings | null;
  dayLogs: Record<string, DayLog>;
  reviews: Record<string, WeeklyReview>;
  assessments: Record<string, FaithAssessment>;
}

const EMPTY: LocalState = { settings: null, dayLogs: {}, reviews: {}, assessments: {} };

/** Mémoire de secours quand le stockage du navigateur est indisponible. */
class MemoryStore implements KeyValueStore {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

export function defaultStore(): KeyValueStore {
  try {
    const probe = '__foi_probe__';
    window.localStorage.setItem(probe, '1');
    return window.localStorage;
  } catch {
    return new MemoryStore();
  }
}

/** Dépôt local : un espace de noms par utilisateur (ou « invite »). */
export class LocalRepository implements ProgressRepository {
  private readonly key: string;
  private readonly store: KeyValueStore;

  constructor(namespace = 'invite', store: KeyValueStore = defaultStore()) {
    this.key = `foi-app:v1:${namespace}`;
    this.store = store;
  }

  private read(): LocalState {
    try {
      const raw = this.store.getItem(this.key);
      return raw ? { ...EMPTY, ...(JSON.parse(raw) as LocalState) } : { ...EMPTY };
    } catch {
      return { ...EMPTY };
    }
  }

  private write(state: LocalState): void {
    try {
      this.store.setItem(this.key, JSON.stringify(state));
    } catch {
      // Quota dépassé ou stockage indisponible : on ignore, la synchronisation prendra le relais.
    }
  }

  async getSettings() {
    return this.read().settings;
  }

  async saveSettings(settings: UserSettings) {
    const state = this.read();
    this.write({ ...state, settings });
  }

  async getDayLog(date: string) {
    return this.read().dayLogs[date] ?? null;
  }

  async listDayLogs(from: string, to: string) {
    return Object.values(this.read().dayLogs)
      .filter((l) => l.date >= from && l.date <= to)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async saveDayLog(log: DayLog) {
    const state = this.read();
    this.write({ ...state, dayLogs: { ...state.dayLogs, [log.date]: log } });
  }

  async getWeeklyReview(weekStart: string) {
    return this.read().reviews[weekStart] ?? null;
  }

  async saveWeeklyReview(review: WeeklyReview) {
    const state = this.read();
    this.write({ ...state, reviews: { ...state.reviews, [review.weekStart]: review } });
  }

  async listAssessments() {
    return Object.values(this.read().assessments).sort(
      (a, b) => a.date.localeCompare(b.date) || a.updatedAt.localeCompare(b.updatedAt),
    );
  }

  async saveAssessment(assessment: FaithAssessment) {
    const state = this.read();
    this.write({ ...state, assessments: { ...state.assessments, [assessment.id]: assessment } });
  }

  // ---------- Accès par enregistrement, pour la synchronisation ----------

  /** Clés de tous les enregistrements présents (« day:2026-12-08 », « settings »…). */
  recordKeys(): string[] {
    const state = this.read();
    return [
      ...(state.settings ? [recordKey.settings()] : []),
      ...Object.keys(state.dayLogs).map(recordKey.day),
      ...Object.keys(state.reviews).map(recordKey.review),
      ...Object.keys(state.assessments).map(recordKey.assessment),
    ];
  }

  getRecord(key: string): SyncRecord | null {
    const parsed = parseRecordKey(key);
    if (!parsed) return null;
    const state = this.read();
    switch (parsed.kind) {
      case 'settings':
        return state.settings ? { kind: 'settings', key, value: state.settings } : null;
      case 'day':
        return state.dayLogs[parsed.id] ? { kind: 'day', key, value: state.dayLogs[parsed.id] } : null;
      case 'review':
        return state.reviews[parsed.id] ? { kind: 'review', key, value: state.reviews[parsed.id] } : null;
      case 'assessment':
        return state.assessments[parsed.id] ? { kind: 'assessment', key, value: state.assessments[parsed.id] } : null;
      default:
        return null;
    }
  }

  putRecord(record: SyncRecord): void {
    switch (record.kind) {
      case 'settings':
        void this.saveSettings(record.value);
        break;
      case 'day':
        void this.saveDayLog(record.value);
        break;
      case 'review':
        void this.saveWeeklyReview(record.value);
        break;
      case 'assessment':
        void this.saveAssessment(record.value);
        break;
    }
  }

  isEmpty(): boolean {
    return this.recordKeys().length === 0;
  }

  /** Efface toutes les données de cet espace sur l'appareil. */
  clear(): void {
    try {
      this.store.removeItem(this.key);
    } catch {
      // rien à effacer
    }
  }
}
