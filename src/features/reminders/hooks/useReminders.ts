import { useSyncExternalStore } from 'react';
import { reminderStore } from '../reminderStore';

export function useReminders() {
  const reminders = useSyncExternalStore(reminderStore.subscribe, reminderStore.get, reminderStore.get);
  return { reminders, update: reminderStore.update };
}
