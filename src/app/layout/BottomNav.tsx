import { Link, useLocation } from 'react-router-dom';
import { NAV_SECTIONS, sectionOf } from '../navigation';

/** Barre du bas : quatre sections ; chacune ouvre sa première page. */
export function BottomNav() {
  const { pathname } = useLocation();
  const active = sectionOf(pathname);

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {NAV_SECTIONS.map(({ id, label, title, Icon, items }) => {
        const isActive = active?.id === id;
        return (
          <Link
            key={id}
            to={items[0].to}
            aria-label={title}
            aria-current={isActive ? 'page' : undefined}
            className={`bottom-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <span className="bottom-nav__icon">
              <Icon />
            </span>
            <span className="bottom-nav__label" aria-hidden="true">
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
