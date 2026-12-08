import { Link, Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { SettingsIcon } from './NavIcons';
import './layout.css';

export function AppLayout() {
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
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
