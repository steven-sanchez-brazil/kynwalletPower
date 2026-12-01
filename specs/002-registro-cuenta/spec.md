# Feature Specification: Pantalla de Registro de KynWallet

**Feature Branch**: `feature/registro-sandra-huamanlazo`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de
KynWallet cree su cuenta. El usuario debe poder ingresar nombre completo, correo electrónico,
contraseña y confirmar contraseña, y aceptar los términos y condiciones con un checkbox. La cuenta
se crea solo si todos los campos están completos, el correo tiene formato válido, la contraseña
tiene mínimo 8 caracteres, ambas contraseñas coinciden y se aceptaron los términos. Si algo falla,
el usuario ve un mensaje de error debajo del campo correspondiente. Al registrarse con éxito, se le
lleva a la pantalla de inicio de sesión (/login) con un mensaje de éxito. Hay un enlace '¿Ya tienes
cuenta? Inicia sesión' que lleva a /login. Los botones de registro con Google y Apple solo muestran
el aviso 'Próximamente'. Las contraseñas se pueden mostrar u ocultar. En pantallas grandes se ven
dos paneles (panel de marca y formulario); en móvil, solo el formulario. Se deben definir los
estados que el diseño no incluye: error, foco, carga mientras se envía y checkbox marcado. Queda
fuera de alcance: registro real con Google/Apple, verificación por correo, recuperación de
contraseña y persistencia en un backend real. Usa como referencia visual docs/figma/04-registro.md
y sigue el mismo estilo que specs/001-login-billetera."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`), documentado en
[`docs/figma/04-registro.md`](../../docs/figma/04-registro.md). Compuesto por un panel de marca
(logo KynWallet, titular "Comienza tu camino financiero.", texto de apoyo y tarjeta ilustrativa) y
un panel de formulario ("Crea tu cuenta", subtítulo "Completa tus datos para comenzar", campos
Nombre completo, Correo electrónico, Contraseña y Confirmar contraseña —estos dos con control de
visibilidad—, casilla "Acepto los términos y condiciones", botón "Crear cuenta", divisor
"o regístrate con", botones Google y Apple, y pie "¿Ya tienes cuenta? Inicia sesión").

## Clarifications

### Session 2026-12-01

- Q: ¿La cuenta creada debe poder usarse para iniciar sesión en la demo, y qué ocurre si el
  correo ya existe? → A: La cuenta queda en memoria hasta recargar la página y sirve para iniciar
  sesión; si el correo ya existe se muestra "No pudimos crear tu cuenta con este correo" debajo
  del campo de correo.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero ingresar mis datos, aceptar los términos y crear mi
cuenta, para luego poder iniciar sesión en la billetera.

**Why this priority**: es el propósito central de la pantalla; sin este flujo no existe valor
demostrable.

**Independent Test**: se completan los cuatro campos con datos válidos, se marca la casilla de
términos, se presiona "Crear cuenta" y se verifica que se llega a la pantalla de inicio de sesión
con el mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario completa nombre, correo,
   contraseña y confirmación válidos, marca "Acepto los términos y condiciones" y presiona
   "Crear cuenta", **Then** el sistema lo lleva a la pantalla de inicio de sesión (`/login`), que
   muestra el mensaje "Tu cuenta se creó correctamente. Inicia sesión para continuar." y el campo
   de correo precargado con el correo registrado.
2. **Given** el usuario envió el formulario con datos válidos, **When** la creación simulada
   está en curso, **Then** el botón muestra un indicador de carga con el texto "Creando cuenta…",
   queda deshabilitado junto con los campos, la casilla y los botones sociales, y no admite
   envíos adicionales.
3. **Given** el usuario está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
4. **Given** el usuario escribe el correo con mayúsculas o espacios al inicio o al final, o el
   nombre con espacios periféricos, **When** envía el formulario, **Then** el sistema ignora esos
   espacios y trata el correo sin distinguir mayúsculas.
5. **Given** el usuario llegó a la pantalla de inicio de sesión con el mensaje de éxito, **When**
   recarga la página o vuelve a entrar a `/login`, **Then** el mensaje de éxito ya no se muestra.
6. **Given** el usuario acaba de crear su cuenta y está en `/login` sin haber recargado la
   página, **When** ingresa el correo y la contraseña registrados, **Then** inicia sesión y ve la
   bienvenida con el nombre completo que registró.
7. **Given** el usuario creó una cuenta y luego recargó la página, **When** intenta iniciar
   sesión con ella, **Then** recibe "Correo o contraseña incorrectos" (la cuenta ya no existe).
