import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dueReminders, msUntilNext } from '../../../domain/reminders';
import { todayKey } from '../../../shared/lib/date';
import { showNotification } from '../notifier';
import { reminderStore } from '../reminderStore';
import { useReminders } from './useReminders';

/** Au-delà, on revérifie quand même : les minuteurs longs dérivent en arrière-plan. */
const MAX_WAIT_MS = 5 * 60 * 1000;

/**
 * Programme les rappels tant que l'application est ouverte (au premier plan ou
 * en arrière-plan). Un rappel n'est montré qu'une fois par jour, même avec
 * plusieurs onglets.
 */
export function useReminderScheduler() {
  const { reminders } = useReminders();
  const navigate = useNavigate();

  useEffect(() => {
    let timer: number | undefined;

    const check = () => {
      const now = new Date();
      const today = todayKey(now);
      for (const r of dueReminders(reminders, reminderStore.lastShown(), now, today)) {
        reminderStore.markShown(r.id, today);
        void showNotification({ tag: r.id, title: r.title, body: r.body, path: r.path }, (path) => navigate(path));
      }
      const wait = msUntilNext(reminders, new Date());
      if (wait !== null) timer = window.setTimeout(check, Math.min(wait + 500, MAX_WAIT_MS));
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        window.clearTimeout(timer);
        check();
      }
    };

    check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reminders, navigate]);
}
