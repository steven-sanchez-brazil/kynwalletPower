# Contract: Rutas y navegación

Router mínimo propio sobre la History API (research R1). Vive en `src/ui/routing/` y no depende
de ninguna capa interna.

```ts
// src/ui/routing/router.ts
export const ROUTES = { login: '/login', register: '/registro' } as const;
export type Route = keyof typeof ROUTES;            // 'login' | 'register'

export function resolveRoute(pathname: string): Route;
export function navigate(to: (typeof ROUTES)[Route]): void;
export function useRoute(): Route;

// src/ui/routing/Link.tsx
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: (typeof ROUTES)[Route] };
export function Link(props: LinkProps): JSX.Element; // <a href={to}> con estilo de enlace
```

## Comportamiento

| # | Dado | Resultado |
|---|---|---|
| N1 | `pathname` igual a `/login` o `/registro` (se toleran la barra final y las mayúsculas) | La ruta correspondiente |
| N2 | `/` o cualquier otra ruta | `login`. `App` reemplaza la URL por `/login` con `replaceState` (sin crear una entrada en el historial) |
| N3 | `navigate(to)` | `pushState(null, '', to)`. Los componentes que usan `useRoute` se vuelven a renderizar. `history.state` siempre es `null`: nunca lleva datos |
| N4 | "Atrás" o "adelante" del navegador (`popstate`) | `useRoute` devuelve la ruta nueva (US3-3) |
| N5 | Clic en `Link` sin modificadores | `preventDefault` y `navigate(to)` |
| N6 | Clic en `Link` con Ctrl, Cmd, Shift o botón central | Comportamiento nativo del navegador |
| N7 | Cambio de ruta tras la carga inicial | El foco va al `h1` de la pantalla nueva y `document.title` se actualiza (research R9) |

## Títulos del documento

| Ruta | `document.title` |
|---|---|
| `/login` | "KynWallet · Iniciar sesión" |
| `/registro` | "KynWallet · Crear cuenta" |

## Aviso de registro exitoso

Flujo en `App`:

1. `RegisterScreen` llama a `onRegistered(email)`.
2. `App` guarda `notice = { email }` en su estado y llama a `navigate('/login')`.
3. `LoginScreen` recibe `notice`. Muestra "Tu cuenta se creó correctamente. Inicia sesión para
   continuar." (`role="status"`) y precarga el correo.
4. Cuando la ruta deja de ser `/login`, `App` borra `notice`.
5. Al recargar, `notice` no existe (US1-5).

`notice` nunca se escribe en la URL, en `history.state` ni en el almacenamiento (FR-015).

## Hosting

Desarrollo y `vite preview` sirven `index.html` en cualquier ruta. Un hosting estático de
producción DEBE reescribir `/login` y `/registro` a `/index.html`.
