# Feature Specification: Registro de Usuarios de KynWallet

**Feature Branch**: `002-registro-usuarios`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente pueda crear una cuenta en KynWallet. El usuario debe ingresar su nombre completo, correo electrónico, contraseña y confirmación de contraseña. La creación solamente debe completar si todos los campos son válidos y el usuario acepta los términos. Los campos inválidos deben mostrar errores inline. Google y Apple deben mostrar una alerta Próximamente. Al completar el registro exitosamente, el usuario debe regresar a /login con un mensaje de éxito. Las recuperaciones de contraseña y otras integraciones reales quedan fuera de alcance."

## Diseño de referencia

- Diseño: KynWallet · frame `04 · Registro`.
- Archivo de Figma: `Billetera-Virtual---Prototipos`.
- Archivo: `f7uDsv8sh6ZOtK2OitTqtg`.
- Nodo: `31:2`.
- URL: https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=31-2
- La pantalla reproduce un panel de marca a la izquierda y un panel de formulario a la derecha en escritorio.
- La versión móvil muestra solamente el formulario y mantiene el contenido y las acciones utilizables.

## Clarifications

### Session 2026-12-02

- Q: Después de crear una cuenta correctamente y volver a `/login`, ¿debe esa cuenta permitir iniciar sesión durante la misma sesión de la aplicación? → A: Sí, iniciar sesión con ella hasta recargar o cerrar la pestaña.
- Q: ¿Qué debe ocurrir si alguien intenta registrar un correo que ya tiene una cuenta disponible en esta sesión? → A: Rechazar el registro y mostrar un error inline en el correo, conservando la cuenta existente.
- Q: ¿Qué debe hacer el texto `términos y condiciones` junto a la casilla de aceptación? → A: En esta demostración se muestra como texto sin enlace; la URL oficial se añadirá en una actualización futura. La aceptación sigue siendo obligatoria.
- Q: ¿La falta de la URL oficial de términos debe bloquear esta demostración? → A: No; no se incluirá un enlace provisional y la URL no es un bloqueo para implementar la demo.
- Q: ¿Qué debe aceptar el campo `nombre completo` como valor válido? → A: Exigir nombre y apellido separados por espacio.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero ingresar mis datos y aceptar los términos para crear mi cuenta y comenzar a usar el producto.

**Why this priority**: es el propósito principal del laboratorio y el resultado esperado para el usuario nuevo.

**Independent Test**: completar nombre completo, correo electrónico válido, una contraseña válida, su confirmación coincidente y la aceptación de términos; presionar `Crear cuenta`; verificar que se presenta el registro exitoso y se redirige a `/login`.

**Acceptance Scenarios**:

1. **Given** el formulario vacío cargado, **When** el usuario completa todos los campos válidamente y acepta los términos, **Then** el sistema habilita o permite el envío y completa el registro.
2. **Given** un registro válido enviado, **When** el proceso finaliza correctamente, **Then** el usuario es redirigido a `/login` y encuentra un mensaje de éxito.
3. **Given** el registro exitoso, **When** el usuario llega a `/login`, **Then** los datos de contraseñas no se muestran ni permanecen visibles en la interfaz.
4. **Given** un registro válido completado, **When** el usuario inicia sesión con la cuenta recién creada antes de recargar o cerrar la pestaña, **Then** el acceso se completa correctamente.
5. **Given** un correo ya registrado durante la sesión actual, **When** el usuario intenta registrarlo de nuevo, **Then** el sistema rechaza el intento, muestra un error junto al correo y conserva la cuenta existente.
6. **Given** un registro válido enviado, **When** la operación está en curso, **Then** el sistema impide envíos adicionales hasta que termine.

---

### User Story 2 - Corregir datos inválidos (Priority: P1)

Como nuevo cliente, quiero recibir mensajes claros junto a los campos incorrectos para corregir el formulario sin adivinar qué falta.

**Why this priority**: evita registros incorrectos y permite completar la tarea sin depender de errores genéricos.

**Independent Test**: enviar el formulario vacío y luego modificar cada campo con datos inválidos o válidos; verificar los mensajes inline y su eliminación al corregirlos.

**Acceptance Scenarios**:

