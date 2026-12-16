import { Link } from 'react-router-dom';
import { hasPlan } from '../../../domain/fasting';
import { describeReasons, upcomingPlanned } from '../../../domain/fastingPlan';
import { FASTING_REMINDER_ID } from '../../../domain/fastingReminders';
import { formatLong, todayKey } from '../../../shared/lib/date';
import { Card } from '../../../shared/ui';
import { useHijriOffset } from '../../hijri/hijriOffset';
import { useFastingDoc } from '../../jeune/fastingStores';
import { useReminders } from '../hooks/useReminders';
import { permissionState, requestPermission } from '../notifier';
import { ReminderRow } from './ReminderRow';

/**
 * Rappel la veille au soir des jeûnes choisis dans « Mes jeûnes ».
 * Sans `onEnable`, l'autorisation des notifications est demandée ici.
 */
export function FastingRemindersCard({ onEnable }: { onEnable?(): void }) {
  const { fasting, setFasting } = useReminders();
  const { doc } = useFastingDoc();
  const { offset } = useHijriOffset();
  const planned = hasPlan(doc.plan);
  const next = planned ? upcomingPlanned(todayKey(), doc.plan, offset, 1)[0] : undefined;

  const enable = () => {
    if (onEnable) onEnable();
    else if (permissionState() === 'default') void requestPermission();
  };

  return (
    <Card title="Jeûne">
      {!planned ? (
        <p className="notice">
          Choisis d’abord les jeûnes que tu veux faire dans <Link to="/jeune/suivi">Jeûne · Suivi</Link> : le rappel
          arrive la veille au soir de chacun.
        </p>
      ) : (
        <ul className="reminders">
          <ReminderRow
            reminder={{
              id: FASTING_REMINDER_ID,
              title: 'Jeûne demain',
              body: next
                ? `La veille au soir de chaque jeûne choisi. Prochain : ${formatLong(next.date).toLowerCase()} (${describeReasons(next.reasons)}).`
                : 'La veille au soir de chaque jeûne choisi.',
              time: fasting.time,
              enabled: fasting.enabled,
              path: '/jeune',
              app: 'jeune',
            }}
            onToggle={(enabled) => {
              setFasting({ ...fasting, enabled });
              if (enabled) enable();
            }}
            onTime={(time) => setFasting({ ...fasting, time })}
          />
        </ul>
      )}
    </Card>
  );
}
