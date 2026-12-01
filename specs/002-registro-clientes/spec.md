# Especificación: Registro de clientes de KynWallet

**Feature Branch**: `002-registro-clientes`

**Created**: 2026-12-01

**Status**: Draft

**Input**: Solicitud del usuario: "Definir el registro simulado de clientes de KynWallet con
nombre completo, correo, contraseña, confirmación y aceptación obligatoria de términos;
validaciones inline; botones Google y Apple informativos; acceso directo en `/registro`;
redirección a `/login` con mensaje de éxito; y diseño responsive con dos paneles en escritorio
y solo el formulario en móvil. Mantener el registro sin persistencia y permitir únicamente
mostrar el mensaje de éxito en Login, sin alterar su diseño ni autenticación."

## Alcance

Esta especificación define el flujo independiente de Registro, disponible directamente en
`/registro`. El registro es una demostración: no crea ni persiste cuentas reales.

Login solo puede recibir el ajuste mínimo para mostrar el mensaje de éxito al regresar desde el
Registro. No se modifican su diseño, campos, textos existentes, validaciones ni comportamiento
de autenticación. La única adición visual permitida en Login es ese mensaje.

La referencia de diseño es el frame `04 · Registro`; este documento incorpora las condiciones
visuales provistas por el usuario sin consultar Figma. La autenticación real con Google o Apple,
la persistencia de cuentas, la recuperación de contraseña y la gestión del perfil quedan fuera
de alcance.

## Clarifications

### Session 2026-12-01

- Q: ¿Qué debe significar un registro exitoso después de validar todos los campos? → A: Mostrar
  una confirmación de demostración, sin crear ni persistir una cuenta.
- Q: ¿Qué reglas debe cumplir la contraseña nueva en Registro? → A: Entre 8 y 128 caracteres,
  sin requisitos adicionales de composición.
- Q: ¿Cómo debe poder llegar un cliente nuevo a Registro sin modificar la pantalla de Login? →
  A: Desde `/registro`.

## Escenarios de usuario y pruebas

### Historia de usuario 1 - Completar el registro simulado (Prioridad: P1)

Como nuevo cliente, quiero completar mis datos y aceptar los términos para ver el resultado del
flujo de Registro y volver a Login.

**Por qué esta prioridad**: Es el recorrido principal y el objetivo de la demostración.

**Prueba independiente**: Completar el nombre, correo válido, contraseña válida y confirmación,
marcar la aceptación de términos, pulsar "Crear cuenta" y verificar la redirección a `/login`,
el mensaje de éxito y la ausencia de persistencia.

**Criterios de aceptación**:

1. **Dado** el formulario de Registro con todos los campos válidos y la aceptación marcada,
   **cuando** el usuario pulsa "Crear cuenta", **entonces** el flujo termina, redirige a
   `/login` y muestra "¡Registro de demostración completado correctamente! No se creó una
   cuenta real."
2. **Dado** el mensaje de éxito en Login, **cuando** el usuario ve la pantalla, **entonces**
   el formulario y el comportamiento de autenticación de Login permanecen sin cambios; el
   mensaje no indica que el usuario haya iniciado sesión.
3. **Dado** un envío en curso, **cuando** el usuario intenta pulsar "Crear cuenta" de nuevo,
   **entonces** no se generan envíos simultáneos ni mensajes de éxito duplicados.
4. **Dado** cualquier registro válido, **cuando** el flujo termina, **entonces** no se crea ni
   persiste una cuenta real.

### Historia de usuario 2 - Corregir errores del formulario (Prioridad: P1)

Como nuevo cliente, quiero recibir errores junto a los campos que debo corregir para completar
el registro sin adivinar qué dato falta o es inválido.

**Por qué esta prioridad**: La validación clara evita que un intento inválido parezca exitoso.

**Prueba independiente**: Enviar el formulario vacío y luego probar correo inválido,
contraseña corta, contraseñas distintas y términos sin aceptar; comprobar el error inline de
cada caso y que no se navega a Login.

