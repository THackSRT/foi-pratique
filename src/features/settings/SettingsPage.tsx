import { Card, PageHeader } from '../../shared/ui';
import { BackupCard } from '../backup/BackupCard';
import { InstallCard } from '../install/InstallCard';
import { PrayerTimesCard } from '../prayers/components/PrayerTimesCard';
import { AccountCard } from './components/AccountCard';
import { PhaseSelector } from './components/PhaseSelector';
import { useSettings } from './useSettings';
import './settings.css';

export function SettingsPage() {
  const { settings, setPhase } = useSettings();

  return (
    <>
      <PageHeader eyebrow="Réglages" title="Ma feuille de route" />

      <Card title="Phase en cours">
        <p className="muted">
          Commence par la phase 1, même si tu pratiques déjà certains surérogatoires. Ne passe à la suivante que lorsque
          ses indicateurs sont atteints.
        </p>
        <PhaseSelector value={settings.phase} onChange={(p) => void setPhase(p)} />
      </Card>

      <BackupCard />

      <PrayerTimesCard />

      <InstallCard />

      <AccountCard />

      <Card title="À propos">
        <p>
          Les pratiques et les formules viennent du Coran et des recueils de hadiths. Le statut juridique est donné pour
          l’école malékite ; les autres écoles peuvent différer sur certains points.
        </p>
        <p className="muted">Cette application ne remplace pas un professeur qualifié.</p>
      </Card>
    </>
  );
}
