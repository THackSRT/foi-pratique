import { readingStore } from './readingStore';

/** Tient à jour `data-riwaya` sur la page : la feuille de style y choisit la police du Coran. */
export function startRiwaya() {
  const apply = () => {
    document.documentElement.dataset.riwaya = readingStore.get().riwaya;
  };
  apply();
  readingStore.subscribe(apply);
}