8. **Given** un correo que ya pertenece a una cuenta (por ejemplo, el de una cuenta de
   demostración, aunque cambien las mayúsculas), **When** el usuario envía el formulario con el
   resto de datos válidos, **Then** no se crea la cuenta, se muestra "No pudimos crear tu cuenta
   con este correo" debajo del campo de correo, se conservan nombre y correo, y se vacían las
   contraseñas.

---

### User Story 2 - Corregir datos inválidos con mensajes por campo (Priority: P1)

Como nuevo cliente, quiero que el formulario me indique debajo de cada campo qué dato falta o es
incorrecto, para corregirlo rápidamente y completar el registro.

**Why this priority**: el requerimiento define cinco reglas que condicionan la creación de la
cuenta y exige mensajes debajo del campo correspondiente; sin ellas la pantalla no cumple su
contrato.

**Independent Test**: se envía el formulario vacío, luego con cada regla incumplida por
separado, y se verifica el mensaje bajo el campo correcto y que no se crea la cuenta.

**Acceptance Scenarios**:

1. **Given** todos los campos vacíos y la casilla sin marcar, **When** el usuario presiona
   "Crear cuenta", **Then** se muestran debajo de cada elemento los mensajes "Ingresa tu nombre
   completo", "Ingresa tu correo electrónico", "Ingresa una contraseña", "Confirma tu contraseña"
   y "Debes aceptar los términos y condiciones"; no se crea la cuenta y el foco se mueve al
   primer campo con error.
2. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido" debajo del campo de correo.
3. **Given** una contraseña de menos de 8 caracteres, **When** el usuario sale del campo o envía
   el formulario, **Then** se muestra "La contraseña debe tener al menos 8 caracteres" debajo del
   campo de contraseña.
4. **Given** una confirmación distinta de la contraseña, **When** el usuario sale del campo de
   confirmación o envía el formulario, **Then** se muestra "Las contraseñas no coinciden" debajo
   del campo de confirmación.
5. **Given** el mensaje "Las contraseñas no coinciden" visible, **When** el usuario modifica la
   contraseña o la confirmación hasta que coincidan, **Then** el mensaje desaparece.
6. **Given** todos los campos válidos y la casilla sin marcar, **When** el usuario presiona
   "Crear cuenta", **Then** se muestra "Debes aceptar los términos y condiciones" debajo de la
   casilla y no se crea la cuenta.
7. **Given** un campo o la casilla con mensaje de error, **When** el usuario corrige el valor o
   marca la casilla, **Then** el mensaje de ese elemento desaparece y los demás se mantienen.
8. **Given** un campo con error, **When** es leído por un lector de pantalla, **Then** se anuncia
   que el campo es inválido junto con su mensaje de error.

---

### User Story 3 - Ir al inicio de sesión si ya tengo cuenta (Priority: P2)

Como cliente que ya tiene cuenta, quiero un enlace al inicio de sesión desde el registro, para no
crear una cuenta duplicada.

**Why this priority**: es la navegación principal secundaria del diseño y conecta esta pantalla
con la feature 001, pero el registro es demostrable sin ella.

**Independent Test**: se activa "Inicia sesión" en el pie y se verifica que se muestra la
pantalla de inicio de sesión; desde el login se activa "Regístrate" y se vuelve al registro.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa el enlace "Inicia sesión" del
   pie "¿Ya tienes cuenta? Inicia sesión", **Then** el sistema muestra la pantalla de inicio de
   sesión (`/login`) sin mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** el usuario activa "Regístrate", **Then**
   el sistema muestra la pantalla de registro con el formulario vacío.
3. **Given** el usuario está en el registro, **When** usa la navegación "atrás" del navegador
   tras haber llegado desde el login, **Then** vuelve a la pantalla de inicio de sesión.

---

### User Story 4 - Mostrar u ocultar las contraseñas (Priority: P3)

Como nuevo cliente, quiero ver temporalmente la contraseña y su confirmación, para comprobar que
las escribí bien antes de crear la cuenta.

**Why this priority**: es una mejora de conveniencia presente en el diseño, no imprescindible
para registrarse.

**Independent Test**: se escribe una contraseña, se activa el control de visibilidad de ese
campo y se verifica que se muestra; se repite en el campo de confirmación.

**Acceptance Scenarios**:

1. **Given** una contraseña oculta, **When** el usuario activa su control de visibilidad,
   **Then** el texto se muestra legible y el control indica "Ocultar contraseña".
