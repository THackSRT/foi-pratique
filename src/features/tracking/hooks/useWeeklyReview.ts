import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../../../data/repositoryContext';
import type { WeeklyReview } from '../../../domain/types';

const empty = (weekStart: string): WeeklyReview => ({
  weekStart,
  stable: '',
  fragile: '',
  repair: '',
  updatedAt: new Date(0).toISOString(),
});

/** Bilan d'une semaine (identifiée par son lundi). */
export function useWeeklyReview(weekStart: string) {
  const { repository, version } = useRepository();
  const [review, setReview] = useState<WeeklyReview>(() => empty(weekStart));

  useEffect(() => {
    let active = true;
    repository.getWeeklyReview(weekStart).then((r) => {
      if (active) setReview(r ?? empty(weekStart));
    });
    return () => {
      active = false;
    };
  }, [repository, version, weekStart]);

  const save = useCallback(
    async (fields: Pick<WeeklyReview, 'stable' | 'fragile' | 'repair'>) => {
      const next = { ...review, ...fields, updatedAt: new Date().toISOString() };
      setReview(next);
      await repository.saveWeeklyReview(next);
    },
    [repository, review],
  );

  return { review, save };
}
