import { Link, Outlet } from 'react-router-dom';
import { useReminderScheduler } from '../../features/reminders/hooks/useReminderScheduler';
import { BottomNav } from './BottomNav';
import { SectionNav } from './SectionNav';
import { useScrollToTop } from './useScrollToTop';
import { SettingsIcon } from './NavIcons';
import './layout.css';

export function AppLayout() {
  useReminderScheduler();
  useScrollToTop();

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="topbar__brand">
          <span className="topbar__mark" lang="ar" dir="rtl">
            إيمان
          </span>
          Foi &amp; pratique
        </Link>
        <Link to="/reglages" className="topbar__settings" aria-label="Réglages">
          <SettingsIcon />
        </Link>
      </header>
      <main className="app__main">
        <SectionNav />
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
