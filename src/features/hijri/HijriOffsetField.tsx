import { MAX_OFFSET, MIN_OFFSET } from '../../domain/hijri';
import { useHijriOffset } from './hijriOffset';

const OPTIONS = Array.from({ length: MAX_OFFSET - MIN_OFFSET + 1 }, (_, i) => MIN_OFFSET + i);

/** Réglage du décalage du calendrier hégirien. */
export function HijriOffsetField() {
  const { offset, setOffset } = useHijriOffset();
  return (
    <label className="field">
      <span className="field__label">Décalage du calendrier hégirien</span>
      <select className="field__input" value={offset} onChange={(e) => setOffset(Number(e.target.value))}>
        {OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n === 0 ? 'Aucun (calcul de La Mecque)' : `${n > 0 ? '+' : ''}${n} jour${Math.abs(n) > 1 ? 's' : ''}`}
          </option>
        ))}
      </select>
    </label>
  );
}
