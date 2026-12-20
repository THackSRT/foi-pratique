import { useState } from 'react';
import type { ReminderApp } from '../../domain/reminders';
import { Card, PageHeader } from '../../shared/ui';
import { CustomRemindersCard } from './components/CustomRemindersCard';
import { FastingRemindersCard } from './components/FastingRemindersCard';
import { PermissionCard } from './components/PermissionCard';
import { PrayerRemindersCard } from './components/PrayerRemindersCard';
import { ReminderRow } from './components/ReminderRow';
import { PushCard } from './push/PushCard';
import { useReminders } from './hooks/useReminders';
import { permissionState, requestPermission, type PermissionState } from './notifier';
import './reminders.css';

const GROUPS: { app: ReminderApp; title: string }[] = [
  { app: 'prieres', title: 'Prières' },
  { app: 'dua', title: 'Invocations' },
  { app: 'journal', title: 'Journal' },
  { app: 'parcours', title: 'Parcours' },
  { app: 'noms', title: '99 noms' },
];

/** Rappels de toutes les applications, regroupés par application. */
export function RemindersPage() {
  const { reminders, paused, update } = useReminders();
  const [permission, setPermission] = useState<PermissionState>(permissionState);

  const ask = async () => setPermission(await requestPermission());
  // Activer un rappel demande l'autorisation si elle n'a jamais été demandée.
  const onEnable = () => {
    if (permission === 'default') void ask();
  };

  return (
    <>
      <PageHeader
        eyebrow="Rappels"
        title="Notifications"
        subtitle="Une notification au bon moment, qui ouvre directement la bonne page."
      />

      <PermissionCard permission={permission} onAsk={() => void ask()} />
      <PushCard permission={permission} onAsk={ask} />

      <div className={paused ? 'reminders--paused' : ''} aria-disabled={paused}>
        <PrayerRemindersCard onEnable={onEnable} />
        <FastingRemindersCard onEnable={onEnable} />

        {GROUPS.map((g) => (
          <Card key={g.app} title={g.title}>
            <ul className="reminders">
              {reminders
                .filter((r) => r.app === g.app)
                .map((r) => (
                  <ReminderRow
                    key={r.id}
                    reminder={r}
                    onToggle={(enabled) => {
                      update(r.id, { enabled });
                      if (enabled) onEnable();
                    }}
                    onTime={(time) => update(r.id, { time })}
                  />
                ))}
            </ul>
          </Card>
        ))}

        <CustomRemindersCard onEnable={onEnable} />
      </div>
    </>
  );
}
