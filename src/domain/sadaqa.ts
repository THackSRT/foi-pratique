import type { DayLog, PracticeValue } from './types';

/** Formes d'aumône notées dans l'application Aumône (rangées dans le journal du jour). */
export const SADAQA_KINDS: { id: string; label: string; reference: string }[] = [
  { id: 'argent', label: 'Don d’argent', reference: 'Coran 2:261 ; Muslim 2588' },
  { id: 'repas', label: 'Nourriture ou repas offert', reference: 'Bukhārī 12' },
  { id: 'aide', label: 'Aide ou service rendu', reference: 'Bukhārī 2989 ; Muslim 1009' },
  { id: 'parente', label: 'Lien de parenté entretenu', reference: 'Bukhārī 5986 ; Muslim 2557' },
  { id: 'parole', label: 'Bonne parole ou sourire', reference: 'Bukhārī 2989 ; Tirmidhī 1956' },
];

export const sadaqaKey = (kind: string) => `sadaqa.${kind}`;
export const AMOUNT_KEY = 'sadaqa.montant';
export const MAX_AMOUNT = 1_000_000_000;

/** Ce qui a été donné un jour donné. */
export function sadaqaOf(values: Readonly<Record<string, PracticeValue>>): { kinds: string[]; amount: number } {
  const kinds = SADAQA_KINDS.filter((k) => values[sadaqaKey(k.id)] === true).map((k) => k.id);
  const raw = values[AMOUNT_KEY];
  const amount = typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : 0;
  return { kinds, amount };
}

/** Montant saisi, borné et arrondi au centime ; 0 si vide ou invalide. */
export function parseAmount(text: string): number {
  const n = Number(text.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_AMOUNT, Math.round(n * 100) / 100);
}

export interface SadaqaMonth {
  /** « 2026-12 ». */
  month: string;
  /** Jours où au moins une aumône est notée. */
  days: number;
  amount: number;
  byKind: Record<string, number>;
}

/** Récapitulatif par mois, du plus récent au plus ancien ; les mois sans aumône sont omis. */
export function sadaqaByMonth(logs: Iterable<DayLog>): SadaqaMonth[] {
  const months = new Map<string, SadaqaMonth>();
  for (const log of logs) {
    const { kinds, amount } = sadaqaOf(log.values);
    if (kinds.length === 0 && amount === 0) continue;
    const key = log.date.slice(0, 7);
    const m = months.get(key) ?? { month: key, days: 0, amount: 0, byKind: {} };
    m.days += 1;
    m.amount += amount;
    for (const k of kinds) m.byKind[k] = (m.byKind[k] ?? 0) + 1;
    months.set(key, m);
  }
  return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
}