**Criterios de aceptación**:

1. **Dado** que uno o más campos obligatorios están vacíos o los términos no están aceptados,
   **cuando** el usuario pulsa "Crear cuenta", **entonces** no se completa el envío, no hay
   redirección ni mensaje de éxito y se indican los campos pendientes junto a cada control.
2. **Dado** un correo vacío o de formato inválido, **cuando** el usuario envía el formulario,
   **entonces** aparece un mensaje inline asociado al correo y no se completa el registro.
3. **Dado** una contraseña de menos de 8 o más de 128 caracteres, **cuando** el usuario envía
   el formulario, **entonces** aparece un mensaje inline con el rango permitido y no se
   completa el registro.
4. **Dado** que la confirmación no coincide exactamente con la contraseña, **cuando** el
   usuario envía el formulario, **entonces** aparece un mensaje inline en la confirmación y no
   se completa el registro.
5. **Dado** un valor con error, **cuando** el usuario lo corrige, **entonces** el error
   correspondiente desaparece o se actualiza según la validación del nuevo valor.
6. **Dado** cualquier error de validación, **cuando** se pulsa "Crear cuenta", **entonces** no
   se muestra el mensaje de éxito y no se redirige a `/login`.

### Historia de usuario 3 - Ir a Registro o volver a Login (Prioridad: P1)

Como cliente, quiero abrir Registro directamente o volver a Login desde su enlace para llegar a
la pantalla adecuada sin alterar la autenticación existente.

**Por qué esta prioridad**: El flujo necesita un acceso directo y una salida clara hacia Login.

**Prueba independiente**: Abrir `/registro`, verificar el formulario y activar "¿Ya tienes
cuenta? Inicia sesión"; comprobar que conduce a `/login`.

**Criterios de aceptación**:

1. **Dado** que el usuario abre `/registro`, **cuando** carga la pantalla, **entonces** se
   muestra el formulario de Registro.
2. **Dado** el enlace "¿Ya tienes cuenta? Inicia sesión", **cuando** el usuario lo activa,
   **entonces** navega a `/login` sin intentar autenticarse.
3. **Dado** un registro válido, **cuando** se completa la demostración, **entonces** se
   redirige a `/login` y se presenta el mensaje de éxito especificado en la Historia 1.

### Historia de usuario 4 - Usar Registro en escritorio y móvil (Prioridad: P1)

Como cliente, quiero que el formulario se adapte al tamaño de mi pantalla para poder completar
el Registro desde escritorio o móvil.

**Por qué esta prioridad**: El formulario debe seguir siendo utilizable en ambos contextos.

**Prueba independiente**: Revisar la pantalla en un tamaño de escritorio y uno móvil, y
verificar la distribución y la disponibilidad de todos los campos y acciones.

**Criterios de aceptación**:

1. **Dado** un tamaño de escritorio, **cuando** se muestra Registro, **entonces** la pantalla
   presenta dos paneles.
2. **Dado** un tamaño móvil, **cuando** se muestra Registro, **entonces** solo se presenta el
   formulario, todos sus campos y acciones siguen disponibles y no hay desplazamiento
   horizontal.

### Historia de usuario 5 - Consultar opciones de registro social (Prioridad: P2)

Como nuevo cliente, quiero saber que las opciones de Google y Apple aún no están disponibles
para no confundirlas con un registro realizado.

**Por qué esta prioridad**: Comunica el estado de esas opciones sin ampliar el alcance a
autenticación de terceros.

**Prueba independiente**: Activar por separado los botones de Google y Apple y verificar la
alerta y la ausencia de autenticación.

**Criterios de aceptación**:

1. **Dado** el formulario de Registro, **cuando** el usuario activa Google o Apple,
   **entonces** se muestra una alerta con el texto exacto "Próximamente".
2. **Dado** que se muestra la alerta, **cuando** se cierra, **entonces** no se inicia
   autenticación, no se crea una cuenta ni se redirige por un registro exitoso.

### Casos borde

