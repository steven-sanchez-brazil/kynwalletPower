# Feature Specification: Pantalla de Registro de Usuarios de KynWallet

**Feature Branch**: `feature/registro-luis-huarcaya`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de
KynWallet cree su cuenta, como parte de la campaña de captación. El usuario debe poder ingresar su
nombre completo, correo electrónico, contraseña y confirmación de contraseña, y aceptar los
términos y condiciones. La cuenta se crea solo si todos los campos son válidos: correo con formato
válido, contraseña de al menos 8 caracteres, contraseñas que coinciden y términos aceptados. Si
algo falla, el usuario ve el mensaje junto al campo correspondiente. Al registrarse con éxito, el
usuario va a la pantalla de inicio de sesión y ve un mensaje de éxito. Google y Apple muestran
'Próximamente'. El enlace '¿Ya tienes cuenta? Inicia sesión' lleva al inicio de sesión. Debe verse
en dos paneles en escritorio y solo el formulario en móvil. Queda fuera de alcance el registro con
Google/Apple, la verificación del correo y cualquier servicio backend o base de datos."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`) del archivo
[Billetera Virtual - Prototipos](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=31-2).
Compuesto por un panel de marca (logo KynWallet, titular "Comienza tu camino financiero.", texto
de apoyo y tarjeta ilustrativa) y un panel de formulario ("Crea tu cuenta", "Completa tus datos
para comenzar", campos Nombre completo, Correo electrónico, Contraseña y Confirmar contraseña con
control de visibilidad, casilla "Acepto los términos y condiciones", botón "Crear cuenta",
separador "o regístrate con", botones Google y Apple, y enlace "¿Ya tienes cuenta? Inicia
sesión").

**Documentos relacionados**: [001-login-billetera](../001-login-billetera/spec.md) (pantalla de
inicio de sesión a la que se redirige y cuyas reglas de correo y contraseña se reutilizan).

## Clarifications

### Session 2026-12-01

- Q: Si el correo ingresado ya pertenece a una cuenta, ¿se informa de forma específica o con un
  mensaje genérico? → A: Mensaje específico "Ya existe una cuenta con este correo" junto al campo
  de correo. Es el comportamiento esperado en un registro; la privacidad del inicio de sesión
  (mensaje genérico, 001 FR-010) no se ve afectada.
- Q: ¿La cuenta creada debe poder usarse para iniciar sesión? → A: Sí. La cuenta queda disponible
  para el inicio de sesión mientras la página siga abierta (sin recargar); al recargar se pierde,
  porque no hay persistencia. Las cuentas de demostración existentes y las registradas forman un
  único conjunto de cuentas, contra el que también se comprueba el correo duplicado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero registrar mi nombre, correo y contraseña y aceptar los
términos, para tener una cuenta con la que pueda iniciar sesión.

**Why this priority**: es el objetivo de la campaña de captación; sin este flujo la pantalla no
entrega valor.

**Independent Test**: se completan los cuatro campos con datos válidos, se marca la casilla de
términos, se presiona "Crear cuenta" y se verifica que el usuario llega a la pantalla de inicio de
sesión con el mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario completa nombre, correo,
   contraseña y confirmación con datos válidos, acepta los términos y presiona "Crear cuenta",
   **Then** el sistema crea la cuenta y lleva al usuario a la pantalla de inicio de sesión, donde
   ve el mensaje "Tu cuenta fue creada. Inicia sesión para continuar."
2. **Given** el usuario envió el formulario con datos válidos, **When** la creación de la cuenta
   está en curso, **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado
   y no admite envíos adicionales.
3. **Given** el usuario está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
4. **Given** el usuario escribió el correo con mayúsculas o espacios al inicio o al final,
   **When** se crea la cuenta, **Then** el correo se guarda sin espacios periféricos y sin
   distinguir mayúsculas.
5. **Given** el mensaje de éxito en la pantalla de inicio de sesión, **When** el usuario empieza
   a escribir en el formulario de inicio de sesión, **Then** el mensaje de éxito desaparece.
6. **Given** el usuario envió datos válidos, **When** la creación de la cuenta falla por un error
   inesperado, **Then** se muestra "No pudimos crear tu cuenta. Intenta más tarde." sin detalles
   técnicos, el usuario permanece en el registro, se conservan nombre, correo y casilla de
   términos, y los campos de contraseña y confirmación se vacían.
7. **Given** cualquier resultado del registro (éxito o error), **When** se revisan la dirección
   (URL), los mensajes en pantalla y los registros de diagnóstico, **Then** la contraseña no
   aparece en ninguno de ellos.
8. **Given** una cuenta recién creada y la página sin recargar, **When** el usuario inicia sesión
   con ese correo y esa contraseña, **Then** accede y ve la bienvenida con el nombre completo que
   registró.
9. **Given** un correo que ya pertenece a una cuenta (de demostración o registrada en la sesión),
   incluso escrito con otras mayúsculas o con espacios periféricos, **When** el usuario envía el
   formulario con el resto de datos válidos, **Then** no se crea la cuenta, se muestra "Ya existe
   una cuenta con este correo" junto al campo de correo, el foco va a ese campo, se conservan
   los demás datos y los campos de contraseña y confirmación se vacían.

---

### User Story 2 - Validar los datos antes de crear la cuenta (Priority: P1)

Como nuevo cliente, quiero que el formulario me indique en cada campo qué dato falta o es
incorrecto, para corregirlo antes de enviar.

**Why this priority**: el requerimiento de negocio exige que la cuenta se cree solo con datos
válidos; sin validación el flujo P1 podría crear cuentas inválidas.

**Independent Test**: se envía el formulario vacío, luego con un correo mal formado, una
contraseña corta y contraseñas distintas, y se verifica el mensaje junto a cada campo.

**Acceptance Scenarios**:

1. **Given** todos los campos vacíos y la casilla sin marcar, **When** el usuario presiona
   "Crear cuenta", **Then** se muestran los mensajes "Ingresa tu nombre completo", "Ingresa tu
   correo electrónico", "Ingresa tu contraseña", "Confirma tu contraseña" y "Debes aceptar los
   términos y condiciones" junto a cada elemento, no se crea la cuenta y el foco se mueve al
   primer elemento con error.
2. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
3. **Given** una contraseña con menos de 8 caracteres, **When** el usuario sale del campo o envía
   el formulario, **Then** se muestra "La contraseña debe tener al menos 8 caracteres".
4. **Given** una confirmación distinta de la contraseña, **When** el usuario sale del campo de
   confirmación o envía el formulario, **Then** se muestra "Las contraseñas no coinciden" en el
   campo de confirmación.
5. **Given** el mensaje "Las contraseñas no coinciden", **When** el usuario modifica la
   contraseña o la confirmación hasta que coincidan, **Then** el mensaje desaparece.
6. **Given** un campo con mensaje de validación, **When** el usuario corrige el valor, **Then**
   el mensaje de ese campo desaparece.
7. **Given** un campo con error, **When** es leído por un lector de pantalla, **Then** se anuncia
   el mensaje de error asociado a ese campo.
8. **Given** un nombre compuesto solo por espacios, **When** el usuario envía el formulario,
   **Then** se trata como vacío y se muestra "Ingresa tu nombre completo".
9. **Given** un nombre de más de 80 caracteres, **When** el usuario sale del campo o envía el
   formulario, **Then** se muestra "El nombre no puede superar 80 caracteres" y no se crea la
   cuenta.
10. **Given** la casilla de términos con el mensaje "Debes aceptar los términos y condiciones",
    **When** el usuario la marca, **Then** el mensaje desaparece.

---

### User Story 3 - Volver al inicio de sesión (Priority: P2)

Como cliente que ya tiene cuenta, quiero ir al inicio de sesión desde el registro, y como
cliente nuevo quiero llegar al registro desde el inicio de sesión, para moverme entre ambas
pantallas sin perderme.

**Why this priority**: es parte del requerimiento y conecta el registro con el login existente,
pero el registro (P1) es demostrable sin esta navegación.

**Independent Test**: se activa "Inicia sesión" en el registro y se verifica que se muestra la
pantalla de inicio de sesión; se activa "Regístrate" en el inicio de sesión y se verifica que se
muestra el registro.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "Inicia sesión" en el texto
   "¿Ya tienes cuenta? Inicia sesión", **Then** se muestra la pantalla de inicio de sesión en la
   dirección `/login`, sin mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** el usuario activa "Regístrate", **Then**
   se muestra la pantalla de registro con el formulario vacío.
3. **Given** el usuario navegó entre pantallas, **When** usa el botón "Atrás" del navegador,
   **Then** vuelve a la pantalla anterior.
4. **Given** el usuario abre directamente la dirección de la pantalla de registro o de `/login`,
   **When** la página carga, **Then** se muestra la pantalla correspondiente.

---

### User Story 4 - Registrarse desde escritorio o móvil (Priority: P2)

Como cliente que llega desde la campaña en cualquier dispositivo, quiero que el registro se vea y
funcione bien tanto en escritorio como en el celular, para crear mi cuenta desde donde esté.

**Why this priority**: la campaña de captación llega también a móviles y el requerimiento lo
exige; aun así, el flujo P1 es demostrable en escritorio sin esta adaptación.

**Independent Test**: se abre el registro con anchos de 1440 px, 768 px, 375 px y 320 px y se
verifica la disposición de los paneles y que el formulario completo se pueda usar.

**Acceptance Scenarios**:

1. **Given** una ventana de escritorio (1440 px), **When** se abre el registro, **Then** se
   muestran dos paneles: a la izquierda el panel de marca y a la derecha el formulario.
2. **Given** una ventana móvil (375 px), **When** se abre el registro, **Then** se muestra solo
   el formulario, sin el panel de marca.
3. **Given** una ventana de 320 px, **When** el usuario completa y envía el formulario, **Then**
   todos los campos, la casilla, los botones y los enlaces son visibles y utilizables sin
   desplazamiento horizontal.
4. **Given** el usuario cambia el tamaño de la ventana con datos ingresados, **When** cruza el
   ancho en que cambia la disposición, **Then** los datos ingresados y los mensajes se conservan.

---

### User Story 5 - Opciones de registro no disponibles (Priority: P3)

Como usuario, quiero que los elementos del diseño que aún no funcionan me avisen que llegarán
pronto, para no pensar que la pantalla tiene un error.

**Why this priority**: da fidelidad al diseño sin ampliar el alcance funcional (YAGNI).

**Independent Test**: se activa Google, Apple y el enlace "términos y condiciones" y se verifica
el aviso.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "Google" o "Apple", **Then** se
   muestra el aviso "Próximamente" y la pantalla conserva los datos ingresados.
2. **Given** la pantalla de registro, **When** el usuario activa el enlace "términos y
   condiciones", **Then** se muestra el aviso "Próximamente" sin cambiar el estado de la casilla.

---

### User Story 6 - Mostrar u ocultar las contraseñas (Priority: P3)

Como usuario, quiero ver temporalmente la contraseña y su confirmación, para comprobar que las
escribí bien.

**Why this priority**: mejora de conveniencia presente en el diseño, no imprescindible.

**Independent Test**: se escribe una contraseña, se activa el control de visibilidad y se
verifica que se muestra; se vuelve a activar y se oculta. Igual para la confirmación.

**Acceptance Scenarios**:

1. **Given** una contraseña oculta, **When** el usuario activa su control de visibilidad,
   **Then** la contraseña se muestra y el control indica "Ocultar contraseña"; la confirmación no
   cambia.
2. **Given** el control de visibilidad, **When** el usuario lo opera solo con teclado, **Then**
   puede alcanzarlo y activarlo, y su estado es anunciado por tecnologías de asistencia.

---

### Edge Cases

- El usuario presiona "Crear cuenta" varias veces seguidas: solo se procesa un envío.
- El correo ya pertenece a una cuenta existente: se muestra "Ya existe una cuenta con este
  correo" junto al campo de correo (ver Clarifications, US1-9).
- El usuario recarga la página después de registrarse: la cuenta creada deja de existir y ya no
  permite iniciar sesión (no hay persistencia).
- El nombre tiene espacios al inicio o al final: se ignoran; los espacios internos se conservan.
- El nombre contiene tildes, ñ, apóstrofos o guiones (por ejemplo, "María José Peña-O'Neill"):
  se acepta.
- La contraseña contiene espacios: se respetan tal cual, sin recortarlos, tanto en la contraseña
  como en la confirmación.
- El usuario cambia la contraseña después de escribir una confirmación que coincidía: la
  confirmación se vuelve a evaluar y, si ya no coincide, se muestra "Las contraseñas no
  coinciden".
- Nombre de más de 80 caracteres, correo de más de 254 o contraseña de más de 128: se rechaza con
  mensaje de validación y no se crea la cuenta.
- El usuario pega texto en los campos: se acepta y se valida igual que el texto escrito.
- La creación de la cuenta falla por un error inesperado: se muestra "No pudimos crear tu cuenta.
  Intenta más tarde." sin detalles técnicos y se conservan los datos ingresados, excepto las
  contraseñas.
- El usuario recarga la pantalla de inicio de sesión tras el registro: el mensaje de éxito ya no
  se muestra.
- Ventana estrecha (móvil): solo se muestra el formulario, completamente utilizable desde 320 px
  sin desplazamiento horizontal.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La pantalla DEBE reproducir la estructura, textos y jerarquía visual del frame de
  Figma `04 · Registro`, con el mismo sistema de diseño de la pantalla de inicio de sesión.
- **FR-002**: El formulario DEBE permitir ingresar nombre completo, correo electrónico,
  contraseña y confirmación de contraseña, cada campo con su etiqueta visible.
- **FR-003**: El sistema DEBE validar que el nombre completo sea obligatorio (sin contar espacios
  periféricos) y no exceda 80 caracteres.
- **FR-004**: El sistema DEBE validar el correo con las mismas reglas del inicio de sesión:
  obligatorio, formato de correo válido y como máximo 254 caracteres.
- **FR-005**: El sistema DEBE validar la contraseña con las mismas reglas del inicio de sesión:
  obligatoria y entre 8 y 128 caracteres.
- **FR-006**: El sistema DEBE validar que la confirmación sea obligatoria y coincida exactamente
  con la contraseña.
- **FR-007**: El sistema DEBE exigir que la casilla "Acepto los términos y condiciones" esté
  marcada para crear la cuenta; la casilla DEBE iniciar sin marcar.
- **FR-008**: Los mensajes de validación DEBEN mostrarse junto al elemento correspondiente al
  salir del campo y al intentar enviar, y DEBEN ocultarse cuando el valor se corrija.
- **FR-009**: El sistema NO DEBE crear la cuenta mientras existan errores de validación; al
  intentar enviar con errores, el foco DEBE moverse al primer elemento con error.
- **FR-010**: La creación de la cuenta DEBE simularse sin servicios backend ni base de datos,
  con una espera breve (aprox. 1 segundo) e indicador de carga, durante la cual el envío queda
  deshabilitado.
- **FR-011**: Tras crear la cuenta, el sistema DEBE llevar al usuario a la pantalla de inicio de
  sesión (`/login`) y mostrar allí el mensaje de éxito "Tu cuenta fue creada. Inicia sesión para
  continuar.", anunciado por tecnologías de asistencia.
- **FR-012**: La cuenta creada DEBE quedar disponible para iniciar sesión mientras la página siga
  abierta, en el mismo conjunto que las cuentas de demostración; NO DEBE conservarse al recargar
  ni guardarse en el almacenamiento del navegador.
- **FR-012a**: El sistema NO DEBE crear una cuenta con un correo que ya pertenezca a otra cuenta
  (comparado sin distinguir mayúsculas y sin espacios periféricos); en ese caso DEBE mostrar "Ya
  existe una cuenta con este correo" junto al campo de correo.
- **FR-013**: Los botones "Google" y "Apple" y el enlace "términos y condiciones" DEBEN mostrarse
  según el diseño y, al activarse, informar "Próximamente" sin perder los datos ingresados.
- **FR-014**: El texto "¿Ya tienes cuenta? Inicia sesión" DEBE llevar a la pantalla de inicio de
  sesión (`/login`).
- **FR-015**: El enlace "Regístrate" de la pantalla de inicio de sesión DEBE llevar a la pantalla
  de registro (reemplaza el aviso "Función no disponible en esta demostración" definido en
  001-login-billetera, FR-016, solo para ese enlace).
- **FR-016**: Cada pantalla DEBE tener su propia dirección, accesible de forma directa y
  compatible con los botones "Atrás" y "Adelante" del navegador.
- **FR-017**: Los campos de contraseña y confirmación DEBEN ocultar los caracteres por defecto y
  ofrecer cada uno un control accesible e independiente para mostrarlos u ocultarlos.
- **FR-018**: El sistema NO DEBE registrar ni mostrar las contraseñas en mensajes, registros de
  diagnóstico, direcciones (URL) ni almacenamiento del navegador.
- **FR-019**: El formulario DEBE poder enviarse con la tecla Enter y operarse completamente con
  teclado, con orden de foco lógico y foco visible.
- **FR-020**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas a cada campo,
  errores anunciados por tecnologías de asistencia, avisos anunciados automáticamente y
  contraste suficiente.
- **FR-021**: En escritorio la pantalla DEBE mostrar dos paneles (marca y formulario); en anchos
  reducidos (móvil) DEBE mostrar solo el formulario, sin desplazamiento horizontal desde 320 px.
- **FR-022**: Los errores inesperados al crear la cuenta DEBEN mostrarse con un mensaje
  comprensible ("No pudimos crear tu cuenta. Intenta más tarde."), sin revelar detalles técnicos.

### Key Entities

- **Solicitud de registro**: datos que el usuario ingresa en el formulario: nombre completo,
  correo, contraseña, confirmación y aceptación de términos. La confirmación y la aceptación solo
  sirven para validar; no forman parte de la cuenta.
- **Cuenta de cliente**: resultado de un registro exitoso. Atributos: nombre completo (nombre del
  titular), correo electrónico (identificador único, sin distinguir mayúsculas) y contraseña.
  Equivale a la "Cuenta de demostración" de 001-login-billetera.
- **Resultado del registro**: cuenta creada, correo ya registrado o servicio no disponible.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un cliente nuevo completa el registro en menos de 60 segundos desde que la pantalla
  se muestra.
- **SC-002**: El resultado del registro (redirección con mensaje de éxito o mensaje de error) se
  muestra en un máximo de 2 segundos tras presionar "Crear cuenta".
- **SC-003**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican
  mediante pruebas automatizadas que pasan.
- **SC-004**: El 100 % de los casos borde de validación (campos vacíos, correo inválido,
  contraseña corta, contraseñas distintas, términos sin aceptar) impiden crear la cuenta y
  muestran su mensaje.
- **SC-005**: La pantalla no presenta incumplimientos WCAG 2.1 AA en una auditoría automatizada
  de accesibilidad y es operable solo con teclado.
- **SC-006**: La revisión visual frente al frame `04 · Registro` no detecta diferencias en textos,
  orden de elementos ni jerarquía visual, en escritorio (1440 px) y en móvil (375 px).
- **SC-007**: El análisis de secretos no detecta credenciales en el código fuente versionado.

## Assumptions

- La demostración sigue siendo solo del lado del cliente: no hay backend, base de datos, envío de
  correos ni sesión persistente.
- Las reglas de correo (formato, 254 caracteres) y contraseña (8 a 128 caracteres) son las de
  001-login-billetera; no se agregan reglas de complejidad de contraseña.
- El límite de 80 caracteres del nombre coincide con el del nombre del titular de las cuentas de
  demostración de 001-login-billetera.
- Los textos del panel de marca que no se leen con claridad en la imagen del diseño (texto de
  apoyo y datos de la tarjeta) se tomarán del frame de Figma; si el MCP de Figma no tiene acceso,
  se usará la lectura de la imagen del laboratorio y se registrará la diferencia.
- La dirección de la pantalla de registro es `/registro`; la raíz del sitio muestra el inicio de
  sesión.
- Quedan fuera de alcance: registro con Google o Apple, verificación del correo, el contenido de
  los términos y condiciones, reglas de complejidad de contraseña, captcha y límite de intentos.
- El idioma de la interfaz es español.
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE
  alinearse con ellos (Constitución, Principio VI).
- El diseño de referencia corresponde a escritorio (1440 × 1024); la versión móvil se deriva del
  mismo diseño mostrando solo el formulario.
