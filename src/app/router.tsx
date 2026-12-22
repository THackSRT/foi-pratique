import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { NotFoundPage } from './NotFoundPage';
import { Redirect } from './Redirect';
import { RouteError } from './RouteError';

/**
 * Chaque page est chargée à la demande (découpage du code par route).
 * VITE_ROUTER=hash utilise les adresses en #, pour un hébergement sans réécriture d'URL.
 */
const createRouter = import.meta.env.VITE_ROUTER === 'hash' ? createHashRouter : createBrowserRouter;

type Loader = () => Promise<{ Component: React.ComponentType }>;
const page = (path: string | undefined, load: Loader): RouteObject =>
  path === undefined ? { index: true, lazy: load } : { path, lazy: load };

const tracks = () => import('../features/tracks/pages');
const journal = () => import('../features/journal/JournalPages');
const aumone = () => import('../features/aumone/AumonePages');
const jeune = () => import('../features/jeune/JeunePages');
const calendar = () => import('../features/calendar/CalendarPages');

const routes: RouteObject[] = [
  page(undefined, async () => ({ Component: (await import('../features/hub/HubPage')).HubPage })),

  // ---------- Parcours : la feuille de route qui relie les applications de suivi ----------
  page('parcours', async () => ({ Component: (await import('../features/tracking/pages/TodayPage')).TodayPage })),
  page('parcours/semaine', async () => ({ Component: (await import('../features/tracking/pages/WeekPage')).WeekPage })),
  page('parcours/phases', async () => ({
    Component: (await import('../features/tracking/pages/RoadmapPage')).RoadmapPage,
  })),
  page('parcours/foi', async () => ({
    Component: (await import('../features/faith-degrees/FaithDegreesPage')).FaithDegreesPage,
  })),

  // ---------- Applications de suivi ----------
  page('prieres', async () => ({ Component: (await import('../features/prayers/PrayersPage')).PrayersPage })),
  page('prieres/semaine', async () => ({ Component: (await tracks()).PrieresWeekPage })),
  page('prieres/surerogatoires', async () => ({ Component: (await tracks()).SurerogatoiresDayPage })),
  page('prieres/horaires', async () => ({
    Component: (await import('../features/prayers/PrayerTimesPage')).PrayerTimesPage,
  })),
  page('invocations', async () => ({
    Component: (await import('../features/invocations/InvocationsPage')).InvocationsPage,
  })),
  page('invocations/semaine', async () => ({ Component: (await tracks()).InvocationsWeekPage })),
  page('coran', async () => ({ Component: (await tracks()).CoranDayPage })),
  page('coran/semaine', async () => ({ Component: (await tracks()).CoranWeekPage })),
  page('coran/ecoute', async () => ({ Component: (await import('../features/quran/QuranListenPage')).QuranListenPage })),
  page('etude', async () => ({ Component: (await tracks()).EtudeDayPage })),
  page('etude/semaine', async () => ({ Component: (await tracks()).EtudeWeekPage })),
  page('aumone', async () => ({ Component: (await aumone()).AumoneDayPage })),
  page('aumone/historique', async () => ({ Component: (await aumone()).AumoneHistoryPage })),
  page('jeune', async () => ({ Component: (await jeune()).JeuneDayPage })),
  page('jeune/suivi', async () => ({
    Component: (await import('../features/jeune/JeunePlanPage')).JeunePlanPage,
  })),
  page('jeune/semaine', async () => ({ Component: (await jeune()).JeuneWeekPage })),
  page('jeune/rattrapage', async () => ({ Component: (await jeune()).JeuneDebtPage })),
  page('journal', async () => ({ Component: (await journal()).JournalDayPage })),
  page('journal/semaine', async () => ({ Component: (await journal()).JournalWeekPage })),
  page('journal/historique', async () => ({ Component: (await journal()).JournalHistoryPage })),

  // ---------- Calendrier hégirien ----------
  page('calendrier', async () => ({ Component: (await calendar()).CalendarMonthPage })),
  page('calendrier/evenements', async () => ({ Component: (await calendar()).CalendarEventsPage })),
  page('calendrier/convertir', async () => ({ Component: (await calendar()).CalendarConvertPage })),

  // ---------- Formules (application Invocations) et 99 noms ----------
  page('dua', async () => ({ Component: (await import('../features/adhkar/AdhkarPage')).AdhkarPage })),
  page('dua/:cat', async () => ({ Component: (await import('../features/adhkar/AdhkarPage')).AdhkarPage })),
  page('noms', async () => ({ Component: (await import('../features/names/NamesPage')).NamesPage })),
  page('noms/liste', async () => ({ Component: (await import('../features/names/NamesListPage')).NamesListPage })),
  page('noms/progres', async () => ({
    Component: (await import('../features/names/NamesProgressPage')).NamesProgressPage,
  })),
  page('noms/quiz', async () => ({ Component: (await import('../features/names/QuizPage')).QuizPage })),
  page('noms/ecoute', async () => ({ Component: (await import('../features/names/ListenPage')).ListenPage })),

  // ---------- Apprendre à lire le Coran ----------
  page('lire', async () => ({ Component: (await import('../features/reading/LessonsPage')).LessonsPage })),
  page('lire/lecon/:id', async () => ({ Component: (await import('../features/reading/LessonPage')).LessonPage })),
  page('lire/lettres', async () => ({ Component: (await import('../features/reading/LettersPage')).LettersPage })),
  page('lire/reviser', async () => ({ Component: (await import('../features/reading/ReviewPage')).ReviewPage })),
  page('lire/sourates', async () => ({ Component: (await import('../features/reading/SurahsPage')).SurahsPage })),
  page('lire/sourates/:id', async () => ({ Component: (await import('../features/reading/SurahPage')).SurahPage })),
  page('lire/tajwid', async () => ({ Component: (await import('../features/reading/TajweedPage')).TajweedPage })),

  // ---------- Pages communes ----------
  page('compte', async () => ({ Component: (await import('../features/account/AccountPage')).AccountPage })),
  page('rappels', async () => ({ Component: (await import('../features/reminders/RemindersPage')).RemindersPage })),
  page('bibliotheque', async () => ({ Component: (await import('../features/library/LibraryPage')).LibraryPage })),
  page('reglages', async () => ({ Component: (await import('../features/settings/SettingsPage')).SettingsPage })),

  // ---------- Anciennes adresses (application installée, notifications déjà programmées) ----------
  { path: 'jeune/calendrier', element: <Redirect to="/jeune/suivi" /> },
  { path: 'surerogatoires', element: <Redirect to="/prieres/surerogatoires" /> },
  { path: 'surerogatoires/semaine', element: <Redirect to="/prieres/semaine" /> },
  { path: 'suivi', element: <Redirect to="/prieres" /> },
  { path: 'suivi/invocations', element: <Redirect to="/invocations" /> },
  { path: 'suivi/pratiques', element: <Redirect to="/parcours" /> },
  { path: 'suivi/semaine', element: <Redirect to="/parcours/semaine" /> },
  { path: 'suivi/parcours', element: <Redirect to="/parcours/phases" /> },
  { path: 'suivi/degres', element: <Redirect to="/parcours/foi" /> },
  { path: 'journee', element: <Redirect to="/parcours" /> },
  { path: 'semaine', element: <Redirect to="/parcours/semaine" /> },
  { path: 'degres', element: <Redirect to="/parcours/foi" /> },
  { path: 'adhkar', element: <Redirect to="/dua" /> },

  { path: '*', element: <NotFoundPage /> },
];

export const router = createRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [{ errorElement: <RouteError />, children: routes }],
  },
]);
