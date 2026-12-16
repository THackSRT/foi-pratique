import { Link } from 'react-router-dom';
import { APPS, TOOLS, type NavApp } from '../../app/navigation';
import { getPhase } from '../../content/phases';
import { eventOf, fastingDay, formatHijri, hijriOf } from '../../domain/hijri';
import { formatLong, todayKey, weekday } from '../../shared/lib/date';
import { PageHeader } from '../../shared/ui';
import { useHijriOffset } from '../hijri/hijriOffset';
import { useSettings } from '../settings/useSettings';
import './hub.css';

function AppCard({ app, subtitle, featured = false }: { app: NavApp; subtitle?: string; featured?: boolean }) {
  return (
    <Link to={app.base} className={`hub-app ${featured ? 'hub-app--featured' : ''}`}>
      <span className="hub-app__icon">
        <app.Icon />
      </span>
      <span className="hub-app__text">
        <strong>{app.label}</strong>
        {subtitle && <span className="hub-app__phase">{subtitle}</span>}
        <span>{app.description}</span>
      </span>
      <span className="hub-app__mark" lang="ar" dir="rtl" aria-hidden="true">
        {app.mark}
      </span>
    </Link>
  );
}

/** Accueil de la super-app : le parcours et ses applications de suivi, puis les applications pour apprendre. */
export function HubPage() {
  const { settings } = useSettings();
  const phase = getPhase(settings.phase);
  const parcours = APPS.find((a) => a.id === 'parcours')!;
  const tracking = APPS.filter((a) => a.group === 'parcours' && a.id !== 'parcours');
  const daily = APPS.filter((a) => a.group === 'quotidien');
  const learning = APPS.filter((a) => a.group === 'apprendre');
  const { offset } = useHijriOffset();
  const today = todayKey();
  const hijri = hijriOf(today, offset);
  const event = eventOf(hijri);
  const fasting = fastingDay(hijri, weekday(today));
  const note = event?.label ?? (fasting.status !== 'ordinaire' ? fasting.reasons[0]?.label : undefined);

  return (
    <>
      <PageHeader eyebrow="إيمان" title="Mes applications" subtitle="Tu reviens ici à tout moment avec le bouton en haut à droite." />

      <Link to="/calendrier" className="hub-today">
        <span className="hub-today__date">
          {formatLong(today)}
          {hijri && <strong>{formatHijri(hijri)}</strong>}
        </span>
        {note && <span className="hub-today__note">{note}</span>}
      </Link>

      <section aria-labelledby="hub-parcours">
        <h2 id="hub-parcours" className="hub-group__title">
          Mon parcours
        </h2>
        <AppCard app={parcours} subtitle={`Phase ${phase.id} · ${phase.title}`} featured />
        <p className="hub-group__hint muted">
          Ta phase décide de ce qui est à faire dans chacune de ces applications.
        </p>
        <ul className="hub-apps hub-apps--grid">
          {tracking.map((app) => (
            <li key={app.id}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="hub-quotidien">
        <h2 id="hub-quotidien" className="hub-group__title">
          Au quotidien
        </h2>
        <ul className="hub-apps hub-apps--grid">
          {daily.map((app) => (
            <li key={app.id}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="hub-apprendre">
        <h2 id="hub-apprendre" className="hub-group__title">
          Apprendre
        </h2>
        <ul className="hub-apps hub-apps--grid">
          {learning.map((app) => (
            <li key={app.id}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      </section>

      <h2 className="hub-group__title">Outils communs</h2>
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
