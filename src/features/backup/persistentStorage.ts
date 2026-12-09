/**
 * Demande au navigateur de ne pas effacer les données de l'application quand
 * l'appareil manque de place (stockage « persistant »). Le navigateur peut
 * refuser ; l'application installée l'obtient en général.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function isStoragePersistent(): Promise<boolean | null> {
  try {
    return navigator.storage?.persisted ? await navigator.storage.persisted() : null;
  } catch {
    return null;
  }
}