2. **Given** la contraseña visible, **When** el usuario vuelve a activar el control, **Then** el
   texto se oculta y el control indica "Mostrar contraseña".
3. **Given** los dos campos de contraseña, **When** el usuario cambia la visibilidad de uno,
   **Then** el otro conserva su estado (cada control es independiente).
4. **Given** el control de visibilidad, **When** el usuario lo opera solo con teclado, **Then**
   puede alcanzarlo y activarlo, y su estado es anunciado por tecnologías de asistencia.

---

### User Story 5 - Elementos del diseño fuera del alcance (Priority: P3)

Como usuario de la demostración, quiero que los botones de registro con Google y Apple y el
enlace "términos y condiciones" me avisen que aún no están disponibles, para no pensar que la
pantalla falló.

**Why this priority**: mantiene la fidelidad al diseño sin ampliar el alcance funcional (YAGNI).

**Independent Test**: se activa cada uno de estos elementos y se verifica el aviso "Próximamente"
sin perder los datos ingresados.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "Google" o "Apple", **Then** se
   muestra el aviso "Próximamente", no se crea ninguna cuenta y se conservan los datos
   ingresados.
2. **Given** la pantalla de registro, **When** el usuario activa el enlace "términos y
   condiciones", **Then** se muestra el aviso "Próximamente" y la casilla no cambia de estado.
3. **Given** el aviso "Próximamente" visible, **When** es mostrado, **Then** es anunciado por
   tecnologías de asistencia, no bloquea el formulario y se oculta al enviar el formulario
   (mismo comportamiento que el aviso del inicio de sesión).

---

### Edge Cases

- El usuario presiona "Crear cuenta" varias veces seguidas: solo se procesa un envío.
- El nombre contiene solo espacios: se trata como vacío ("Ingresa tu nombre completo").
- El nombre contiene tildes, "ñ", apóstrofos o guiones (por ejemplo, "María José O'Neill-Peña"):
  se acepta.
- Las contraseñas contienen espacios: se respetan tal cual, sin recortarlas, y se comparan
  exactamente (distinguiendo mayúsculas).
- Longitudes excesivas (nombre > 100 caracteres, correo > 254, contraseña > 128): se rechazan con
  un mensaje de validación debajo del campo y no se crea la cuenta.
- El usuario completa primero la confirmación y después la contraseña: la coincidencia se
  re-evalúa cuando cambia cualquiera de los dos campos, una vez que la confirmación ya fue
  visitada.
- El usuario pega texto en los campos, incluida la confirmación: se acepta y se valida igual que
  el texto escrito.
- Un error inesperado durante la creación simulada: se muestra "No pudimos crear tu cuenta.
  Intenta más tarde." sobre el botón, sin detalles técnicos, y se conservan los datos (salvo las
  contraseñas, que se vacían).
- El usuario recarga la página de registro a medio completar: el formulario vuelve vacío; no se
  guardan datos en el navegador.
- Ventana estrecha (desde 320 px): el formulario es completamente utilizable sin desplazamiento
  horizontal y los botones Google y Apple caben sin cortar su texto.
- Ventana de poca altura: el formulario puede desplazarse verticalmente sin que se corte ningún
  elemento.

## Requirements *(mandatory)*

### Functional Requirements

**Estructura y contenido**

- **FR-001**: La pantalla DEBE reproducir la estructura, textos y jerarquía visual del frame
  `04 · Registro`, aplicando los tokens y componentes del sistema de diseño ya usados por el login
  (feature 001) y las mismas sustituciones de color por contraste accesible.
- **FR-002**: La pantalla DEBE estar disponible en su propia ruta de la aplicación (`/registro`),
  distinta de la de inicio de sesión (`/login`).
- **FR-003**: El formulario DEBE ofrecer los campos Nombre completo, Correo electrónico,
  Contraseña y Confirmar contraseña, cada uno con su etiqueta visible y el texto de ejemplo del
  diseño, y la casilla "Acepto los términos y condiciones".

**Validación**

- **FR-004**: El nombre completo DEBE ser obligatorio, no vacío tras ignorar espacios periféricos
  y de un máximo de 100 caracteres.
- **FR-005**: El correo DEBE ser obligatorio, tener formato de correo válido y no exceder 254
  caracteres; se comparan y almacenan sin espacios periféricos y en minúsculas.
- **FR-006**: La contraseña DEBE ser obligatoria y tener entre 8 y 128 caracteres; NO DEBE
  recortarse.