1. **Given** el formulario cargado, **When** el usuario presiona `Crear cuenta` sin completar los campos obligatorios, **Then** se muestran mensajes junto a nombre completo, correo electrónico, contraseña, confirmación de contraseña y aceptación de términos.
2. **Given** el formulario de registro visible en esta demostración, **When** el usuario revisa el texto `términos y condiciones`, **Then** se muestra como texto sin enlace y la casilla de aceptación sigue siendo obligatoria.
3. **Given** un correo con formato inválido, **When** el usuario sale del campo o intenta enviar el formulario, **Then** se muestra un mensaje indicando que debe ingresar un correo electrónico válido.
4. **Given** un nombre completo de una sola palabra, **When** el usuario intenta enviar el formulario, **Then** se muestra un error que solicita nombre y apellido.
5. **Given** una contraseña de menos de ocho caracteres, **When** el usuario intenta enviar el formulario, **Then** se muestra un mensaje indicando que la contraseña debe tener al menos ocho caracteres.
6. **Given** una confirmación distinta de la contraseña, **When** el usuario intenta enviar el formulario, **Then** se muestra un mensaje indicando que las contraseñas no coinciden.
7. **Given** un campo con error, **When** el usuario corrige ese campo, **Then** el mensaje del campo desaparece.
8. **Given** el envío con datos inválidos, **When** el sistema presenta los errores, **Then** el foco se mueve al primer campo inválido.
9. **Given** un campo con error, **When** el campo es leído por una tecnología de asistencia, **Then** anuncia su etiqueta y el mensaje de error asociado.

---

### User Story 3 - Utilizar las opciones sociales disponibles (Priority: P2)

Como nuevo cliente, quiero ver las opciones de Google y Apple que aparecen en el diseño y entender que todavía no están disponibles.

**Why this priority**: mantiene la fidelidad visual sin ampliar el alcance a autenticaciones reales.

**Independent Test**: activar por separado los botones de Google y Apple y verificar que cada uno muestra una alerta `Próximamente`.

**Acceptance Scenarios**:

1. **Given** el formulario de registro visible, **When** el usuario activa `Google`, **Then** se muestra una alerta con el texto `Próximamente`.
2. **Given** el formulario de registro visible, **When** el usuario activa `Apple`, **Then** se muestra una alerta con el texto `Próximamente`.
3. **Given** datos ingresados en el formulario, **When** el usuario activa Google o Apple, **Then** los datos ingresados se conservan.

---

### User Story 4 - Navegar a iniciar sesión (Priority: P2)

Como cliente que ya tiene una cuenta, quiero acceder rápidamente a la pantalla de inicio de sesión desde el registro.

**Why this priority**: permite completar el recorrido contrario sin duplicar información ni abandonar el flujo.

**Independent Test**: activar `¿Ya tienes cuenta? Inicia sesión` desde registro y verificar la navegación a `/login`.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro visible, **When** el usuario activa `¿Ya tienes cuenta? Inicia sesión`, **Then** la interfaz navega a `/login`.
2. **Given** el enlace de inicio de sesión, **When** el usuario lo recorre con teclado, **Then** puede alcanzarlo, activarlo y recibir un foco visible.

---

### User Story 5 - Usar el registro en dispositivos móviles (Priority: P2)

Como usuario de teléfono, quiero completar el registro en una pantalla reducida sin perder acciones ni desplazamiento horizontal.

**Why this priority**: el registro debe ser utilizable en los tamaños de dispositivo que el usuario realmente utiliza.

**Independent Test**: abrir el registro desde 320 px de ancho hasta escritorio y completar el recorrido principal.

**Acceptance Scenarios**:

1. **Given** una ventana de 320 px de ancho, **When** se carga el registro, **Then** se muestra el formulario sin desplazamiento horizontal.
2. **Given** una ventana móvil, **When** se carga el registro, **Then** el panel de marca puede ocultarse o simplificarse sin eliminar el acceso a todas las funciones.
3. **Given** una ventana de escritorio, **When** se carga el registro, **Then** se muestran los dos paneles descritos por el diseño de referencia.
4. **Given** el formulario responsive, **When** el usuario usa teclado o lector de pantalla, **Then** conserva un orden de foco lógico y mensajes comprensibles.

