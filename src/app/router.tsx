import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { NotFoundPage } from './NotFoundPage';

/** Chaque page est chargée à la demande (découpage du code par route). */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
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
        path: 'adhkar',
        lazy: async () => ({ Component: (await import('../features/adhkar/AdhkarPage')).AdhkarPage }),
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
]);
