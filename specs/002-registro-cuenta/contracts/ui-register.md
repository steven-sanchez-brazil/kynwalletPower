# Contract: Interfaz de usuario de la pantalla de registro

Contrato observable por el usuario y por las pruebas (RTL consulta por rol y nombre accesible).
Los textos exactos salen del frame `04 · Registro` ([docs/figma/04-registro.md](../../../docs/figma/04-registro.md))
y de la spec.

## Formulario (`/registro`)

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Título | `heading` nivel 1 "Crea tu cuenta" | `tabIndex=-1` (recibe el foco tras navegar). Subtítulo "Completa tus datos para comenzar" |
| Nombre | `textbox` "Nombre completo" | `autocomplete=name`, placeholder "Ej: Diego Martínez", `maxLength` no se fija (se valida) |
| Correo | `textbox` "Correo electrónico" | `type=email`, `autocomplete=email`, placeholder "tucorreo@ejemplo.com" |
| Contraseña | campo con etiqueta "Contraseña" | `type=password` (o `text` si es visible), `autocomplete=new-password`, placeholder "••••••••" |
| Confirmación | campo con etiqueta "Confirmar contraseña" | Igual que la contraseña, con su propio control |
| Visibilidad (×2) | `button` "Mostrar contraseña" / "Ocultar contraseña" | `aria-pressed`; cada uno controla solo su campo |
| Términos | `checkbox` "Acepto los términos y condiciones" | La etiqueta contiene el `button` "términos y condiciones" |
| Ver términos | `button` "términos y condiciones" | Muestra "Próximamente"; no cambia la casilla |
| Enviar | `button` "Crear cuenta" | En carga: `aria-busy=true`, deshabilitado, texto "Creando cuenta…" e indicador animado decorativo |
| Separador | texto "o regístrate con" | Decorativo |
| Google / Apple | `button` "Google", `button` "Apple" | Muestran "Próximamente" |
| Pie | `link` "Inicia sesión" precedido por "¿Ya tienes cuenta?" | `href="/login"` |

Durante el envío, todos los controles quedan deshabilitados dentro de un `fieldset`.

**Errores por elemento**: el texto va debajo del campo o del renglón de la casilla, vinculado
con `aria-describedby`, y el control lleva `aria-invalid=true`.

| Elemento | Mensajes posibles |
|---|---|
| Nombre completo | "Ingresa tu nombre completo", "El nombre no puede superar 100 caracteres" |
| Correo electrónico | "Ingresa tu correo electrónico", "Ingresa un correo electrónico válido", "No pudimos crear tu cuenta con este correo" |
| Contraseña | "Ingresa una contraseña", "La contraseña debe tener al menos 8 caracteres", "La contraseña no puede superar 128 caracteres" |
| Confirmar contraseña | "Confirma tu contraseña", "Las contraseñas no coinciden" |
| Términos | "Debes aceptar los términos y condiciones" |

**Mensajes globales**:

| Caso | Rol | Texto | Ubicación |
|---|---|---|---|
| Error inesperado | `alert` | "No pudimos crear tu cuenta. Intenta más tarde." | Sobre el botón "Crear cuenta" |
| Función fuera de alcance | `status` | "Próximamente" | Bajo los botones sociales; se oculta al enviar |

**Foco**:

| Momento | Dónde queda el foco |
|---|---|
| Envío con errores | Primer elemento con error, en orden visual |
| `email-unavailable` | Campo de correo |
| Navegación a `/registro` | `h1` |

## Teclado

Orden de tabulación:

1. Nombre
2. Correo
3. Contraseña
4. Visibilidad de la contraseña
5. Confirmación
6. Visibilidad de la confirmación
7. Casilla
8. "términos y condiciones"
9. "Crear cuenta"
10. Google
11. Apple
12. "Inicia sesión"

Enter en cualquier campo de texto envía el formulario. La barra espaciadora marca la casilla. El
foco siempre es visible.

## Panel de marca

- **Fondo**: `--brand-gradient-register` (`linear-gradient(70.73deg, #FF8A65 31.698%, #EF5226
  83.455%)`), exacto del frame.
- **Escritorio (desde 960 px)**: logo "KynWallet", titular "Comienza tu camino financiero."
  (dos líneas), texto "Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu
  dinero desde cualquier lugar." y la tarjeta decorativa (`aria-hidden=true`).
- **Móvil (menos de 960 px)**: el panel no se muestra (FR-028).

## Cambios en el contrato de UI del login (feature 001)

Reemplazan las filas correspondientes de
[ui-login.md](../../001-login-billetera/contracts/ui-login.md):

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Registro | `link` "Regístrate" precedido por "¿No tienes cuenta?" | `href="/registro"`. Ya no muestra el aviso |
| Aviso de cuenta creada | `status` "Tu cuenta se creó correctamente. Inicia sesión para continuar." | Solo al llegar desde un registro exitoso; sobre el formulario; se oculta al enviar |
| Correo | `textbox` "Correo electrónico" | Precargado con el correo registrado cuando hay aviso |
| Título | `heading` nivel 1 "Bienvenido de nuevo" | Ahora con `tabIndex=-1` (foco tras navegar) |

El aviso "Función no disponible en esta demostración" sigue en "¿Olvidaste tu contraseña?",
Google y Apple del login.