- Todos los campos están vacíos al enviar, o solo falta uno de los campos obligatorios.
- El nombre completo está vacío o contiene solo espacios.
- El correo está vacío, incompleto o tiene formato inválido (por ejemplo, `usuario@` o
  `usuario.com`), o supera 254 caracteres.
- La contraseña tiene 7, 8, 128 o 129 caracteres; 8 y 128 están dentro del rango permitido.
- La confirmación está vacía o difiere de la contraseña por mayúsculas, espacios o un carácter.
- El checkbox de términos está desmarcado aunque los demás campos sean válidos.
- El usuario corrige un valor inválido y vuelve a enviar el formulario.
- El usuario intenta enviar varias veces mientras se procesa un envío.
- El usuario activa repetidamente Google o Apple: cada activación solo informa "Próximamente".
- Tras el éxito, Login muestra el mensaje, pero no existe cuenta persistida ni sesión autenticada.
- El formulario móvil conserva todos los controles sin desbordamiento horizontal.
- Ocurre un error inesperado: no se muestra éxito ni se redirige como si el registro hubiera
  terminado; el mensaje permite reintentar sin revelar detalles internos.

## Requisitos

### Requisitos funcionales

- **FR-001**: Registro DEBE estar disponible directamente en `/registro` y tomar como
  referencia el frame `04 · Registro` de Figma. En escritorio DEBE presentar dos paneles; en
  móvil DEBE mostrar solo el formulario.
- **FR-002**: El formulario DEBE incluir los campos obligatorios "Nombre completo", "Correo
  electrónico", "Contraseña" y "Confirmación de contraseña".
- **FR-003**: El formulario DEBE incluir un checkbox obligatorio con la etiqueta "Acepto los
  términos y condiciones". El usuario DEBE marcarlo para completar el flujo; la aceptación NO
  DEBE persistirse.
- **FR-004**: El botón principal DEBE tener el texto "Crear cuenta" y DEBE validar todos los
  campos obligatorios y reglas antes de procesar el resultado del envío.
- **FR-005**: El correo DEBE tener formato válido y no exceder 254 caracteres.
- **FR-006**: La contraseña DEBE tener entre 8 y 128 caracteres, sin requisitos adicionales de
  composición.
- **FR-007**: La confirmación DEBE coincidir exactamente con la contraseña.
- **FR-008**: Las validaciones DEBEN mostrarse inline junto al campo correspondiente e incluir
  campos obligatorios vacíos, correo inválido, contraseña fuera del rango, contraseñas distintas
  y términos no aceptados. Los errores DEBEN desaparecer o actualizarse al corregirse el valor.
- **FR-009**: Si algún campo o la aceptación de términos no es válido, el flujo NO DEBE mostrar
  éxito ni redirigir a `/login`.
- **FR-010**: Si todas las validaciones pasan, el flujo DEBE producir una confirmación
  satisfactoria de demostración, sin crear ni persistir una cuenta real ni iniciar una sesión.
- **FR-011**: Tras el resultado válido, Registro DEBE redirigir a `/login` y mostrar el mensaje
  exacto "¡Registro de demostración completado correctamente! No se creó una cuenta real."
- **FR-012**: Login solo DEBE recibir el ajuste mínimo para mostrar el mensaje de éxito de
  Registro. No DEBE alterarse el diseño existente, el formulario ni el comportamiento de
  autenticación; el mensaje NO DEBE indicar que se inició sesión.
- **FR-013**: Los botones "Google" y "Apple" DEBEN mostrar una alerta con el texto exacto
  "Próximamente". NO DEBEN iniciar autenticación ni producir un registro o una redirección de
  éxito.
- **FR-014**: Registro DEBE incluir el enlace "¿Ya tienes cuenta? Inicia sesión", que DEBE
  navegar a `/login` sin intentar autenticar al usuario.
- **FR-015**: La contraseña y su confirmación NO DEBEN aparecer en mensajes, direcciones,
  registros de diagnóstico ni información expuesta al usuario.
