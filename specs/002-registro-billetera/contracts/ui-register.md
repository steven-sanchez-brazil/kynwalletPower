# Contract: Interfaz de usuario de la pantalla de Registro

Contrato observable por el usuario y por las pruebas (RTL consulta por rol y nombre accesible).
Textos exactos en español, tal como figuran en Figma (`04 · Registro`, nodo `31:2`,
[`figma-registro.md`](../../../figma-registro.md)) y en la spec. Los textos marcados con † no están
en Figma y son propuestas de la spec (Assumptions).

## Vista de registro

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Título | `heading` nivel 1 "Crea tu cuenta" | Subtítulo "Completa tus datos para comenzar". Recibe el foco al llegar (`tabIndex=-1`) |
| Nombre | `textbox` "Nombre completo" | `type=text`, `autocomplete=name`, placeholder "Ej: Diego Martínez" |
| Correo | `textbox` "Correo electrónico" | `type=email`, `autocomplete=email`, placeholder "tucorreo@ejemplo.com" |
| Contraseña | campo con etiqueta "Contraseña" | `type=password`, `autocomplete=new-password`, placeholder "••••••••" |
| Confirmación | campo con etiqueta "Confirmar contraseña" | `type=password`, `autocomplete=new-password`, placeholder "••••••••" |
| Visibilidad (×2) | `button` "Mostrar contraseña" / "Ocultar contraseña" | Uno por campo, independientes; `aria-pressed` refleja el estado |
| Términos | `checkbox` "Acepto los términos y condiciones" | Sin marcar por defecto; sin persistencia |
| Enlace de términos | `button` "términos y condiciones" | Dentro de la etiqueta; muestra el aviso y NO cambia la casilla |
| Enviar | `button` "Crear cuenta" | En carga: `aria-busy=true`, deshabilitado, texto "Creando cuenta…"† |
| Separador | texto "o regístrate con" | Decorativo |
| Google / Apple | `button` "Google", `button` "Apple" | Muestran el aviso |
| Inicio de sesión | `button` "Inicia sesión" precedido por "¿Ya tienes cuenta?" | Navega al login |

**Errores por campo**: texto bajo el campo (o bajo la casilla), vinculado con `aria-describedby`; el
control lleva `aria-invalid=true`.

| Campo | Caso | Texto |
|---|---|---|
| Nombre | vacío | "Ingresa tu nombre completo" |
| | < 2 caracteres | "El nombre debe tener al menos 2 caracteres" |
| | > 80 caracteres | "El nombre no puede superar 80 caracteres" |
| | caracteres no permitidos | "El nombre solo puede incluir letras, espacios, apóstrofes, guiones y puntos" |
| Correo | vacío / inválido | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| Contraseña | vacía / corta / larga | "Ingresa tu contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| Confirmación | vacía | "Confirma tu contraseña" |
| | distinta | "Las contraseñas no coinciden" |
| Términos | sin marcar | "Debes aceptar los términos y condiciones" |

**Mensajes globales**:

| Caso | Rol | Texto |
|---|---|---|
| Correo ya registrado | `alert` | "No fue posible crear la cuenta con ese correo. Intenta con otro o inicia sesión." |
| Servicio no disponible | `alert` | "Servicio de registro no disponible. Intenta más tarde." |
| Función fuera de alcance (Google, Apple, términos) | `status` | "Función no disponible en esta demostración" |

## Vista de confirmación

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Mensaje | `heading` nivel 1 "¡Cuenta creada, {nombre}!"† | `{nombre}` es el nombre normalizado. Recibe el foco al aparecer (`tabIndex=-1`) |
| Texto de apoyo | párrafo "Ya puedes iniciar sesión con tu correo y tu contraseña."† | |
| Acción | `button` "Ir a iniciar sesión" | Vuelve al login con los campos vacíos |

## Panel de marca

Logo "KynWallet", titular "Comienza tu camino financiero." (dos líneas: "Comienza tu" /
"camino financiero."), texto de apoyo "Crea tu cuenta en minutos y empieza a enviar, recibir y
administrar tu dinero desde cualquier lugar." y la tarjeta ilustrativa del login (decorativa,
`aria-hidden=true`). Por debajo de 960 px solo se muestra el logo.

## Navegación

| Desde | Acción | Resultado |
|---|---|---|
| Login | "Regístrate" | Vista de registro con el formulario vacío; el foco va al título |
| Registro | "Inicia sesión" | Login con los campos vacíos; el foco va al título |
| Confirmación | "Ir a iniciar sesión" | Login con los campos vacíos; el foco va al título |
| Cualquiera | Recargar la página | Login |

La fila "Regístrate" de [`ui-login.md`](../../001-login-billetera/contracts/ui-login.md) pasa de
"Muestra el aviso de función no disponible" a "Navega a la pantalla de Registro" (8.3).

## Teclado

Orden de tabulación: nombre → correo → contraseña → visibilidad → confirmación → visibilidad →
casilla de términos → enlace "términos y condiciones" → "Crear cuenta" → Google → Apple →
"Inicia sesión". Enter en cualquier campo de texto envía el formulario. El foco siempre es visible
(anillo de 2 px con contraste ≥ 3:1).

## Foco tras un resultado

| Resultado | Foco |
|---|---|
| Envío con errores de validación | Primer campo con error (nombre, correo, contraseña, confirmación, términos) |
| Correo ya registrado | Campo de correo |
| Servicio no disponible | Sin cambio (el mensaje se anuncia por su rol de alerta) |
| Registro correcto | Encabezado de la confirmación |
