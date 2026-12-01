# Contract: UI de Registro

## Ruta

- `GET /registro` renderiza el formulario de Registro.
- El enlace “¿Ya tienes cuenta? Inicia sesión” navega a `/login` sin autenticar ni crear sesión.

## Campos

| Campo | Label | Tipo | Comportamiento |
|---|---|---|---|
| Nombre completo | Nombre completo | text | Requerido; rechaza espacios vacíos |
| Correo electrónico | Correo electrónico | email | Requerido; formato válido y máximo 254 |
| Contraseña | Contraseña | password | Requerida; 8–128 caracteres |
| Confirmación | Confirmación de contraseña | password | Requerida; coincide exactamente |
| Términos | Acepto los términos y condiciones | checkbox | Requerido |

## Acciones

- `Crear cuenta` valida todos los campos.
- Con errores, no navega y coloca el foco en el primer campo inválido.
- Con éxito, navega a `/login` y muestra:  
  `¡Registro de demostración completado correctamente! No se creó una cuenta real.`
- Google y Apple muestran exactamente `Próximamente` y no navegan ni autentican.
- Un segundo envío mientras `submitting` no ejecuta otro resultado.

## Eventos perceptibles

- Los errores usan texto visible y quedan asociados mediante `aria-describedby`.
- El campo inválido usa `aria-invalid="true"`.
- Los mensajes globales usan `role="alert"` o `role="status"` según su severidad.
- Todos los controles tienen labels o nombres accesibles.

## Responsive

- Desde 960px: dos paneles, marca izquierda y formulario derecho.
- Debajo de 960px: solo formulario; el panel adicional queda oculto.
- Desde 320px: sin desbordamiento horizontal y con todos los controles disponibles.

