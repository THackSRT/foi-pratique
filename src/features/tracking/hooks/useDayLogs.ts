import { useEffect, useState } from 'react';
import { useRepository } from '../../../data/repositoryContext';
import type { DayLog } from '../../../domain/types';
import { indexByDate } from '../../../domain/progress';

interface Loaded {
  key: string;
  logs: Map<string, DayLog>;
}

/** Journaux d'une plage de dates, indexés par date. */
export function useDayLogs(from: string, to: string) {
  const { repository, version } = useRepository();
  const key = `${version}:${from}:${to}`;
  const [loaded, setLoaded] = useState<Loaded>({ key: '', logs: new Map() });

  useEffect(() => {
    let active = true;
    repository.listDayLogs(from, to).then((list) => {
      if (active) setLoaded({ key, logs: indexByDate(list) });
    });
    return () => {
      active = false;
    };
  }, [repository, key, from, to]);

  return { logs: loaded.logs, loading: loaded.key !== key };
}
