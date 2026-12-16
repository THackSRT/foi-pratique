import { useCallback, useEffect, useRef, useState } from 'react';
import { useRepository } from '../../../data/repositoryContext';
import type { DayLog, PracticeValue } from '../../../domain/types';

const SAVE_DELAY_MS = 400;

const emptyLog = (date: string): DayLog => ({
  date,
  values: {},
  note: '',
  updatedAt: new Date(0).toISOString(),
});

/** Journal d'une journée, avec mise à jour optimiste et enregistrement différé. */
export function useDayLog(date: string) {
  const { repository, version } = useRepository();
  const [log, setLog] = useState<DayLog>(() => emptyLog(date));
  const latest = useRef<DayLog>(log);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    repository.getDayLog(date).then((l) => {
      // Saisie en attente d'enregistrement : elle est plus récente que ce qui est relu.
      if (!active || timer.current) return;
      const next = l ?? emptyLog(date);
      latest.current = next;
      setLog(next);
    });
    return () => {
      active = false;
    };
  }, [repository, version, date]);

  // Regroupe les modifications rapides (frappe de la note) en une seule écriture.
  const persist = useCallback(
    (next: DayLog) => {
      latest.current = next;
      setLog(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        void repository.saveDayLog(next);
      }, SAVE_DELAY_MS);
    },
    [repository],
  );

  // Page fermée, rechargée (mise à jour) ou mise en arrière-plan : on enregistre tout de suite.
  useEffect(() => {
    const flush = () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
        void repository.saveDayLog(latest.current);
      }
    };
    const onVisibility = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [repository]);

  // À la sortie (ou au changement de jour), on enregistre ce qui reste en attente.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
        void repository.saveDayLog(latest.current);
      }
    },
    [repository, date],
  );

  const setValue = useCallback(
    (practiceId: string, value: PracticeValue) => {
      const current = latest.current;
      persist({ ...current, values: { ...current.values, [practiceId]: value }, updatedAt: new Date().toISOString() });
    },
    [persist],
  );

  /** Plusieurs valeurs d'un coup (une prière et les pratiques qui en découlent). */
  const setValues = useCallback(
    (patch: Record<string, PracticeValue>) => {
      const current = latest.current;
      persist({ ...current, values: { ...current.values, ...patch }, updatedAt: new Date().toISOString() });
    },
    [persist],
  );

  const setNote = useCallback(
    (note: string) => persist({ ...latest.current, note, updatedAt: new Date().toISOString() }),
    [persist],
  );

  // Tant que le chargement n'est pas terminé, `log` peut appartenir à un autre jour.
  return { log: log.date === date ? log : emptyLog(date), setValue, setValues, setNote };
}
