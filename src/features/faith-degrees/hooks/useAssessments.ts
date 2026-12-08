import { useCallback, useEffect, useRef, useState } from 'react';
import { useRepository } from '../../../data/repositoryContext';
import type { BranchRating, FaithAssessment } from '../../../domain/faithTypes';
import { todayKey } from '../../../shared/lib/date';

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const createAssessment = (): FaithAssessment => ({
  id: newId(),
  date: todayKey(),
  ratings: {},
  completed: false,
  updatedAt: new Date().toISOString(),
});

/**
 * Évaluations « Mon degré de foi » : la dernière évaluation non terminée est le
 * brouillon en cours ; les évaluations terminées forment l'historique.
 */
export function useAssessments() {
  const { repository, version } = useRepository();
  const [list, setList] = useState<FaithAssessment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const listRef = useRef(list);

  useEffect(() => {
    let active = true;
    repository.listAssessments().then((items) => {
      if (!active) return;
      listRef.current = items;
      setList(items);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [repository, version]);

  const upsert = useCallback(
    (assessment: FaithAssessment) => {
      const next = [...listRef.current.filter((a) => a.id !== assessment.id), assessment].sort(
        (a, b) => a.date.localeCompare(b.date) || a.updatedAt.localeCompare(b.updatedAt),
      );
      listRef.current = next;
      setList(next);
      void repository.saveAssessment(assessment);
    },
    [repository],
  );

  const draft = [...list].reverse().find((a) => !a.completed) ?? null;
  const completed = list.filter((a) => a.completed);

  const start = useCallback(() => upsert(createAssessment()), [upsert]);

  const rate = useCallback(
    (branch: number, rating: BranchRating) => {
      const current = [...listRef.current].reverse().find((a) => !a.completed) ?? createAssessment();
      upsert({
        ...current,
        ratings: { ...current.ratings, [branch]: rating },
        updatedAt: new Date().toISOString(),
      });
    },
    [upsert],
  );

  const finish = useCallback(() => {
    const current = [...listRef.current].reverse().find((a) => !a.completed);
    if (current) upsert({ ...current, completed: true, date: todayKey(), updatedAt: new Date().toISOString() });
  }, [upsert]);

  return { loaded, draft, completed, start, rate, finish };
}
