import type { CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { appOf, sectionOf } from '../navigation';

/** Barre du bas : les sections de l'application en cours, (le retour aux applications est dans la barre du haut). */
export function BottomNav() {
  const { pathname } = useLocation();
  const app = appOf(pathname);
  if (!app) return null;
  const active = sectionOf(pathname);

  return (
    <nav
      className="bottom-nav"
      aria-label={`Navigation : ${app.label}`}
      style={{ '--nav-cols': app.sections.length } as CSSProperties}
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
    </nav>
  );
}
