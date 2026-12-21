/**
 * Choix au build : la page de test (ROUTER=hash) n'a pas de service worker,
 * donc pas de module virtuel de vite-plugin-pwa à importer.
 */
export async function startServiceWorker() {
  if (import.meta.env.ROUTER === 'hash') return;
  const { registerServiceWorker } = await import('./registerServiceWorker');
  registerServiceWorker();
}
