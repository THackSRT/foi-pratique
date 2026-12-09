/**
 * Choix au build : la page de test (VITE_ROUTER=hash) n'a pas de service worker,
 * donc pas de module virtuel de vite-plugin-pwa à importer.
 */
export async function startServiceWorker() {
  if (import.meta.env.VITE_ROUTER === 'hash') return;
  const { registerServiceWorker } = await import('./registerServiceWorker');
  registerServiceWorker();
}