---

### Edge Cases

- El nombre completo contiene espacios al inicio o al final: se ignoran al validar y comparar.
- El nombre completo está vacío o contiene solamente espacios: se rechaza como obligatorio.
- El nombre completo contiene una sola palabra significativa: se rechaza y se solicita nombre y apellido.
- El correo contiene mayúsculas o espacios periféricos: se acepta y se normaliza para el registro.
- El correo supera el límite razonable de longitud: se rechaza con un mensaje válido.
- La contraseña contiene espacios: se consideran parte de la contraseña y no se recortan.
- La contraseña supera el máximo permitido: se rechaza sin ejecutar el registro.
- La confirmación está vacía: se muestra como campo obligatorio.
- La confirmación contiene menos caracteres que la contraseña: se detecta que no coincide.
- El usuario activa `Crear cuenta` varias veces seguidas: solamente se procesa un intento.
- El usuario modifica un campo mientras se procesa el registro: no puede generar un segundo intento ni alterar el resultado mediante cambios posteriores.
- El usuario no acepta los términos: no se completa el registro y se muestra el error correspondiente.
- El correo ya está registrado durante la sesión actual: el registro se rechaza, se muestra un error inline y la cuenta original permanece disponible para iniciar sesión.
- El registro falla inesperadamente: se muestra un mensaje comprensible sin revelar detalles técnicos.
- La configuración necesaria para el registro no está disponible: se informa al usuario sin exponer secretos ni detalles internos.
- La cuenta creada deja de estar disponible para iniciar sesión después de recargar la página o cerrar la pestaña.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE mostrar una pantalla de registro con nombre completo, correo electrónico, contraseña, confirmación de contraseña, aceptación de términos y condiciones y un botón `Crear cuenta`.
- **FR-002**: El sistema DEBE reproducir la estructura visual, la jerarquía y los textos del frame `04 · Registro` de Figma, nodo `31:2`.
- **FR-003**: El nombre completo DEBE incluir nombre y apellido como mínimo, separados por uno o más espacios; los espacios periféricos DEBEN ignorarse.
- **FR-004**: El correo electrónico DEBE ser obligatorio y DEBE tener formato válido y longitud máxima razonable.
- **FR-005**: La contraseña DEBE ser obligatoria, tener al menos ocho caracteres y respetar espacios internos.
- **FR-006**: La confirmación de contraseña DEBE ser obligatoria y DEBE coincidir exactamente con la contraseña.
- **FR-007**: El usuario DEBE aceptar los términos y condiciones antes de completar el registro.
- **FR-008**: El sistema DEBE validar todos los campos antes de iniciar el registro.
- **FR-009**: Los mensajes de validación DEBEN mostrarse junto al campo correspondiente y DEBEN desaparecer al corregir ese campo.
- **FR-010**: Tras un envío inválido, el sistema DEBE mover el foco al primer campo con error.
- **FR-011**: El formulario DEBE poder enviarse con el teclado y DEBE ser operable completamente mediante teclado.
- **FR-012**: Los campos y sus mensajes de error DEBEN estar asociados mediante información que pueda anunciar una tecnología de asistencia.
- **FR-013**: Los datos de contraseña NO DEBEN mostrarse por defecto ni mostrarse en mensajes de éxito o error.
- **FR-014**: Durante el proceso de registro, el botón `Crear cuenta` DEBE mostrar un estado de carga y DEBE impedir envíos adicionales.
- **FR-015**: Ante un registro correcto, el sistema DEBE redirigir al usuario a `/login` y mostrar un mensaje de éxito.
- **FR-016**: El mensaje de éxito DEBE indicar claramente que la cuenta fue creada, sin incluir contraseña ni datos sensibles.
- **FR-017**: La cuenta creada DEBE estar disponible para iniciar sesión durante la sesión actual de la aplicación y DEBE dejar de estar disponible al recargar la página o cerrar la pestaña.
- **FR-018**: El sistema NO DEBE permitir dos cuentas con el mismo correo normalizado durante la sesión actual y DEBE mostrar un error inline sin reemplazar la cuenta existente.
- **FR-019**: El botón de Google DEBE mostrar una alerta con el texto `Próximamente` y NO DEBE iniciar autenticación real.
- **FR-020**: El botón de Apple DEBE mostrar una alerta con el texto `Próximamente` y NO DEBE iniciar autenticación real.
- **FR-021**: Activar las opciones sociales NO DEBE borrar ni modificar los datos ingresados en el formulario.
- **FR-022**: El enlace `¿Ya tienes cuenta? Inicia sesión` DEBE llevar a `/login`.
- **FR-023**: La interfaz DEBE adaptarse a anchos desde 320 px hasta escritorio sin desplazamiento horizontal.
- **FR-024**: En anchos reducidos, el panel de marca puede simplificarse u ocultarse siempre que permanezca visible el acceso al formulario.
- **FR-025**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible y sin detalles técnicos internos.
- **FR-026**: Todo dato ingresado por el usuario DEBE validarse antes de iniciar el registro.
- **FR-027**: En esta demostración, el texto `términos y condiciones` DEBE mostrarse sin enlace hasta que se proporcione la URL oficial de KynWallet. La falta de la URL NO DEBE bloquear el registro de demostración; la aceptación de los términos continúa siendo obligatoria.

