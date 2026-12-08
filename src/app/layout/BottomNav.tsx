import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { AdhkarIcon, BookIcon, FaithIcon, RoadmapIcon, TodayIcon, WeekIcon } from './NavIcons';

/** Libellés courts pour tenir sur les petits écrans ; le titre complet reste lu par les lecteurs d'écran. */
const ITEMS: { to: string; label: string; title: string; icon: ReactNode }[] = [
  { to: '/', label: 'Jour', title: 'Aujourd’hui', icon: <TodayIcon /> },
  { to: '/semaine', label: 'Semaine', title: 'Ma semaine', icon: <WeekIcon /> },
  { to: '/parcours', label: 'Parcours', title: 'Mon parcours', icon: <RoadmapIcon /> },
  { to: '/degres', label: 'Ma foi', title: 'Mon degré de foi', icon: <FaithIcon /> },
  { to: '/adhkar', label: 'Adhkār', title: 'Adhkār et invocations', icon: <AdhkarIcon /> },
  { to: '/bibliotheque', label: 'Livres', title: 'Bibliothèque', icon: <BookIcon /> },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          aria-label={item.title}
          className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
        >
          <span className="bottom-nav__icon">{item.icon}</span>
          <span className="bottom-nav__label" aria-hidden="true">
            {item.label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}
