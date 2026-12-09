import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Remonte en haut de l'écran à chaque changement de page. Les changements
 * d'onglet à l'intérieur d'une même page (paramètres de l'adresse) ne
 * déplacent pas l'écran.
 */
// Sans cela, le navigateur rétablit l'ancienne position lors d'un retour arrière.
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export function useScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
}
