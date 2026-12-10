import timings from '../../content/nameTimings.json';

/** Instant de début (en secondes) de chaque nom dans la piste continue, dans l'ordre 1 à 99. */
export const STARTS = timings.starts as number[];

/** Nom prononcé à l'instant t : le dernier dont le début est atteint (aucun pendant l'introduction). */
export function activeNameAt(time: number, starts: readonly number[] = STARTS): number | null {
  if (time < starts[0]) return null;
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (starts[mid] <= time) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}