- **FR-007**: La confirmación DEBE ser obligatoria y coincidir exactamente con la contraseña.
- **FR-008**: La casilla de términos DEBE estar marcada para crear la cuenta.
- **FR-009**: Cada mensaje de error DEBE mostrarse debajo del campo o la casilla a la que
  corresponde, al salir del campo y al intentar enviar, y DEBE ocultarse cuando el valor se
  corrija. Los textos de los mensajes son los definidos en la Historia 2; para las longitudes
  máximas se usan "El nombre no puede superar 100 caracteres" y, igual que en el inicio de
  sesión, "Ingresa un correo electrónico válido" (correo > 254) y "La contraseña no puede superar
  128 caracteres".
- **FR-010**: El sistema NO DEBE crear la cuenta mientras exista cualquier error de validación;
  al enviar con errores, el foco DEBE moverse al primer elemento con error.
- **FR-011**: Las reglas de validación de correo y contraseña DEBEN ser las mismas que usa el
  inicio de sesión (una sola fuente de verdad), de modo que una cuenta válida en el registro sea
  válida en el login.

**Envío y resultado**

- **FR-012**: La creación de la cuenta DEBE simularse sin servicios backend ni base de datos,
  con una espera breve (aprox. 1 segundo) durante la cual se muestra el estado de carga y el
  formulario queda deshabilitado.
- **FR-013**: Tras crear la cuenta, el sistema DEBE llevar al usuario a `/login`, mostrar allí el
  mensaje de éxito de forma anunciada a tecnologías de asistencia y precargar el correo
  registrado; el mensaje DEBE mostrarse una sola vez.
- **FR-014**: La cuenta recién creada DEBE conservarse solo en memoria hasta que se recargue la
  página y DEBE poder usarse para iniciar sesión durante ese tiempo; registro e inicio de sesión
  DEBEN compartir el mismo conjunto de cuentas (las de demostración más las creadas en la
  sesión).
- **FR-014a**: Si el correo ya pertenece a una cuenta existente (de demostración o creada en la
  sesión, sin distinguir mayúsculas), el sistema NO DEBE crear la cuenta y DEBE mostrar "No
  pudimos crear tu cuenta con este correo" debajo del campo de correo, sin indicar de forma
  explícita que el correo ya está registrado; los demás datos se conservan y las contraseñas se
  vacían.
- **FR-015**: El sistema NO DEBE registrar ni mostrar las contraseñas en mensajes, registros de
  diagnóstico, URL ni almacenamiento del navegador; el correo precargado en el login NO DEBE
  viajar en la URL.
