# Contract: Interfaz de usuario de registro

Contrato observable para la UI y las pruebas. Los controles deben consultarse por rol y nombre
accesible, siguiendo los contratos de `TextField`, `Checkbox`, `Button`, `SocialButton` y
`Alert` existentes cuando sean compatibles.

## Formulario de registro

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Formulario | `form` | Envía mediante el botón "Crear cuenta" |
| Nombre | Campo de texto "Nombre completo" | Obligatorio |
| Correo | Campo de texto "Correo electrónico" | Obligatorio; correo válido |
| Contraseña | Campo "Contraseña" | Obligatorio; mínimo 8 caracteres |
| Confirmación | Campo "Confirmar contraseña" | Obligatorio; debe coincidir con contraseña |
| Términos | `checkbox` de aceptación de términos y condiciones | Debe estar marcado para procesar |
| Crear cuenta | `button` "Crear cuenta" | Valida antes de procesar |
| Google / Apple | `button` "Google", `button` "Apple" | Presentan "Próximamente" |
| Acceso existente | Enlace "¿Ya tienes cuenta? Inicia sesión" | Destino `/login` |

## Errores y avisos

- Cada error de campo se muestra inline y se asocia programáticamente con el control.
- La alerta de Google y Apple contiene exactamente "Próximamente".
- Tras un registro exitoso, `/login` muestra un mensaje anunciado por tecnologías de asistencia.
  El texto exacto no está definido por la spec.
- Los errores no deben revelar datos ingresados ni detalles internos.

## Navegación y layout

- Enlace de acceso existente: `/login`.
- Registro exitoso: `/login` con mensaje de éxito.
- Escritorio: dos paneles.
- Móvil: solo el formulario; el panel de marca no se muestra.
- La interfaz debe poder operarse con teclado y cumplir WCAG 2.1 AA.
