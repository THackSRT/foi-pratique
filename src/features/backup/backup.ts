/**
 * Sauvegarde et restauration de toutes les données de l'application dans un
 * fichier JSON : journal des jours et des prières, bilans, auto-évaluations,
 * réglages, rappels et horaires.
 */

/** Préfixes des clés de l'application dans le stockage du navigateur. */
const PREFIXES = ['foi-app:', 'foi-pratique:'];
/** Clés techniques qui n'ont rien à faire dans une sauvegarde. */
const EXCLUDED = ['foi-pratique:chunk-reload', 'foi-pratique:last-backup'];
const LAST_BACKUP_KEY = 'foi-pratique:last-backup';

export const BACKUP_FORMAT = 'foi-pratique-sauvegarde';
export const BACKUP_VERSION = 1;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: string;
  entries: Record<string, string>;
}

/** Stockage minimal, compatible avec `localStorage`. */
export interface KeyValueStore {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const isAppKey = (key: string) => PREFIXES.some((p) => key.startsWith(p)) && !EXCLUDED.includes(key);

export function createBackup(store: KeyValueStore, now = new Date()): Backup {
  const entries: Record<string, string> = {};
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key && isAppKey(key)) entries[key] = store.getItem(key) ?? '';
  }
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, createdAt: now.toISOString(), entries };
}

export class BackupError extends Error {}

/** Lit un fichier de sauvegarde et vérifie qu'il vient bien de l'application. */
export function parseBackup(text: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError('Ce fichier n’est pas une sauvegarde lisible.');
  }
  const b = data as Partial<Backup>;
  if (b?.format !== BACKUP_FORMAT || typeof b.entries !== 'object' || b.entries === null) {
    throw new BackupError('Ce fichier n’est pas une sauvegarde de Foi & pratique.');
  }
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) {
    throw new BackupError('Cette sauvegarde vient d’une version plus récente : mets d’abord l’application à jour.');
  }
  const entries: Record<string, string> = {};
  for (const [key, value] of Object.entries(b.entries)) {
    if (isAppKey(key) && typeof value === 'string') entries[key] = value;
  }
  return { format: BACKUP_FORMAT, version: b.version, createdAt: String(b.createdAt ?? ''), entries };
}

interface Stamped {
  updatedAt?: string;
}

type Records = Record<string, Stamped>;

interface RepositoryState {
  settings?: Stamped | null;
  dayLogs?: Records;
  reviews?: Records;
  assessments?: Records;
}

const newer = <T extends Stamped>(a: T | null | undefined, b: T | null | undefined): T | null | undefined => {
  if (!a) return b;
  if (!b) return a;
  return (b.updatedAt ?? '') > (a.updatedAt ?? '') ? b : a;
};

function mergeRecords(current: Records = {}, incoming: Records = {}): Records {
  const out: Records = { ...current };
  for (const [id, record] of Object.entries(incoming)) out[id] = newer(out[id], record) as Stamped;
  return out;
}

/** Fusionne deux états du journal : pour chaque jour, bilan ou évaluation, la version la plus récente gagne. */
export function mergeRepositoryState(currentRaw: string | null, incomingRaw: string): string {
  let current: RepositoryState;
  let incoming: RepositoryState;
  try {
    incoming = JSON.parse(incomingRaw) as RepositoryState;
  } catch {
    return currentRaw ?? incomingRaw;
  }
  try {
    current = currentRaw ? (JSON.parse(currentRaw) as RepositoryState) : {};
  } catch {
    current = {};
  }
  return JSON.stringify({
    ...current,
    ...incoming,
    settings: newer(current.settings, incoming.settings) ?? null,
    dayLogs: mergeRecords(current.dayLogs, incoming.dayLogs),
    reviews: mergeRecords(current.reviews, incoming.reviews),
    assessments: mergeRecords(current.assessments, incoming.assessments),
  });
}

/**
 * Remet les données de la sauvegarde. Le journal est fusionné avec celui de
 * l'appareil (rien de plus récent n'est perdu) ; les réglages de l'appareil
 * (rappels, horaires) sont remplacés par ceux de la sauvegarde.
 */
export function restoreBackup(store: KeyValueStore, backup: Backup): number {
  const keys = Object.keys(backup.entries);
  for (const key of keys) {
    const value = backup.entries[key];
    store.setItem(key, key.startsWith('foi-app:') ? mergeRepositoryState(store.getItem(key), value) : value);
  }
  return keys.length;
}

/** Nombre de jours renseignés dans une sauvegarde (pour l'afficher avant de restaurer). */
export function countDays(backup: Backup): number {
  let days = 0;
  for (const [key, value] of Object.entries(backup.entries)) {
    if (!key.startsWith('foi-app:')) continue;
    try {
      const state = JSON.parse(value) as { dayLogs?: Record<string, unknown> };
      days += Object.keys(state.dayLogs ?? {}).length;
    } catch {
      // Valeur illisible : ignorée dans le décompte.
    }
  }
  return days;
}

export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `foi-pratique-sauvegarde-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

export function lastBackupDate(store: Pick<KeyValueStore, 'getItem'>): Date | null {
  const raw = store.getItem(LAST_BACKUP_KEY);
  const d = raw ? new Date(raw) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
}

export function markBackupDone(store: Pick<KeyValueStore, 'setItem'>, now = new Date()) {
  store.setItem(LAST_BACKUP_KEY, now.toISOString());
}
