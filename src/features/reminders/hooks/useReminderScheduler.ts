import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { computeTimes } from '../../../domain/prayerTimes';
import { dueReminders, msUntilNext, prayerReminders, type Reminder } from '../../../domain/reminders';
import { todayKey } from '../../../shared/lib/date';
import { usePrayerSettings } from '../../prayers/hooks/usePrayerSettings';
import { showNotification } from '../notifier';
import { PRAYER_NAMES } from '../prayerNames';
import { reminderStore } from '../reminderStore';
import { useReminders } from './useReminders';

/** Au-delà, on revérifie quand même : les minuteurs longs dérivent en arrière-plan. */
const MAX_WAIT_MS = 5 * 60 * 1000;

/**
 * Programme les rappels tant que l'application est ouverte (au premier plan ou
 * en arrière-plan). Un rappel n'est montré qu'une fois par jour, même avec
 * plusieurs onglets. Les rappels de prière sont recalculés à chaque passage :
 * leurs heures changent chaque jour.
 */
export function useReminderScheduler() {
  const { reminders, paused, prayer } = useReminders();
  const { settings: place } = usePrayerSettings();
  const navigate = useNavigate();

  useEffect(() => {
    if (paused) return;
    let timer: number | undefined;

    const all = (now: Date): Reminder[] => [
      ...reminders,
      ...prayerReminders(computeTimes(place, now), prayer, PRAYER_NAMES),
    ];

    const check = () => {
      const now = new Date();
      const today = todayKey(now);
      const list = all(now);
      for (const r of dueReminders(list, reminderStore.lastShown(), now, today)) {
        reminderStore.markShown(r.id, today);
        void showNotification({ tag: r.id, title: r.title, body: r.body, path: r.path }, (path) => navigate(path));
      }
      const wait = msUntilNext(list, new Date());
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
  }, [reminders, paused, prayer, place, navigate]);
}
