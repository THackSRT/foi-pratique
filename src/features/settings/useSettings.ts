import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../../data/repositoryContext';
import type { PhaseId, UserSettings } from '../../domain/types';
import { todayKey } from '../../shared/lib/date';

const DEFAULT_SETTINGS = (): UserSettings => ({
  phase: 1,
  startedAt: todayKey(),
  updatedAt: new Date(0).toISOString(),
});

/** Réglages de l'utilisateur (phase en cours, date de début). */
export function useSettings() {
  const { repository, version } = useRepository();
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    repository.getSettings().then((s) => {
      if (!active) return;
      setSettings(s ?? DEFAULT_SETTINGS());
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [repository, version]);

  const setPhase = useCallback(
    async (phase: PhaseId) => {
      const next: UserSettings = {
        phase,
        startedAt: todayKey(),
        updatedAt: new Date().toISOString(),
      };
      setSettings(next);
      await repository.saveSettings(next);
    },
    [repository],
  );

  return { settings, loading, setPhase };
}
