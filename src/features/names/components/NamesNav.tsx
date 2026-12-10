import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/noms', label: 'Aujourd’hui', end: true },
  { to: '/noms/liste', label: 'Apprendre', end: false },
  { to: '/noms/quiz', label: 'Réviser', end: false },
  { to: '/noms/progres', label: 'Progrès', end: false },
  { to: '/noms/ecoute', label: 'Écouter', end: false },
];

/** Menu de la rubrique « 99 noms » : une page par étape de l'apprentissage. */
export function NamesNav() {
  return (
    <nav className="tabs names-nav" aria-label="99 noms">
      {ITEMS.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end={i.end}
          className={({ isActive }) => `tabs__tab ${isActive ? 'is-active' : ''}`}
        >
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}
