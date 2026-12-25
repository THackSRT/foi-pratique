import { Link } from 'react-router-dom';
import { Card, PageHeader } from '../../shared/ui';
import { BackupCard } from '../backup/BackupCard';
import { HijriOffsetField } from '../hijri/HijriOffsetField';
import { InstallCard } from '../install/InstallCard';
import { RiwayaCard } from '../reading/RiwayaCard';
import { ThemeCard } from '../theme/ThemeCard';

export function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Réglages" title="Réglages" />

      <Card title="Compte et synchronisation">
        <p className="muted">Connexion, synchronisation entre appareils, déconnexion et suppression du compte.</p>
        <Link to="/compte" className="button button--ghost">
          Gérer mon compte
        </Link>
      </Card>

      <ThemeCard />

      <RiwayaCard />

      <BackupCard />

      <Card title="Horaires de prière">
        <p className="muted">Lieu, méthode de calcul et rappels de prière sont dans l’application Prières.</p>
        <Link to="/prieres/horaires" className="button button--ghost">
          Régler les horaires
        </Link>
      </Card>

      <Card title="Calendrier hégirien">
        <p className="muted">
          Dates calculées selon le calendrier de La Mecque (Umm al-Qurā). Décale-les si ta mosquée commence les mois un
          jour plus tôt ou plus tard.
        </p>
        <HijriOffsetField />
      </Card>

      <InstallCard />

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
