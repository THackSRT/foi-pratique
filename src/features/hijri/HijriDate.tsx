import { formatHijri, hijriOf } from '../../domain/hijri';
import { useHijriOffset } from './hijriOffset';

/** Date hégirienne d'une date civile, décalage de l'appareil compris ; rien si le navigateur ne sait pas la calculer. */
export function HijriDate({ date, className }: { date: string; className?: string }) {
  const { offset } = useHijriOffset();
  const h = hijriOf(date, offset);
  if (!h) return null;
  return <span className={className}>{formatHijri(h)}</span>;
}
