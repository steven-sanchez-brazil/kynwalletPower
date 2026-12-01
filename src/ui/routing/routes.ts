export type Route = '/login' | '/registro';

export const DEFAULT_ROUTE: Route = '/login';

const ROUTES: readonly Route[] = ['/login', '/registro'];

/** Devuelve la ruta conocida para un `pathname` o `null` si no existe. */
export function resolveRoute(pathname: string): Route | null {
  return ROUTES.find((route) => route === pathname) ?? null;
}
