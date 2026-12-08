import type { DayLog, Practice, PracticeValue } from '../../../domain/types';
import { Card } from '../../../shared/ui';
import { PracticeItem } from './PracticeItem';

const MOMENT_LABELS: Record<Practice['moment'], string> = {
  fajr: 'À l’aube',
  jour: 'Dans la journée',
  soir: 'Le soir et la nuit',
  semaine: 'Cette semaine',
};

const ORDER: Practice['moment'][] = ['fajr', 'jour', 'soir', 'semaine'];

interface Props {
  practices: Practice[];
  log: DayLog;
  onChange(practiceId: string, value: PracticeValue): void;
}

/** Grille du jour regroupée par moment. */
export function PracticeGroups({ practices, log, onChange }: Props) {
  return (
    <>
      {ORDER.map((moment) => {
        const items = practices.filter((p) => p.moment === moment);
        if (items.length === 0) return null;
        return (
          <Card key={moment} title={MOMENT_LABELS[moment]}>
            <ul className="practice-list">
              {items.map((p) => (
                <PracticeItem key={p.id} practice={p} value={log.values[p.id]} onChange={(v) => onChange(p.id, v)} />
              ))}
            </ul>
          </Card>
        );
      })}
    </>
  );
}