- **FR-016**: Los campos DEBEN tener etiquetas asociadas; los errores y mensajes de resultado
  DEBEN ser perceptibles y la pantalla DEBE poder operarse con teclado y cumplir WCAG 2.1 nivel
  AA, conforme a la Constitución.
- **FR-017**: El diseño responsive DEBE conservar todos los controles del formulario en
  escritorio y móvil. En móvil no DEBE mostrarse el panel adicional y no DEBE haber
  desplazamiento horizontal.
- **FR-018**: Ante un fallo inesperado, el sistema NO DEBE mostrar el registro como exitoso ni
  redirigir como si hubiera terminado; DEBE ofrecer un mensaje comprensible sin detalles
  internos.

### Entidades clave

- **Intento de registro**: nombre completo, correo, contraseña, confirmación y estado de
  aceptación de términos ingresados para validar el flujo; sus datos no se persisten.
- **Resultado de demostración**: estado de validación, mensaje de éxito o de error y destino
  de navegación. Un resultado exitoso no representa una cuenta real ni una sesión autenticada.

## Criterios de éxito

### Resultados medibles

- **SC-001**: El 100 % de los envíos con campos vacíos, términos sin aceptar, correo inválido,
  contraseña fuera de 8–128 caracteres o contraseñas distintas se rechaza con errores inline,
  sin mensaje de éxito ni redirección.
- **SC-002**: El 100 % de los envíos válidos redirige a `/login`, muestra el mensaje de éxito
  definido y no crea ni persiste una cuenta.
- **SC-003**: El 100 % de las activaciones de Google y Apple muestra "Próximamente" y no inicia
  autenticación.
- **SC-004**: Al menos el 90 % de participantes de una prueba de usabilidad completa el flujo en
  menos de 2 minutos sin asistencia.
- **SC-005**: Al menos el 90 % de participantes identifica y corrige su primer error usando el
  mensaje inline, sin asistencia.
- **SC-006**: Los escenarios existentes de autenticación de Login mantienen sus resultados; la
  única diferencia permitida es la presentación del mensaje de éxito de Registro.
- **SC-007**: El 100 % de las comprobaciones responsive presenta dos paneles en escritorio y
  solo el formulario en móvil, sin pérdida de controles ni desplazamiento horizontal.
- **SC-008**: El 100 % de los criterios de aceptación P1 se verifica y la revisión de
  accesibilidad no detecta incumplimientos de WCAG 2.1 AA; el flujo es operable solo con teclado.

## Supuestos y decisiones pendientes

- El idioma de la pantalla y de los mensajes es español, en coherencia con la solicitud y la
  especificación existente de KynWallet.
- El registro es demostrativo: los datos y la aceptación de términos no se persisten; el
  mensaje de éxito aclara que no se creó una cuenta real.
- Los campos personales requeridos son nombre completo, correo electrónico, contraseña y
  confirmación, además del checkbox de aceptación de términos.
- La contraseña debe tener entre 8 y 128 caracteres, sin requisitos adicionales de composición,
  conforme a la decisión aprobada durante Clarify.
- Registro se abre directamente en `/registro`; el enlace de retorno y la redirección de éxito
  conducen a `/login`.
- Login solo recibe el mensaje de éxito de Registro; no se alteran su diseño ni su
  autenticación.
- Los botones Google y Apple son informativos y no realizan autenticación real.
- La distribución responsive se limita a dos paneles en escritorio y al formulario en móvil,
  conforme a los requisitos recibidos; no se consultó Figma en esta actualización.
- No se han proporcionado BRD ni ARD para esta funcionalidad. Si existen al iniciar Plan, la
  especificación deberá contrastarse con ellos conforme al Principio VI de la Constitución.
- Esta especificación aplica la Constitución del proyecto, en particular: Seguridad por Diseño
  (V.1, V.4 y V.5), accesibilidad (8.4), sistema de diseño corporativo (8.6), tratamiento
  explícito de errores (V.5) y trazabilidad (9.2).
