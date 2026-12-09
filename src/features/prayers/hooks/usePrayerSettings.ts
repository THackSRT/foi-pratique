import { useCallback, useSyncExternalStore } from 'react';
import type { PrayerTimeSettings } from '../../../domain/prayerTimes';
import { prayerSettingsStore } from '../prayerSettingsStore';

export function usePrayerSettings() {
  const settings = useSyncExternalStore(prayerSettingsStore.subscribe, prayerSettingsStore.get, prayerSettingsStore.get);
  const update = useCallback(
    (patch: Partial<PrayerTimeSettings>) => prayerSettingsStore.set({ ...prayerSettingsStore.get(), ...patch }),
    [],
  );
  return { settings, update };
}
