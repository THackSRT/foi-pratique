import { NavLink, useLocation } from 'react-router-dom';
import { sectionOf } from '../navigation';

/** Sous-menu de la section en cours, sous la barre du haut. */
export function SectionNav() {
  const section = sectionOf(useLocation().pathname);
  if (!section || section.items.length < 2) return null;

  return (
    <nav className="section-nav" aria-label={section.label}>
      {section.items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `section-nav__item ${isActive ? 'is-active' : ''}`}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
