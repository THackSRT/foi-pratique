import type { CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { appOf, sectionOf } from '../navigation';
import { AppsIcon } from './NavIcons';

/** Barre du bas : les sections de l'application en cours, et toujours le retour aux applications. */
export function BottomNav() {
  const { pathname } = useLocation();
  const app = appOf(pathname);
  if (!app) return null;
  const active = sectionOf(pathname);

  return (
    <nav
      className="bottom-nav"
      aria-label={`Navigation : ${app.label}`}
      style={{ '--nav-cols': app.sections.length + 1 } as CSSProperties}
    >
      {app.sections.map(({ id, label, title, Icon, items }) => {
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
      <Link to="/" aria-label="Toutes les applications" className="bottom-nav__item bottom-nav__item--apps">
        <span className="bottom-nav__icon">
          <AppsIcon />
        </span>
        <span className="bottom-nav__label" aria-hidden="true">
          Applications
        </span>
      </Link>
    </nav>
  );
}
