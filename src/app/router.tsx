import { createBrowserRouter, createHashRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { NotFoundPage } from './NotFoundPage';
import { RouteError } from './RouteError';

/**
 * Chaque page est chargée à la demande (découpage du code par route).
 * VITE_ROUTER=hash utilise les adresses en #, pour un hébergement sans réécriture d'URL.
 */
const createRouter = import.meta.env.VITE_ROUTER === 'hash' ? createHashRouter : createBrowserRouter;

export const router = createRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('../features/prayers/PrayersPage')).PrayersPage }),
          },
          {
            path: 'journee',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/TodayPage')).TodayPage }),
          },
          {
            path: 'semaine',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/WeekPage')).WeekPage }),
          },
          {
            path: 'parcours',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/RoadmapPage')).RoadmapPage }),
          },
          {
            path: 'degres',
            lazy: async () => ({
              Component: (await import('../features/faith-degrees/FaithDegreesPage')).FaithDegreesPage,
            }),
          },
          {
            path: 'adhkar',
            lazy: async () => ({ Component: (await import('../features/adhkar/AdhkarPage')).AdhkarPage }),
          },
          {
            path: 'noms',
            lazy: async () => ({ Component: (await import('../features/names/NamesPage')).NamesPage }),
          },
          {
            path: 'noms/liste',
            lazy: async () => ({ Component: (await import('../features/names/NamesListPage')).NamesListPage }),
          },
          {
            path: 'noms/progres',
            lazy: async () => ({ Component: (await import('../features/names/NamesProgressPage')).NamesProgressPage }),
          },
          {
            path: 'noms/quiz',
            lazy: async () => ({ Component: (await import('../features/names/QuizPage')).QuizPage }),
          },
          {
            path: 'noms/ecoute',
            lazy: async () => ({ Component: (await import('../features/names/ListenPage')).ListenPage }),
          },
          {
            path: 'rappels',
            lazy: async () => ({ Component: (await import('../features/reminders/RemindersPage')).RemindersPage }),
          },
          {
            path: 'bibliotheque',
            lazy: async () => ({ Component: (await import('../features/library/LibraryPage')).LibraryPage }),
          },
          {
            path: 'reglages',
            lazy: async () => ({ Component: (await import('../features/settings/SettingsPage')).SettingsPage }),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
