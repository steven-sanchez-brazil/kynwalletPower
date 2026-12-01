# Contract: Interfaz de usuario del registro y navegación

Contrato observable por el usuario y por las pruebas (Testing Library consulta por rol y nombre
accesible). Textos exactos del frame `04 · Registro` (nodo `31:2`) y de la spec.

## Rutas

| Dirección | Pantalla | Notas |
|---|---|---|
| `/login` | Inicio de sesión | Existente |
| `/registro` | Registro | Nueva |
| `/` y cualquier otra | Inicio de sesión | La URL se reemplaza por `/login` (sin nueva entrada de historial) |

## Vista de registro

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Título | `heading` nivel 1 "Crea tu cuenta" | Subtítulo "Completa tus datos para comenzar" |
| Nombre | `textbox` "Nombre completo" | `autocomplete=name`, placeholder "Ej: Diego Martínez" |
| Correo | `textbox` "Correo electrónico" | `type=email`, `autocomplete=email`, placeholder "tucorreo@ejemplo.com" |
| Contraseña | campo con etiqueta "Contraseña" | `autocomplete=new-password`, placeholder "••••••••" |
| Confirmación | campo con etiqueta "Confirmar contraseña" | `autocomplete=new-password`, placeholder "••••••••" |
| Visibilidad | `button` "Mostrar contraseña" / "Ocultar contraseña" (uno por campo) | `aria-pressed` |
| Términos | `checkbox` "Acepto los términos y condiciones" | Contiene `button` "términos y condiciones" que muestra el aviso y no alterna la casilla |
| Enviar | `button` "Crear cuenta" | En carga: `aria-busy=true`, deshabilitado, texto "Creando cuenta…" |
| Separador | texto "o regístrate con" | Decorativo |
| Google / Apple | `button` "Google", `button` "Apple" | Aviso "Próximamente" (`role=status`) |
| Ir al login | `button` "Inicia sesión" precedido por "¿Ya tienes cuenta?" | Navega a `/login` |

**Errores por campo** (incluida la casilla): texto bajo el control, vinculado con
`aria-describedby`; el control lleva `aria-invalid=true`.

**Mensajes globales**:

| Caso | Rol | Texto |
|---|---|---|
| Servicio no disponible | `alert` | "No pudimos crear tu cuenta. Intenta más tarde." |
| Google / Apple / términos | `status` | "Próximamente" |

## Cambios en la vista de inicio de sesión

| Elemento | Antes | Ahora |
|---|---|---|
| `button` "Regístrate" | Aviso "Función no disponible" | Navega a `/registro` |
| Mensaje de éxito | — | `status` "¡Tu cuenta fue creada con éxito! Inicia sesión para continuar." solo al llegar tras un registro |

## Distribución

- ≥ 960 px: panel de marca (logo, "Comienza tu camino financiero.", texto de apoyo, tarjeta) a la
  izquierda y formulario a la derecha (620 px fijos desde 1280 px, igual que el login).
- < 960 px: barra compacta con el logo y el formulario debajo; sin desplazamiento horizontal desde
  320 px.
