/** Icônes de navigation (SVG en ligne, sans dépendance). */
const common = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const TodayIcon = () => (
  <svg {...common}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.5 2.5L16 9.5" />
  </svg>
);

export const WeekIcon = () => (
  <svg {...common}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

export const RoadmapIcon = () => (
  <svg {...common}>
    <path d="M4 19l5-6 4 3 7-9" />
    <circle cx="20" cy="7" r="1.5" />
  </svg>
);

/** Arbre : les branches de la foi. */
export const FaithIcon = () => (
  <svg {...common}>
    <path d="M12 21V11" />
    <path d="M12 15l-4-3M12 13l4-3" />
    <circle cx="12" cy="6" r="3" />
    <circle cx="6.5" cy="10" r="2.5" />
    <circle cx="17.5" cy="8.5" r="2.5" />
    <path d="M8 21h8" />
  </svg>
);

export const AdhkarIcon = () => (
  <svg {...common}>
    <circle cx="12" cy="5" r="2" />
    <circle cx="6" cy="10" r="2" />
    <circle cx="18" cy="10" r="2" />
    <circle cx="8" cy="17" r="2" />
    <circle cx="16" cy="17" r="2" />
  </svg>
);

export const BookIcon = () => (
  <svg {...common}>
    <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" />
    <path d="M4 19V5M8 7h7" />
  </svg>
);

export const SettingsIcon = () => (
  <svg {...common}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19 12a7 7 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.6a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 002 1.2L10 21h4l.5-2.6a7 7 0 002-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />
  </svg>
);

/** Tapis de prière et croissant : onglet « Aujourd'hui ». */
export const PrayerIcon = () => (
  <svg {...common}>
    <path d="M6 21V10a6 6 0 0 1 12 0v11" />
    <path d="M4 21h16" />
    <path d="M13.5 6.2a2.6 2.6 0 1 1-3 3.3 2 2 0 0 0 3-3.3z" />
  </svg>
);

export const MoreIcon = () => (
  <svg {...common}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);

/** Mains ouvertes : l'application des invocations (dua). */
export const DuaIcon = () => (
  <svg {...common}>
    <path d="M12 20c-3.5-1-6.5-3.5-7.5-7.5 0-1 .6-1.7 1.5-1.7.7 0 1.2.4 1.5 1L9 13V7.5c0-.8.6-1.5 1.3-1.5.8 0 1.2.6 1.2 1.3V5.5C11.5 4.7 12 4 12.7 4s1.3.7 1.3 1.5V7" />
    <path d="M12 20c3.5-1 6.5-3.5 7.5-7.5 0-1-.6-1.7-1.5-1.7-.7 0-1.2.4-1.5 1L15 13" />
  </svg>
);

/** Étoile à huit branches : les noms d'Allah. */
export const NamesIcon = () => (
  <svg {...common}>
    <path d="M12 3l2.1 3.9L18.4 5.6l-.9 4.4 4 2-4 2 .9 4.4-4.3-1.3L12 21l-2.1-3.9-4.3 1.3.9-4.4-4-2 4-2-.9-4.4 4.3 1.3z" />
  </svg>
);

/** Retour à la liste des applications. */
export const AppsIcon = MoreIcon;
