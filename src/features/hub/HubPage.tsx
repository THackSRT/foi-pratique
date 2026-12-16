import { Link } from 'react-router-dom';
import { APPS, TOOLS } from '../../app/navigation';
import { PageHeader } from '../../shared/ui';
import './hub.css';

/** Accueil de la super-app : la liste des applications disponibles. */
export function HubPage() {
  return (
    <>
      <PageHeader eyebrow="إيمان" title="Mes applications" subtitle="Choisis une application. Tu reviens ici à tout moment avec le bouton en haut à droite." />

      <ul className="hub-apps">
        {APPS.map((app) => (
          <li key={app.id}>
            <Link to={app.base} className="hub-app">
              <span className="hub-app__icon">
                <app.Icon />
              </span>
              <span className="hub-app__text">
                <strong>{app.label}</strong>
                <span>{app.description}</span>
              </span>
              <span className="hub-app__mark" lang="ar" dir="rtl" aria-hidden="true">
                {app.mark}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="hub-tools__title">Outils communs</h2>
      <ul className="hub-tools">
        {TOOLS.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="hub-tool">
              <strong>{t.label}</strong>
              <span>{t.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
