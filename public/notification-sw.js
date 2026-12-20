/* Chargé par le service worker de l'application (workbox importScripts).
   Reçoit les notifications push (application fermée) et, au toucher, ouvre la bonne page. */

/* Notification envoyée par le serveur : { title, body, path, tag }.
   Sur iPhone, chaque push doit afficher une notification, sinon l'abonnement est retiré. */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    // Contenu illisible : on affiche quand même un rappel générique.
  }
  const path = typeof data.path === 'string' && data.path.startsWith('/') ? data.path : '/';
  event.waitUntil(
    self.registration.showNotification(data.title || 'Foi & pratique', {
      body: data.body || '',
      tag: data.tag || undefined,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      data: { url: new URL(path.slice(1), self.registration.scope).href },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || self.registration.scope;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
          return client.focus().then((c) => (c && 'navigate' in c ? c.navigate(url) : c));
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
