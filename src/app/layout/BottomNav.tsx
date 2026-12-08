import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { AdhkarIcon, BookIcon, FaithIcon, RoadmapIcon, TodayIcon, WeekIcon } from './NavIcons';

const ITEMS: { to: string; label: string; icon: ReactNode }[] = [
  { to: '/', label: 'Aujourd’hui', icon: <TodayIcon /> },
  { to: '/semaine', label: 'Semaine', icon: <WeekIcon /> },
  { to: '/parcours', label: 'Parcours', icon: <RoadmapIcon /> },
  { to: '/degres', label: 'Ma foi', icon: <FaithIcon /> },
  { to: '/adhkar', label: 'Adhkār', icon: <AdhkarIcon /> },
  { to: '/bibliotheque', label: 'Livres', icon: <BookIcon /> },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
        >
          {item.icon}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
