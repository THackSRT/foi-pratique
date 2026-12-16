import { createBrowserRouter, createHashRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { Redirect } from './Redirect';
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
            lazy: async () => ({ Component: (await import('../features/hub/HubPage')).HubPage }),
          },
          {
            path: 'suivi',
            lazy: async () => ({ Component: (await import('../features/prayers/PrayersPage')).PrayersPage }),
          },
          {
            path: 'suivi/pratiques',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/TodayPage')).TodayPage }),
          },
          {
            path: 'suivi/invocations',
            lazy: async () => ({ Component: (await import('../features/invocations/InvocationsPage')).InvocationsPage }),
          },
          {
            path: 'suivi/semaine',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/WeekPage')).WeekPage }),
          },
          {
            path: 'suivi/parcours',
            lazy: async () => ({ Component: (await import('../features/tracking/pages/RoadmapPage')).RoadmapPage }),
          },
          {
            path: 'suivi/degres',
            lazy: async () => ({ Component: (await import('../features/faith-degrees/FaithDegreesPage')).FaithDegreesPage }),
          },
          {
            path: 'dua',
            lazy: async () => ({ Component: (await import('../features/adhkar/AdhkarPage')).AdhkarPage }),
          },
          {
            path: 'dua/:cat',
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
          // Anciennes adresses (application installée, notifications déjà programmées).
          { path: 'journee', element: <Redirect to="/suivi/pratiques" /> },
          { path: 'semaine', element: <Redirect to="/suivi/semaine" /> },
          { path: 'parcours', element: <Redirect to="/suivi/parcours" /> },
          { path: 'degres', element: <Redirect to="/suivi/degres" /> },
          { path: 'adhkar', element: <Redirect to="/dua" /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
