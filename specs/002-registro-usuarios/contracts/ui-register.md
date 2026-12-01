# Contract: UI de Registro y navegación

## Rutas

| Ruta | Pantalla | `document.title` |
|---|---|---|
| `/registro` | Registro | `KynWallet · Crear cuenta` |
| `/login`, `/` | Inicio de sesión | `KynWallet · Iniciar sesión` |
| otra | se reemplaza por `/login` | `KynWallet · Iniciar sesión` |

## Pantalla de registro (roles y nombres accesibles)

| Elemento | Rol / nombre |
|---|---|
| Título | `heading` nivel 1 "Crea tu cuenta" |
| Subtítulo | texto "Completa tus datos para comenzar" |
| Nombre | `textbox` "Nombre completo", `autocomplete="name"` |
| Correo | `textbox` "Correo electrónico", `type="email"`, `autocomplete="email"` |
| Contraseña | campo "Contraseña", `autocomplete="new-password"`, botón "Mostrar contraseña" |
| Confirmación | campo "Confirmar contraseña", `autocomplete="new-password"`, botón "Mostrar contraseña" propio |
| Términos | `checkbox` "Acepto los términos y condiciones"; dentro, `button` "términos y condiciones" |
| Enviar | `button` "Crear cuenta"; en curso "Creando cuenta…", `aria-busy`, deshabilitado |
| Separador | "o regístrate con" |
| Sociales | `button` "Google", `button` "Apple" |
| Aviso | `status` con "Próximamente" |
| Error general | `alert` con "No pudimos crear tu cuenta. Intenta más tarde." |
| Pie | texto "¿Ya tienes cuenta?" + `link` "Inicia sesión" (`href="/login"`) |

Errores de campo: texto junto al control, `aria-invalid="true"` y `aria-describedby` al mensaje.

## Inicio de sesión (cambios)

| Elemento | Cambio |
|---|---|
| "Regístrate" | pasa a `link` con `href="/registro"` que navega sin recargar |
| Mensaje de éxito | `status` "Tu cuenta fue creada. Inicia sesión para continuar."; desaparece al escribir en un campo |

## Textos (fuente única `src/domain/messages.ts`)

`NAME_REQUIRED`, `NAME_TOO_LONG`, `CONFIRM_REQUIRED`, `PASSWORDS_MISMATCH`, `TERMS_REQUIRED`,
`EMAIL_TAKEN`, `REGISTER_UNAVAILABLE`, `REGISTER_SUCCESS`, `COMING_SOON`.
