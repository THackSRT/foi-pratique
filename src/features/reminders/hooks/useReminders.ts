import { useSyncExternalStore } from 'react';
import { reminderStore } from '../reminderStore';

/** Réglages des rappels de l'appareil, tenus à jour, et les actions pour les changer. */
export function useReminders() {
  const settings = useSyncExternalStore(reminderStore.subscribe, reminderStore.get, reminderStore.get);
  return {
    ...settings,
    update: reminderStore.update,
    addCustom: reminderStore.addCustom,
    removeCustom: reminderStore.removeCustom,
    setPaused: reminderStore.setPaused,
    setPrayer: reminderStore.setPrayer,
    setFasting: reminderStore.setFasting,
  };
}
