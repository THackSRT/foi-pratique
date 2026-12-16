import { Link, Outlet, useLocation } from 'react-router-dom';
import { useReminderScheduler } from '../../features/reminders/hooks/useReminderScheduler';
import { appOf } from '../navigation';
import { BottomNav } from './BottomNav';
import { SectionNav } from './SectionNav';
import { useScrollToTop } from './useScrollToTop';
import { AppsIcon, SettingsIcon } from './NavIcons';
import './layout.css';

export function AppLayout() {
  useReminderScheduler();
  useScrollToTop();
  const { pathname } = useLocation();
  const app = appOf(pathname);
  const onHub = pathname === '/';

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="topbar__brand" aria-label={app ? `${app.label} : retour aux applications` : 'Foi & pratique : accueil'}>
          <span className="topbar__mark" lang="ar" dir="rtl">
            إيمان
          </span>
          {app ? app.label : 'Foi & pratique'}
        </Link>
        <div className="topbar__actions">
          {!onHub && (
            <Link to="/" className="topbar__icon" aria-label="Toutes les applications">
              <AppsIcon />
            </Link>
          )}
          <Link to="/reglages" className="topbar__icon" aria-label="Réglages">
            <SettingsIcon />
          </Link>
        </div>
      </header>
      <main className={`app__main ${app ? '' : 'app__main--plain'}`}>
        <SectionNav />
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
