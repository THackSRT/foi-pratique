/** Invocation ajoutée à la main par la personne, pour la suivre chaque jour. */
export interface CustomDua {
  id: string;
  title: string;
  /** Texte arabe, facultatif. */
  arabic: string;
  /** Sens, prononciation ou note personnelle, facultatif. */
  note: string;
  /** Nombre de répétitions visé chaque jour (1 = simple case à cocher). */
  target: number;
  createdAt: string;
}

export const MAX_TARGET = 1000;

/** Clé de la valeur d'une invocation dans le journal du jour (les pratiques n'utilisent jamais ce préfixe). */
export const duaKey = (id: string) => `dua:${id}`;

const isStr = (v: unknown): v is string => typeof v === 'string';

/** Relit la liste enregistrée en écartant ce qui est abîmé. */
export function loadCustomDuas(raw: unknown): CustomDua[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CustomDua[] = [];
  for (const v of raw as Partial<CustomDua>[]) {
    if (!v || !isStr(v.id) || !isStr(v.title) || !v.title.trim() || seen.has(v.id)) continue;
    seen.add(v.id);
    out.push({
      id: v.id,
      title: v.title.trim(),
      arabic: isStr(v.arabic) ? v.arabic : '',
      note: isStr(v.note) ? v.note : '',
      target: normalizeTarget(v.target),
      createdAt: isStr(v.createdAt) ? v.createdAt : new Date(0).toISOString(),
    });
  }
  return out;
}

export function normalizeTarget(value: unknown): number {
  const n = typeof value === 'number' ? Math.round(value) : Number.NaN;
  return Number.isFinite(n) ? Math.min(MAX_TARGET, Math.max(1, n)) : 1;
}

export function createCustomDua(
  input: { title: string; arabic?: string; note?: string; target?: number },
  now: Date = new Date(),
  id: string = crypto.randomUUID(),
): CustomDua | null {
  const title = input.title.trim();
  if (!title) return null;
  return {
    id,
    title,
    arabic: (input.arabic ?? '').trim(),
    note: (input.note ?? '').trim(),
    target: normalizeTarget(input.target),
    createdAt: now.toISOString(),
  };
}

/** Compte du jour pour une invocation (une ancienne case cochée vaut la cible). */
export function duaCount(value: unknown, dua: CustomDua): number {
  if (value === true) return dua.target;
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(dua.target, Math.max(0, Math.floor(value))) : 0;
}

export const isDuaDone = (value: unknown, dua: CustomDua) => duaCount(value, dua) >= dua.target;