### Key Entities

- **Solicitud de registro**: representa el intento de creación de una cuenta y contiene nombre completo, correo electrónico, contraseña, confirmación de contraseña y aceptación de términos.
- **Cuenta creada**: representa el resultado válido del registro y contiene el nombre completo y el correo electrónico del nuevo cliente.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de los campos obligatorios muestra su error correspondiente al enviarse el formulario vacío.
- **SC-002**: El 100 % de los correos con formato inválido definidos en las pruebas muestra el mensaje de correo válido.
- **SC-003**: Una contraseña de siete caracteres se rechaza y una contraseña de ocho caracteres puede pasar la validación.
- **SC-004**: Una confirmación distinta de la contraseña impide el registro en el 100 % de los intentos.
- **SC-005**: Un registro válido completo redirige a `/login` y muestra el mensaje de éxito en menos de dos segundos desde el envío.
- **SC-006**: Google y Apple muestran `Próximamente` en el 100 % de las activaciones de demostración.
- **SC-007**: El formulario conserva todas las funciones y evita desplazamiento horizontal a partir de 320 px de ancho.
- **SC-008**: El recorrido completo puede realizarse utilizando solamente teclado.
- **SC-009**: La revisión visual de escritorio y móvil no encuentra diferencias en textos, jerarquía ni orden de los elementos respecto al frame `31:2`.
- **SC-010**: Los errores y estados de resultado pueden ser anunciados por tecnologías de asistencia.

## Assumptions

- El registro será una demostración funcional: la cuenta se mantendrá en memoria para permitir iniciar sesión en la sesión actual, sin persistir después de recargar o cerrar la pestaña ni integrarse con un proveedor externo.
- El correo se trata sin distinguir mayúsculas y ignorando espacios periféricos.
- La contraseña debe tener entre ocho y 128 caracteres.
- La longitud máxima razonable del nombre completo es de 80 caracteres y debe contener al menos dos palabras separadas por espacios.
- La longitud máxima razonable del correo electrónico es de 254 caracteres.
- La aceptación de términos y condiciones es obligatoria. Por alcance de esta demostración, el texto se muestra sin enlace; la URL oficial se añadirá en una actualización futura y no bloquea esta implementación.
- Google y Apple son elementos visuales de demostración y sus integraciones reales quedan fuera de alcance.
- El flujo finaliza al redirigir a `/login` con un mensaje de éxito.
- Después de una recarga o de cerrar la pestaña, la cuenta registrada deja de estar disponible.

## Out of Scope

- Recuperación de contraseña.
- Integración real con Google o Apple.
- Verificación del correo electrónico.
- Backend, base de datos o almacenamiento permanente.
- Inicio de sesión automático después del registro.
- Bloqueo por intentos fallidos.
- Política avanzada de complejidad de contraseñas.
- Gestión real de aceptación, versión o auditoría de términos y condiciones.
- Enlace al documento legal oficial de términos y condiciones; se añadirá cuando KynWallet proporcione la URL vigente.
- Eliminación o modificación posterior de cuentas.
