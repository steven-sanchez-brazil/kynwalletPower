# Contract: UI de registro y enrutamiento

Contrato observable de la pantalla de registro (lo que verifican las pruebas de componente e
integración). Textos y reglas provienen de [spec.md](../spec.md) y de
[data-model.md](../data-model.md).

## Rutas

| Ruta | Pantalla | Comportamiento |
|---|---|---|
| `/login` | Inicio de sesión (existente) | Muestra el aviso de registro exitoso solo si se llegó desde un registro completado |
| `/registro` | Registro (nueva) | — |
| `/` y cualquier otra | — | Se reemplaza (sin añadir historial) por `/login` |

API del enrutador (`src/ui/routing/`):

```ts
type Route = '/login' | '/registro';
function useRoute(): Route;                                   // suscrito a popstate
function navigate(path: Route, options?: { replace?: boolean }): void; // pushState/replaceState + notificación
function Link(props: { href: Route; children: ReactNode; onNavigate?: () => void }): JSX.Element;
```

- `Link` renderiza `<a href>`; un clic simple sin teclas modificadoras ni botón central llama a
  `navigate` y evita la recarga; los demás casos conservan el comportamiento nativo del navegador.
- `popstate` (atrás/adelante) cambia la pantalla y **desactiva** el aviso de registro exitoso.

## Estructura de la pantalla `/registro`

Landmarks y jerarquía (misma composición que el login mediante `AuthScreen`):

| Elemento | Rol / consulta | Notas |
|---|---|---|
| Panel de marca | `banner` | Logo "KynWallet"; en ≥ 960 px titular "Comienza tu camino financiero." y texto de apoyo; tarjeta `aria-hidden` |
| Formulario | `main` > `form` (`noValidate`) | Encabezado `h1` "Crea tu cuenta"; subtítulo "Completa tus datos para comenzar" |
| Nombre completo | `textbox` "Nombre completo" | `autoComplete="name"`, placeholder "Ej: Diego Martínez" |
| Correo electrónico | `textbox` "Correo electrónico" | `type="email"`, `autoComplete="email"`, placeholder "tucorreo@ejemplo.com" |
| Contraseña | campo "Contraseña" + botón "Mostrar/Ocultar contraseña" | `autoComplete="new-password"`, placeholder `••••••••` |
| Confirmar contraseña | campo "Confirmar contraseña" + su propio botón de visibilidad | `autoComplete="new-password"`; visibilidad independiente |
| Términos | `checkbox` "Acepto los términos y condiciones" | "términos y condiciones" es un enlace-botón que muestra "Próximamente" |
| Enviar | `button` "Crear cuenta" | En envío: "Creando cuenta…", deshabilitado, `aria-busy` |
| Separador | "o regístrate con" | `Divider` |
| Sociales | `button` "Google", `button` "Apple" | Muestran "Próximamente" |
| Pie | "¿Ya tienes cuenta?" + `link` "Inicia sesión" | `<a href="/login">` |

## Mensajes

| Situación | Elemento | Texto |
|---|---|---|
| Error de campo | `<p id>` asociado con `aria-describedby`; el campo con `aria-invalid="true"` | Ver tabla de [data-model.md](../data-model.md#registrationdata-nuevo-domainregistrationts) |
| Error de términos | Mensaje junto a la casilla, asociado a ella | "Debes aceptar los términos y condiciones" |
| Cuenta no creada (correo existente) | `role="alert"` (`Alert` error) sobre el botón | "No pudimos crear la cuenta. Revisa tus datos o inicia sesión." |
| Servicio no disponible | `role="alert"` | "Servicio de registro no disponible. Intenta más tarde." |
| Google, Apple o términos | `role="status"` (`Alert` info) | "Próximamente" |
| Registro exitoso (en `/login`) | `role="status"` (`Alert` info) al inicio del formulario | "¡Registro exitoso! Ya puedes iniciar sesión." |

## Comportamiento

| # | Regla | Spec |
|---|---|---|
| UI1 | Errores de campo se muestran al salir del campo y al enviar; se ocultan al corregir | FR-008 |
| UI2 | Enviar con errores NO invoca `registerUser` y enfoca el primer control con error, en orden: nombre, correo, contraseña, confirmación, términos | FR-009 |
| UI3 | Enter en cualquier campo envía el formulario | US1-4 |
| UI4 | Durante el envío el botón está deshabilitado y un segundo envío se ignora (un solo `registerUser`) | FR-011, caso borde |
| UI5 | `success` → `navigate('/login')` y se activa el aviso; ningún valor viaja en la URL ni en el historial | FR-012, FR-014 |
| UI6 | `rejected` / `unavailable` → alerta; los valores (incluidas contraseñas) se conservan; ningún campo queda marcado por `rejected` | Aclaración 1, FR-022 |
| UI7 | Google, Apple y "términos y condiciones" muestran "Próximamente" y conservan los datos | FR-016 |
| UI8 | "Inicia sesión" navega a `/login` sin aviso de éxito; "Regístrate" en el login navega a `/registro` (sustituye el aviso "Función no disponible") | FR-017, FR-018 |
| UI9 | Modificar contraseña tras tener una confirmación idéntica vuelve a evaluar la coincidencia | Caso borde |
| UI10 | Sin `dangerouslySetInnerHTML`; todos los textos son nodos de texto | 5.1 |

## Teclado

Orden de foco: nombre → correo → contraseña → ojo → confirmación → ojo → casilla → enlace de
términos → "Crear cuenta" → Google → Apple → "Inicia sesión". Foco visible en todos los controles
(`--focus-ring`). La prueba SC-005 recorre el flujo válido y el de errores solo con
`user.tab()`, `user.keyboard()` y Enter/Espacio.

## Accesibilidad (8.4)

`axe-core` (helper `expectNoA11yViolations`) sin violaciones en: formulario vacío, con errores,
con alerta de rechazo, con aviso "Próximamente" y `/login` con aviso de éxito. Contraste verificado
sobre tokens (R12 de research).
