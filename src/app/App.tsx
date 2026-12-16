import { RouterProvider } from 'react-router-dom';
import { RepositoryProvider } from '../data/RepositoryProvider';
import { AuthProvider } from '../features/auth/AuthProvider';
import { router } from './router';
import { SYNCED_DOCUMENTS } from './syncedDocuments';

/** Racine : authentification → accès aux données → routes. */
export function App() {
  return (
    <AuthProvider>
      <RepositoryProvider documents={SYNCED_DOCUMENTS}>
        <RouterProvider router={router} />
      </RepositoryProvider>
    </AuthProvider>
  );
}