- **FR-016**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible ("No pudimos
  crear tu cuenta. Intenta más tarde."), sin revelar detalles técnicos.

**Navegación y elementos fuera de alcance**

- **FR-017**: El enlace "Inicia sesión" del pie DEBE llevar a `/login`.
- **FR-018**: El elemento "Regístrate" de la pantalla de inicio de sesión DEBE llevar a la
  pantalla de registro (reemplaza, solo para ese elemento, el aviso "Función no disponible en esta
  demostración" de la feature 001).
- **FR-019**: Los botones "Google" y "Apple" y el enlace "términos y condiciones" DEBEN mostrarse
  según el diseño y, al activarse, solo mostrar el aviso "Próximamente", conservando los datos
  ingresados.

**Estados visuales que el diseño no incluye**

- **FR-020**: **Foco**: todo elemento interactivo (campos, controles de visibilidad, casilla,
  botones y enlaces) DEBE mostrar un indicador de foco visible con contraste mínimo de 3:1, igual
  al del inicio de sesión.
- **FR-021**: **Error**: un campo con error DEBE mostrar el borde en el color de error del sistema
  de diseño y el mensaje debajo, acompañado de un icono o texto, de modo que el error no se
  comunique solo por color; la casilla con error DEBE mostrar el mismo tratamiento.
- **FR-022**: **Carga**: durante el envío, el botón DEBE mostrar un indicador animado y el texto
  "Creando cuenta…", mantener su tamaño, y el formulario completo DEBE quedar deshabilitado con
  apariencia atenuada; el indicador DEBE respetar la preferencia de movimiento reducido.
- **FR-023**: **Casilla marcada**: la casilla marcada DEBE mostrarse con fondo del color de marca
  y una marca de verificación blanca; sin marcar, con el borde del diseño. Debe poder marcarse
  con clic, con la barra espaciadora y haciendo clic en su texto (excepto en el enlace).
- **FR-024**: **Hover y deshabilitado**: los botones y enlaces DEBEN mostrar un estado al pasar el
  cursor y, cuando estén deshabilitados, un estado atenuado coherente con el inicio de sesión.

**Accesibilidad y adaptación**

- **FR-025**: Los controles de visibilidad de ambos campos de contraseña DEBEN ocultar los
  caracteres por defecto, ser independientes y accesibles ("Mostrar contraseña" / "Ocultar
  contraseña").
- **FR-026**: El formulario DEBE operarse completamente con teclado, con orden de foco lógico que
  siga el orden visual, y enviarse con Enter.
- **FR-027**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas, errores asociados y
  anunciados, avisos y estado de carga anunciados, y contraste suficiente.
- **FR-028**: En anchos de escritorio (desde 960 px, el mismo punto de corte del login) la
  pantalla DEBE mostrar dos paneles: panel de marca a la izquierda y formulario a la derecha. En
  anchos menores DEBE mostrar solo el formulario, sin desplazamiento horizontal desde 320 px.

### Key Entities

- **Solicitud de registro**: datos ingresados en el formulario (nombre completo, correo,
  contraseña, confirmación y aceptación de términos) y su resultado: errores de validación,
  error inesperado o cuenta creada. La confirmación y la aceptación no se conservan tras el
  envío.
- **Cuenta de cliente**: resultado de un registro válido. Atributos: nombre completo (titular),
  correo (identificador único, sin distinguir mayúsculas) y contraseña. Vive solo en memoria
  hasta que se recarga la página y convive con las cuentas de demostración del login.
- **Aviso de registro exitoso**: mensaje de un solo uso que el registro entrega al inicio de
  sesión, junto con el correo a precargar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un nuevo cliente completa el registro en menos de 90 segundos desde que la pantalla
  se muestra.
- **SC-002**: El resultado de un envío (navegación al login o mensajes de error) se muestra en un
  máximo de 2 segundos tras presionar "Crear cuenta".
- **SC-003**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican
  mediante pruebas automatizadas que pasan.
- **SC-004**: El 90 % de los participantes de una prueba de usabilidad completa el registro sin
  asistencia, y quienes cometen un error lo corrigen al primer reintento.
- **SC-005**: La pantalla, en todos sus estados (inicial, error, foco, carga y casilla marcada),
  no presenta incumplimientos WCAG 2.1 AA en una auditoría automatizada y es operable solo con
  teclado.
- **SC-006**: La revisión visual frente al frame `04 · Registro` no detecta diferencias en
  textos, orden de elementos ni jerarquía visual, salvo las desviaciones documentadas en
  Assumptions.
- **SC-007**: La pantalla se usa sin desplazamiento horizontal en anchos de 320 px, 768 px,
  1024 px y 1440 px.
- **SC-008**: El análisis de secretos no detecta credenciales en el código fuente versionado y
  ninguna contraseña aparece en la URL, en los registros ni en el almacenamiento del navegador.

## Assumptions

- La demostración es exclusivamente del lado del cliente: no hay backend, base de datos,
  verificación por correo, recuperación de contraseña ni registro real con Google/Apple.
- La política de contraseña (8 a 128 caracteres) es la misma del login; no se piden reglas de
  complejidad ni medidor de fuerza (el diseño no lo incluye).
- El nombre completo admite cualquier carácter imprimible (incluidas tildes, "ñ", apóstrofos y
  guiones); no se exige un mínimo de palabras.
- El enlace "términos y condiciones" no tiene contenido definido; se trata igual que Google y
  Apple (aviso "Próximamente").
- El aviso "Próximamente" se usa en esta pantalla por pedido expreso; la feature 001 conserva su
  aviso "Función no disponible en esta demostración" para sus otros elementos.
- Se aplican al registro las mismas decisiones visuales del login: reutilización de tokens
  (incluido `--neutral-500` en lugar de `#8A8BA8`), sustituciones de color por contraste y el
  logo de la feature 001. El degradado del panel de marca es el exacto del frame (token propio,
  por fidelidad al diseño). El chip de la tarjeta, el divisor asimétrico y la columna desplazada
  10 px se resuelven en el plan sin copiar las imprecisiones del frame (ver
  `docs/figma/04-registro.md` §9).
- En móvil se oculta el panel de marca por completo, como pidió el usuario; la identidad de la
  marca queda en el título del formulario.
- El idioma de la interfaz es español.
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE
  alinearse con ellos (Constitución, Principio VI).
- Depende de la feature 001 (pantalla de inicio de sesión), que debe aceptar el mensaje de éxito
  y el correo precargado, enlazar "Regístrate" con esta pantalla y autenticar también las cuentas
  creadas durante la sesión.
