import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRACTICES } from '../../../content/practices';
import { prayerPatch, stepKey, type PrayerId } from '../../../domain/prayers';
import { trackProgress } from '../../../domain/progress';
import type { PracticeValue, TrackId } from '../../../domain/types';
import { todayKey } from '../../../shared/lib/date';
import { useSettings } from '../../settings/useSettings';
import { useDayLog } from '../../tracking/hooks/useDayLog';

/** Journée d'une application de suivi : date affichée, journal, phase et avancement. */
export function useTrackDay(track: TrackId) {
  // « ?date=AAAA-MM-JJ » ouvre un jour passé (lien depuis le calendrier).
  const [params] = useSearchParams();
  const asked = params.get('date');
  const [date, setDate] = useState(() =>
    asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked <= todayKey() ? asked : todayKey(),
  );
  const { settings } = useSettings();
  const { log, setValue, setValues, setNote } = useDayLog(date);
  const progress = trackProgress(PRACTICES, track, settings.phase, date, log);

  /** Coche une étape de prière en tenant à jour les pratiques qui en dépendent. */
  const setStep = useCallback(
    (prayer: PrayerId, step: string, done: boolean) => setValues(prayerPatch(log.values, { [stepKey(prayer, step)]: done })),
    [log.values, setValues],
  );

  const setPractice = useCallback((id: string, value: PracticeValue) => setValue(id, value), [setValue]);

  return { date, setDate, log, phase: settings.phase, progress, setPractice, setValues, setStep, setNote };
}
