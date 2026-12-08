import { Card } from '../../shared/ui';
import { useInstallPrompt } from './useInstallPrompt';

/** Carte « Installer l'application » : bouton direct, ou instructions selon l'appareil. */
export function InstallCard() {
  const { installed, canPrompt, ios, install } = useInstallPrompt();

  if (installed) {
    return (
      <Card title="Application installée">
        <p>L’application est installée sur cet appareil et fonctionne aussi hors ligne.</p>
      </Card>
    );
  }

  return (
    <Card title="Installer l’application">
      <p>
        Installe « Foi &amp; pratique » sur ton téléphone ou ton ordinateur : elle s’ouvre comme une application, depuis
        l’écran d’accueil, et fonctionne hors ligne.
      </p>
      {canPrompt ? (
        <button className="button" type="button" onClick={() => void install()}>
          Installer
        </button>
      ) : ios ? (
        <p className="muted">
          Sur iPhone ou iPad : ouvre le site dans Safari, touche le bouton Partager, puis « Sur l’écran d’accueil ».
        </p>
      ) : (
        <p className="muted">
          Sur Android (Chrome) : menu ⋮ puis « Installer l’application ». Sur ordinateur (Chrome, Edge) : icône
          d’installation dans la barre d’adresse. Si rien n’apparaît, ouvre le site depuis son adresse publique.
        </p>
      )}
    </Card>
  );
}
