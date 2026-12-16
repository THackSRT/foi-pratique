import { useState } from 'react';
import { PageHeader } from '../../shared/ui';
import { PrayerRemindersCard } from '../reminders/components/PrayerRemindersCard';
import { permissionState, requestPermission } from '../reminders/notifier';
import '../reminders/reminders.css';
import { PrayerTimesCard } from './components/PrayerTimesCard';

/** Horaires : lieu et méthode de calcul, et rappels à l'heure de chaque prière. */
export function PrayerTimesPage() {
  const [asked, setAsked] = useState(false);
  // Activer un rappel demande l'autorisation des notifications si elle n'a jamais été demandée.
  const onEnable = () => {
    if (!asked && permissionState() === 'default') {
      setAsked(true);
      void requestPermission();
    }
  };

  return (
    <>
      <PageHeader eyebrow="Prières" title="Horaires et rappels" subtitle="Les horaires sont calculés sur l’appareil, à partir du lieu choisi." />
      <PrayerTimesCard />
      <PrayerRemindersCard onEnable={onEnable} />
    </>
  );
}
