import { useEffect, useSyncExternalStore } from 'react';
import { NAVIGATION_EVENT, navigate } from './navigate';
import { DEFAULT_ROUTE, resolveRoute, type Route } from './routes';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener(NAVIGATION_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(NAVIGATION_EVENT, onChange);
  };
}

const getPathname = () => window.location.pathname;

/** Ruta actual. Las rutas desconocidas (incluida `/`) se reemplazan por `/login`. */
export function useRoute(): Route {
  const pathname = useSyncExternalStore(subscribe, getPathname);
  const route = resolveRoute(pathname);

  useEffect(() => {
    if (!route) navigate(DEFAULT_ROUTE, { replace: true });
  }, [route]);

  return route ?? DEFAULT_ROUTE;
}
