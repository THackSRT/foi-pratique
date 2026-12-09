import { registerSW } from 'virtual:pwa-register';

/** Vérifie s'il existe une nouvelle version toutes les 30 minutes tant que l'application est ouverte. */
const CHECK_INTERVAL_MS = 30 * 60 * 1000;

/**
 * Enregistre le service worker de l'application installée.
 *
 * Une application installée reste souvent en mémoire : le navigateur ne vérifie
 * alors jamais s'il existe une nouvelle version. On la vérifie donc nous-mêmes à
 * chaque retour dans l'application et à intervalle régulier. Quand une nouvelle
 * version est prête, elle prend la main et la page se recharge dessus
 * (`registerType: 'autoUpdate'`) : les données restent sur l'appareil.
 */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  registerSW({
    immediate: true,
    onRegisteredSW(swUrl, registration) {
      if (!registration) return;
      const check = async () => {
        if (!navigator.onLine || registration.installing) return;
        try {
          // On ne demande une mise à jour que si le serveur répond.
          const response = await fetch(swUrl, { cache: 'no-store', headers: { 'cache-control': 'no-cache' } });
          if (response.status === 200) await registration.update();
        } catch {
          // Hors ligne ou serveur indisponible : on réessaiera plus tard.
        }
      };
      window.setInterval(() => void check(), CHECK_INTERVAL_MS);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void check();
      });
    },
  });
}
