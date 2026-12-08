/** Accès aux notifications du navigateur, avec ou sans service worker. */

export type PermissionState = NotificationPermission | 'unsupported';

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function permissionState(): PermissionState {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

export async function requestPermission(): Promise<PermissionState> {
  if (!notificationsSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export interface NotificationContent {
  tag: string;
  title: string;
  body: string;
  /** Chemin de l'application à ouvrir au toucher. */
  path: string;
}

/**
 * Affiche une notification. Avec un service worker (application installée ou site
 * public), c'est lui qui l'affiche et gère le toucher (`public/notification-sw.js`) ;
 * sans lui, on utilise l'API Notification de la page.
 */
export async function showNotification(content: NotificationContent, onOpen: (path: string) => void): Promise<boolean> {
  if (permissionState() !== 'granted') return false;
  const options: NotificationOptions = {
    body: content.body,
    tag: content.tag,
    icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    badge: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    data: { url: new URL(content.path, window.location.origin).href },
  };

  try {
    const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (registration) {
      await registration.showNotification(content.title, options);
      return true;
    }
    const notification = new Notification(content.title, options);
    notification.onclick = () => {
      window.focus();
      onOpen(content.path);
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}
