import type { Route } from './routes';

export const NAVIGATION_EVENT = 'kynwallet:navigate';

/** History API sin dependencias: pushState no emite `popstate`, por eso se notifica a mano. */
export function navigate(path: Route, options: { replace?: boolean } = {}): void {
  if (options.replace) window.history.replaceState(null, '', path);
  else window.history.pushState(null, '', path);
  window.dispatchEvent(new Event(NAVIGATION_EVENT));
}
