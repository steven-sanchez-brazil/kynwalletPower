# Feature Specification: Pantalla de Registro de Usuarios de KynWallet

**Feature Branch**: `feature/register-customers`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero construir la pantalla de Registro de Usuarios para que un nuevo
cliente de KynWallet cree su cuenta y pueda comenzar a usar la billetera digital. El usuario debe
poder ingresar su nombre completo, correo electrónico, contraseña y confirmación de contraseña,
además de marcar una casilla de aceptación de términos y condiciones. La cuenta se crea solo si
todos los campos obligatorios están completos, el correo electrónico tiene un formato válido, la
contraseña tiene al menos 8 caracteres, ambas contraseñas coinciden y los términos y condiciones
fueron aceptados. Al enviar exitosamente, el sistema redirige a la pantalla de inicio de sesión
(`/login`) mostrando un mensaje de confirmación de registro exitoso. Si alguna validación falla al
presionar "Crear cuenta", el usuario ve mensajes de error claros junto a cada campo inválido y no
se envía el formulario. Si el usuario selecciona las opciones de registro con Google o Apple, se
muestra una alerta con el texto "Próximamente". Si ya tiene cuenta, puede usar el enlace "¿Ya
tienes cuenta? Inicia sesión" para navegar a `/login`. La vista debe adaptarse a escritorio (dos
paneles: panel promocional de marca a la izquierda y formulario a la derecha) y móvil (solo el
formulario). Queda fuera de alcance la integración real con proveedores OAuth (Google/Apple), el
envío real de correos de verificación y la recuperación de contraseña."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`, archivo
`LTJT19aRX4Dp7bZtJa92M7`, 1440 × 1024). Panel de marca (logo KynWallet, titular "Comienza tu camino
financiero.", texto de apoyo "Crea tu cuenta en minutos y empieza a enviar, recibir y administrar
tu dinero desde cualquier lugar." y tarjeta ilustrativa "Kyn Card") y panel de formulario ("Crea tu
cuenta", "Completa tus datos para comenzar", campos Nombre completo, Correo electrónico,
Contraseña y Confirmar contraseña con control de visibilidad, casilla "Acepto los términos y
condiciones", botón "Crear cuenta", acceso con Google y Apple y enlace "¿Ya tienes cuenta? Inicia
sesión").

## Clarifications

### Session 2026-12-01

- Q: ¿Cómo debe responder el registro cuando el correo ya pertenece a una cuenta existente? → A:
  Mensaje genérico sin confirmar existencia: "No pudimos crear la cuenta. Revisa tus datos o
  inicia sesión." (sin marcar el campo de correo).
- Q: ¿Qué caracteres y longitud mínima acepta el campo "Nombre completo"? → A: Entre 2 y 100
  caracteres; solo letras (incluye tildes y ñ), espacios, apóstrofe, guion y punto. Mensaje:
  "Ingresa un nombre válido".
- Q: ¿Qué permisos o rol tiene una cuenta recién registrada? → A: Se asigna un rol fijo "Cliente"
  a toda cuenta nueva, como atributo de la cuenta (preparado para futuros roles).
- Q: ¿Qué eventos del registro deben quedar registrados y con qué contenido? → A: Se registra un
  evento estructurado por intento (éxito, validación fallida, rechazo por cuenta existente,
  servicio no disponible) con solo tipo de evento y marca de tiempo; nunca nombre, correo ni
  contraseña.
- Q: ¿Cómo debe verificarse el criterio SC-005 y la espera simulada de "aprox. 1 segundo"
  (FR-011)? → A: Reemplazar SC-005 por un criterio automatizable (el flujo completo de registro
  válido y el de errores se completan solo con teclado en una prueba automatizada) y fijar la
  espera simulada en exactamente 1 segundo, controlable en las pruebas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero completar el formulario de registro con mis datos y
aceptar los términos y condiciones, para crear mi cuenta y poder comenzar a usar la billetera.

**Why this priority**: es el propósito central de la pantalla; sin este flujo no existe valor
demostrable.

**Independent Test**: se completan los cuatro campos con valores válidos, se marca la casilla de
términos y se presiona "Crear cuenta"; se verifica que la aplicación muestra la pantalla de inicio
de sesión (`/login`) con el mensaje de registro exitoso.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario ingresa un nombre completo, un
   correo con formato válido, una contraseña de al menos 8 caracteres, la misma contraseña en
   "Confirmar contraseña", marca "Acepto los términos y condiciones" y presiona "Crear cuenta",
   **Then** el sistema crea la cuenta y redirige a `/login`, donde se muestra un mensaje de
   confirmación de registro exitoso.
2. **Given** el usuario envió el formulario con datos válidos, **When** el registro está en curso,
   **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no admite
   envíos adicionales.
3. **Given** el usuario escribe el correo con mayúsculas o espacios al inicio o final, **When**
   envía el formulario con datos válidos, **Then** el correo se registra sin espacios periféricos
   y sin distinguir mayúsculas.
4. **Given** el usuario está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
5. **Given** el usuario fue redirigido a `/login` tras registrarse, **When** inicia sesión con el
   correo y la contraseña con los que se registró, **Then** el acceso es exitoso.

---

### User Story 2 - Recibir retroalimentación ante datos inválidos (Priority: P1)

Como usuario, quiero ver mensajes claros junto a cada campo que no cumple las reglas, para
corregirlos y completar mi registro sin confusión.

**Why this priority**: el requerimiento exige que el formulario no se envíe con datos inválidos y
que los errores sean claros; es indispensable para un registro confiable.

**Independent Test**: se presiona "Crear cuenta" con el formulario vacío y luego con cada regla
incumplida por separado, y se verifica el mensaje asociado a cada campo y que no se crea la cuenta.

**Acceptance Scenarios**:

1. **Given** el formulario vacío, **When** el usuario presiona "Crear cuenta", **Then** se muestran
   mensajes junto a cada campo obligatorio ("Ingresa tu nombre completo", "Ingresa tu correo
   electrónico", "Ingresa tu contraseña", "Confirma tu contraseña") y junto a la casilla ("Debes
   aceptar los términos y condiciones"), no se crea la cuenta y el foco se mueve al primer campo
   con error.
2. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
3. **Given** una contraseña con menos de 8 caracteres, **When** el usuario envía el formulario,
   **Then** se muestra "La contraseña debe tener al menos 8 caracteres" junto al campo y no se crea
   la cuenta.
4. **Given** una contraseña y una confirmación distintas, **When** el usuario envía el formulario,
   **Then** se muestra "Las contraseñas no coinciden" junto a "Confirmar contraseña" y no se crea
   la cuenta.
5. **Given** la casilla de términos y condiciones sin marcar, **When** el usuario envía el
   formulario, **Then** se muestra "Debes aceptar los términos y condiciones" junto a la casilla y
   no se crea la cuenta.
6. **Given** un campo con mensaje de validación, **When** el usuario corrige el valor (o marca la
   casilla), **Then** el mensaje de ese campo desaparece.
7. **Given** un campo con error, **When** el campo es leído por un lector de pantalla, **Then** se
   anuncia el mensaje de error asociado a ese campo.
8. **Given** el correo ingresado ya pertenece a una cuenta existente, **When** el usuario envía el
   formulario con el resto de datos válidos, **Then** se muestra una alerta general "No pudimos
   crear la cuenta. Revisa tus datos o inicia sesión." (sin indicar qué dato falló ni marcar el
   campo de correo), no se crea otra cuenta y los datos ingresados se conservan.

---

### User Story 3 - Ir a iniciar sesión si ya tengo cuenta (Priority: P2)

Como usuario que ya tiene cuenta, quiero navegar a la pantalla de inicio de sesión desde el
registro, para acceder sin completar un formulario innecesario.

**Why this priority**: evita que un cliente existente quede bloqueado en el registro, pero el
flujo principal (P1) es demostrable sin ella.

**Independent Test**: se activa el enlace "Inicia sesión" en la pantalla de registro y se verifica
que se muestra `/login` sin mensaje de registro exitoso.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "¿Ya tienes cuenta? Inicia
   sesión", **Then** la aplicación navega a `/login` y no muestra el mensaje de registro exitoso.
2. **Given** la pantalla de inicio de sesión, **When** el usuario activa el enlace "Regístrate",
   **Then** la aplicación navega a la pantalla de registro.
3. **Given** el enlace "Inicia sesión", **When** el usuario lo opera solo con teclado, **Then**
   puede alcanzarlo y activarlo.

---

### User Story 4 - Registro con Google o Apple no disponible (Priority: P3)

Como usuario, quiero que las opciones de registro con Google y Apple me informen que llegarán
próximamente, para no quedar con la impresión de que la pantalla falló.

**Why this priority**: garantiza fidelidad al diseño de referencia sin ampliar el alcance
funcional (YAGNI); la integración con proveedores externos está fuera de alcance.

**Independent Test**: se activa cada botón y se verifica la alerta "Próximamente" sin pérdida de
los datos ya ingresados.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "Google" o "Apple", **Then** se
   muestra una alerta con el texto "Próximamente" y no se crea ninguna cuenta.
2. **Given** datos ya ingresados en el formulario, **When** se muestra la alerta, **Then** los
   datos se conservan sin cambios.

---

### User Story 5 - Mostrar u ocultar las contraseñas (Priority: P3)

Como usuario, quiero poder ver temporalmente lo que escribí en los campos de contraseña, para
confirmar que los ingresé correctamente.

**Why this priority**: es una mejora de conveniencia presente en el diseño, no imprescindible para
crear la cuenta.

**Independent Test**: se escribe una contraseña, se activa el control de visibilidad del campo y
se verifica que el texto se muestra; se vuelve a activar y se oculta.

**Acceptance Scenarios**:

1. **Given** una contraseña ingresada y oculta, **When** el usuario activa el control de
   visibilidad de ese campo, **Then** el texto se muestra legible y el control indica "Ocultar
   contraseña".
2. **Given** la contraseña visible, **When** el usuario vuelve a activar el control, **Then** el
   texto se oculta y el control indica "Mostrar contraseña".
3. **Given** los campos "Contraseña" y "Confirmar contraseña", **When** el usuario activa el
   control de uno, **Then** el otro campo no cambia de visibilidad.
4. **Given** los controles de visibilidad, **When** el usuario los opera solo con teclado,
   **Then** puede alcanzarlos y activarlos, y su estado es anunciado por tecnologías de
   asistencia.

---

### User Story 6 - Usar el registro en escritorio y en móvil (Priority: P2)

Como usuario, quiero que la pantalla se adapte a mi dispositivo, para poder registrarme cómodamente
desde un computador o un teléfono.

**Why this priority**: el requerimiento exige explícitamente ambos formatos; sin ella el registro
sería inutilizable en móvil.

**Independent Test**: se visualiza la pantalla en un ancho de escritorio y en uno de móvil, y se
verifica la composición y que el registro se completa en ambos.

**Acceptance Scenarios**:

1. **Given** un ancho de escritorio, **When** se muestra la pantalla de registro, **Then** se ven
   dos paneles: el panel promocional de marca a la izquierda y el formulario a la derecha.
2. **Given** un ancho de móvil, **When** se muestra la pantalla de registro, **Then** se ve solo el
   formulario, sin el panel promocional, con el nombre de la marca todavía identificable.
3. **Given** un ancho desde 320 px hasta escritorio, **When** el usuario completa el registro,
   **Then** no hay desplazamiento horizontal y todos los controles son utilizables.

---

### Edge Cases

- El usuario presiona "Crear cuenta" varias veces seguidas: solo se procesa un intento.
- El nombre o el correo contienen espacios al inicio o al final: se ignoran al validar y registrar.
- Un nombre compuesto solo por espacios se considera vacío.
- La contraseña contiene espacios: se respetan tal cual, sin recortarlos.
- Nombre con caracteres fuera de la lista de permitidos (por ejemplo, dígitos, `<` o `>`) o con
  menos de 2 caracteres: se rechaza con "Ingresa un nombre válido" y no se crea la cuenta.
- Nombre, correo o contraseña exceden longitudes razonables (nombre > 100 caracteres, correo > 254,
  contraseña > 128): se rechaza con mensaje de validación y no se crea la cuenta.
- El usuario pega texto en los campos: se acepta y se valida igual que el texto escrito.
- La confirmación coincide con la contraseña y luego el usuario modifica la contraseña: se vuelve
  a evaluar la coincidencia al validar.
- El usuario accede directamente a `/login`: no se muestra el mensaje de registro exitoso; este
  solo aparece al llegar desde un registro completado.
- El usuario recarga la página tras ser redirigido a `/login`: el mensaje de registro exitoso ya no
  se muestra.
- El usuario usa los botones de navegación del navegador (atrás/adelante) entre `/login` y la
  pantalla de registro: se muestra la pantalla correspondiente a cada dirección.
- El almacén de cuentas no está disponible: se muestra "Servicio de registro no disponible. Intenta
  más tarde." sin exponer detalles internos y los datos ingresados se conservan.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La pantalla DEBE reproducir la estructura, textos y jerarquía visual del diseño de
  referencia de Figma (`04 · Registro`), aplicando el sistema de diseño corporativo y los
  componentes existentes cuando existan (Constitución 8.5 y 8.6).
- **FR-002**: La pantalla DEBE ser accesible en una dirección propia de registro y permitir
  ingresar nombre completo, correo electrónico, contraseña y confirmación de contraseña, y marcar
  la casilla de aceptación de términos y condiciones.
- **FR-003**: El sistema DEBE validar que el nombre completo sea obligatorio (ignorando espacios
  periféricos), tenga entre 2 y 100 caracteres y contenga solo letras (incluidas tildes y ñ),
  espacios, apóstrofe, guion y punto; de lo contrario DEBE mostrar "Ingresa un nombre válido".
- **FR-004**: El sistema DEBE validar que el correo sea obligatorio, tenga formato de correo válido
  y no exceda 254 caracteres.
- **FR-005**: El sistema DEBE validar que la contraseña sea obligatoria y tenga entre 8 y 128
  caracteres.
- **FR-006**: El sistema DEBE validar que la confirmación sea obligatoria y coincida exactamente con
  la contraseña.
- **FR-007**: El sistema DEBE validar que la casilla de términos y condiciones esté marcada.
- **FR-008**: El sistema DEBE mostrar cada mensaje de validación junto al campo (o casilla)
  correspondiente, al salir del campo y al intentar enviar, y DEBE ocultarlo cuando el valor se
  corrija.
- **FR-009**: El sistema NO DEBE crear la cuenta ni enviar el formulario mientras exista algún
  error de validación; al intentar enviar con errores, el foco DEBE moverse al primer campo con
  error.
- **FR-010**: El sistema NO DEBE permitir dos cuentas con el mismo correo (sin distinguir
  mayúsculas ni espacios periféricos); ante un correo ya registrado DEBE mostrar una alerta general
  con el mensaje "No pudimos crear la cuenta. Revisa tus datos o inicia sesión.", que NO DEBE
  confirmar que el correo existe ni marcar el campo de correo, y DEBE conservar los datos
  ingresados.
- **FR-011**: Con datos válidos, el sistema DEBE crear la cuenta simulando el registro con una
  espera de exactamente 1 segundo (controlable en las pruebas automatizadas) con indicador de
  carga, durante la cual el envío queda deshabilitado.
- **FR-012**: Tras un registro exitoso, el sistema DEBE redirigir a `/login` y mostrar allí un
  mensaje de confirmación de registro exitoso, anunciado automáticamente a tecnologías de
  asistencia; el mensaje solo DEBE mostrarse cuando se llega desde un registro completado.
- **FR-013**: La cuenta recién creada DEBE poder usarse para iniciar sesión en la pantalla de
  inicio de sesión durante la misma sesión de uso de la aplicación (sin recargar la página).
- **FR-014**: El sistema NO DEBE registrar ni mostrar las contraseñas en mensajes, registros de
  diagnóstico, URL ni almacenamiento persistente del navegador, y NO DEBE incluirlas en el mensaje
  de confirmación.
- **FR-015**: Los campos de contraseña DEBEN ocultar los caracteres por defecto y ofrecer, cada uno,
  un control accesible e independiente para mostrarlos u ocultarlos.
- **FR-016**: Las opciones "Google" y "Apple" DEBEN mostrarse según el diseño y, al activarse,
  mostrar una alerta con el texto "Próximamente", sin crear cuentas ni perder los datos ingresados.
- **FR-017**: El enlace "¿Ya tienes cuenta? Inicia sesión" DEBE navegar a `/login` sin mostrar el
  mensaje de registro exitoso.
- **FR-018**: El enlace "Regístrate" de la pantalla de inicio de sesión DEBE navegar a la pantalla
  de registro, reemplazando su aviso actual de "Función no disponible en esta demostración".
- **FR-019**: La pantalla DEBE adaptarse a anchos desde 320 px hasta escritorio sin desplazamiento
  horizontal: en escritorio se muestran dos paneles (panel promocional de marca a la izquierda y
  formulario a la derecha) y en móvil solo el formulario, manteniendo la marca identificable.
- **FR-020**: El formulario DEBE poder enviarse con la tecla Enter y operarse completamente con
  teclado, con orden de foco lógico y foco visible.
- **FR-021**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas a cada campo, errores
  anunciados por tecnologías de asistencia, alertas y mensajes de resultado anunciados de forma
  automática y contraste suficiente (Constitución 8.4).
- **FR-022**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible para el usuario,
  sin revelar detalles técnicos, conservando los datos ingresados.
- **FR-023**: El panel promocional de marca DEBE mostrar los textos propios de la pantalla de
  registro ("Comienza tu camino financiero." y su texto de apoyo), manteniendo el resto de su
  composición (logo y tarjeta ilustrativa) igual que en el inicio de sesión.
- **FR-024**: El sistema DEBE asignar el rol fijo "Cliente" a toda cuenta creada por registro; el
  formulario NO DEBE permitir enviar ni definir un rol o privilegio, y cualquier valor de rol
  recibido junto con los datos del formulario DEBE ignorarse.
- **FR-025**: El sistema DEBE registrar un evento estructurado por cada intento de registro, con
  uno de estos tipos: cuenta creada, validación fallida, rechazo por cuenta existente o servicio
  no disponible. Cada evento DEBE contener únicamente el tipo de evento y la marca de tiempo; NO
  DEBE incluir nombre, correo, contraseña ni ningún otro valor ingresado por el usuario.

### Key Entities

- **Cuenta de usuario**: representa a un cliente registrado. Atributos: nombre completo, correo
  electrónico (identificador único, sin distinguir mayúsculas ni espacios periféricos), contraseña
  y rol. El rol de toda cuenta creada por registro es siempre "Cliente"; lo asigna el sistema y no
  puede ser indicado ni modificado desde el formulario. Se conserva únicamente durante la sesión de
  uso de la aplicación; no hay persistencia entre recargas.
- **Solicitud de registro**: datos ingresados en el formulario (nombre completo, correo,
  contraseña, confirmación y aceptación de términos) y su resultado: error de validación, correo
  no se pudo crear (por ejemplo, correo ya registrado), servicio no disponible o cuenta creada. No
  se persiste.
- **Aviso de registro exitoso**: confirmación transitoria que acompaña la redirección a `/login`;
  no se conserva tras recargar ni al volver a visitar la pantalla.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario con datos válidos completa el registro en menos de 60 segundos desde que
  la pantalla se muestra.
- **SC-002**: Tras presionar "Crear cuenta" con datos válidos, el usuario ve la pantalla de inicio
  de sesión con el mensaje de confirmación en un máximo de 2 segundos.
- **SC-003**: El 100 % de los intentos con al menos una regla incumplida muestran un mensaje junto
  a cada campo inválido y no crean ninguna cuenta.
- **SC-004**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican
  mediante pruebas automatizadas que pasan.
- **SC-005**: Una prueba automatizada completa solo con teclado tanto el flujo de registro válido
  (hasta ver el aviso de éxito en `/login`) como el flujo con errores de validación (hasta
  corregirlos y registrarse), sin usar el ratón.
- **SC-006**: La pantalla no presenta incumplimientos WCAG 2.1 AA en una auditoría automatizada de
  accesibilidad y es operable solo con teclado.
- **SC-007**: La revisión visual frente al diseño de Figma no detecta diferencias en textos, orden
  de elementos ni jerarquía visual en escritorio, y el formulario es completamente utilizable en un
  ancho de 320 px.
- **SC-008**: El análisis de secretos no detecta credenciales en el código fuente versionado.

## Assumptions

- La funcionalidad es exclusivamente del lado del cliente: no hay backend, base de datos ni envío
  real de correos; las cuentas creadas viven solo durante la sesión de uso de la aplicación y se
  pierden al recargar la página, igual que el alcance de la demostración de inicio de sesión
  (`001-login-billetera`).
- Las cuentas creadas conviven con las cuentas de demostración existentes; un correo de una cuenta
  de demostración también cuenta como "ya registrado".
- La dirección de la pantalla de registro es `/registro`; la de inicio de sesión es `/login`. Hoy
  la aplicación no tiene enrutamiento, por lo que esta funcionalidad requiere que la pantalla de
  inicio de sesión pase a ser accesible en `/login`.
- La política de contraseña (8 a 128 caracteres) aplica solo a la validación de formato, sin reglas
  de complejidad adicionales.
- No existe documento de términos y condiciones: el texto "términos y condiciones" se muestra como
  enlace según el diseño y, al activarse, muestra el aviso "Próximamente" sin pérdida de datos.
- El mensaje de registro exitoso propuesto es "¡Registro exitoso! Ya puedes iniciar sesión."
- Quedan fuera de alcance: la integración real con proveedores OAuth (Google/Apple), el envío real
  de correos de verificación, la recuperación de contraseña, el bloqueo por intentos y la sesión
  persistente.
- El idioma de la interfaz es español.
- El diseño de referencia corresponde a escritorio (1440 × 1024); la adaptación a móvil se deriva
  del mismo diseño y del comportamiento ya adoptado en la pantalla de inicio de sesión.
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE
  alinearse con ellos (Constitución, Principio VI).
