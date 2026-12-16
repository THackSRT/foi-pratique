import { PRACTICES } from '../../../content/practices';
import { PRAYER_PRACTICE_IDS } from '../../../domain/prayers';
import { practicesOfTrack } from '../../../domain/progress';
import type { DayLog, PhaseId, PracticeValue, TrackId } from '../../../domain/types';
import { weekday } from '../../../shared/lib/date';
import { Card } from '../../../shared/ui';
import { PracticeItem } from '../../tracking/components/PracticeItem';

interface Props {
  track: TrackId;
  phase: PhaseId;
  date: string;
  log: DayLog;
  onChange(practiceId: string, value: PracticeValue): void;
  /** Titre de la carte des pratiques de la phase. */
  title?: string;
  /** Ne garder que ces pratiques, ou les écarter (elles ont leur place ailleurs dans l'application). */
  only?: string[];
  exclude?: string[];
}

/**
 * Pratiques de la feuille de route rattachées à une application : celles de la
 * phase en cours, puis celles des phases suivantes (on peut déjà les noter, elles
 * ne comptent dans le score qu'une fois leur phase atteinte).
 * Les pratiques déduites des prières (sunan, witr, formules) ont leurs propres cases.
 */
export function TrackPractices({ track, phase, date, log, onChange, title = 'Dans ta phase', only, exclude }: Props) {
  const day = weekday(date);
  const all = practicesOfTrack(PRACTICES, track).filter(
    (p) =>
      !PRAYER_PRACTICE_IDS.includes(p.id) &&
      (!only || only.includes(p.id)) &&
      !exclude?.includes(p.id) &&
      (!p.weekdays || p.weekdays.includes(day)),
  );
  const now = all.filter((p) => p.phase <= phase);
  const later = all.filter((p) => p.phase > phase);

  return (
    <>
      {now.length > 0 && (
        <Card title={title}>
          <ul className="practice-list">
            {now.map((p) => (
              <PracticeItem key={p.id} practice={p} value={log.values[p.id]} onChange={(v) => onChange(p.id, v)} />
            ))}
          </ul>
        </Card>
      )}
      {later.length > 0 && (
        <Card title="Plus tard dans ton parcours" className="track-later">
          <p className="muted">Tu peux déjà les noter ; elles compteront quand tu atteindras leur phase.</p>
          <ul className="practice-list">
            {later.map((p) => (
              <PracticeItem
                key={p.id}
                practice={{ ...p, reference: `Phase ${p.phase}${p.reference ? ` · ${p.reference}` : ''}` }}
                value={log.values[p.id]}
                onChange={(v) => onChange(p.id, v)}
              />
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
