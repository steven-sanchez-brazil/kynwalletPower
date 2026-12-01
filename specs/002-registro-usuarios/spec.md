# Feature Specification: Registro de Usuarios de KynWallet

**Feature Branch**: `feature/registro-junior-querol`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de
KynWallet cree su cuenta, como parte de la campaña de captación de nuevos clientes. El diseño de
referencia es el frame "04 · Registro" de Figma. El usuario debe poder ingresar su nombre completo,
correo electrónico, contraseña y confirmar contraseña, y aceptar los términos y condiciones mediante
una casilla. El botón "Crear cuenta" valida todos los campos antes de enviar. La cuenta se crea
solo si todos los campos obligatorios están completos, el correo tiene un formato válido, la
contraseña tiene al menos 8 caracteres, ambas contraseñas coinciden y se aceptaron los términos.
Las validaciones se muestran en línea junto a cada campo. Si algo falla, el usuario ve el mensaje
de error junto al campo correspondiente y no se envía el formulario. Si el registro es exitoso, el
usuario es redirigido a la pantalla de inicio de sesión (/login) donde ve un mensaje de éxito. Los
botones de Google y Apple muestran un aviso "Próximamente". El enlace "¿Ya tienes cuenta? Inicia
sesión" lleva a /login. La pantalla debe ser responsive: en escritorio muestra dos paneles (marca y
formulario) y en móvil solo el formulario. Queda fuera de alcance: backend real y persistencia de
cuentas, verificación de correo, registro con Google/Apple, contenido de los términos y
condiciones, e inicio de sesión automático tras el registro. Respeta la Constitución del proyecto."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`,
[enlace](https://www.figma.com/design/E3BZGsN89aPcFhDyLP1G6m/Billetera-Virtual---Prototipos--Copy-?node-id=31-2)).
Compuesto por un panel de marca (logo KynWallet, titular "Comienza tu camino financiero.", texto de
apoyo y tarjeta ilustrativa) y un panel de formulario ("Crea tu cuenta", "Completa tus datos para
comenzar", campos Nombre completo, Correo electrónico, Contraseña y Confirmar contraseña con control
de visibilidad, casilla "Acepto los términos y condiciones", botón "Crear cuenta", separador "o
regístrate con", botones Google y Apple, y enlace "¿Ya tienes cuenta? Inicia sesión").

**Documentos de referencia**: no existe BRD ni ARD para esta feature (Constitución 6.3). Las reglas
de negocio provienen del mensaje del Área de Negocio y del enunciado del laboratorio.

## Clarifications

### Session 2026-12-01

- Q: Tras registrarse, ¿la cuenta nueva debe servir para iniciar sesión en la misma sesión del
  navegador? → A: Sí; la cuenta queda disponible para iniciar sesión hasta recargar la página, y la
  verificación de correo duplicado incluye las cuentas de demostración y las creadas en la sesión.
- Q: ¿Cómo se muestra el aviso "Próximamente"? → A: Como aviso dentro de la página (mismo estilo de
  avisos que el inicio de sesión), no como ventana emergente del navegador.
- Q: En móvil, ¿qué se muestra sobre el formulario? → A: Una barra compacta de marca con el logo
  KynWallet, igual que el inicio de sesión; el titular, el texto de apoyo y la tarjeta se ocultan.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero registrar mis datos (nombre, correo y contraseña) y aceptar
los términos, para tener una cuenta con la que pueda iniciar sesión.

**Why this priority**: es el objetivo de la campaña de captación; sin este flujo la pantalla no
aporta valor.

**Independent Test**: se completan los cuatro campos con datos válidos, se marca la casilla de
términos, se presiona "Crear cuenta" y se verifica que el usuario llega a la pantalla de inicio de
sesión con un mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario completa nombre, correo,
   contraseña y confirmación válidos, acepta los términos y presiona "Crear cuenta", **Then** la
   cuenta se registra y el usuario es llevado a la pantalla de inicio de sesión, donde ve el
   mensaje "¡Tu cuenta fue creada con éxito! Inicia sesión para continuar."
2. **Given** el usuario envió el formulario con datos válidos, **When** el registro está en curso,
   **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no admite
   envíos adicionales.
3. **Given** el usuario escribe el correo con mayúsculas o espacios al inicio o al final, **When**
   envía el formulario, **Then** el correo se registra sin espacios periféricos y en minúsculas.
4. **Given** el usuario está en cualquier campo del formulario, **When** presiona Enter, **Then**
   el formulario se envía igual que al presionar "Crear cuenta".
5. **Given** el usuario llegó a la pantalla de inicio de sesión tras registrarse, **When** recarga
   o vuelve a entrar a la pantalla de inicio de sesión, **Then** el mensaje de éxito ya no se
   muestra.
6. **Given** el usuario acaba de crear su cuenta y no ha recargado la página, **When** inicia
   sesión con el correo y la contraseña registrados, **Then** accede y ve la bienvenida con el
   nombre completo que registró.

---

### User Story 2 - Corregir datos inválidos antes de enviar (Priority: P1)

Como nuevo cliente, quiero saber de inmediato qué dato está mal y por qué, para corregirlo sin
perder lo que ya escribí.

**Why this priority**: las validaciones son condición para crear la cuenta (requisito de negocio);
sin ellas el P1 no es seguro ni utilizable.

**Independent Test**: se envía el formulario vacío y con cada tipo de dato inválido, y se verifica
que aparece el mensaje correcto junto a cada campo y que no se crea la cuenta.

**Acceptance Scenarios**:

1. **Given** el formulario vacío, **When** el usuario presiona "Crear cuenta", **Then** cada campo
   muestra su mensaje de obligatorio, la casilla de términos muestra su mensaje, no se crea la
   cuenta y el foco pasa al primer campo con error.
2. **Given** un correo sin formato válido (p. ej. `usuario@`, `usuario.com`), **When** el usuario
   sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo electrónico válido".
3. **Given** una contraseña de menos de 8 caracteres, **When** el usuario sale del campo o envía,
   **Then** se muestra "La contraseña debe tener al menos 8 caracteres".
4. **Given** una confirmación distinta de la contraseña, **When** el usuario sale del campo de
   confirmación o envía, **Then** se muestra "Las contraseñas no coinciden".
5. **Given** la casilla de términos sin marcar y los demás datos válidos, **When** el usuario
   presiona "Crear cuenta", **Then** se muestra "Debes aceptar los términos y condiciones" y no se
   crea la cuenta.
6. **Given** un campo que muestra un error, **When** el usuario lo corrige, **Then** el mensaje
   desaparece sin necesidad de reenviar el formulario.
7. **Given** el usuario aún no ha interactuado con un campo, **When** escribe en otro campo,
   **Then** el campo no tocado no muestra errores.
8. **Given** contraseña y confirmación coinciden y se muestra la confirmación como válida, **When**
   el usuario modifica la contraseña, **Then** la coincidencia se vuelve a evaluar y, si la
   confirmación ya fue tocada, se muestra "Las contraseñas no coinciden".

---

### User Story 3 - Navegar entre registro e inicio de sesión (Priority: P2)

Como persona que ya tiene cuenta (o que llegó a la pantalla equivocada), quiero moverme entre el
registro y el inicio de sesión con un solo clic.

**Why this priority**: evita que clientes existentes creen cuentas duplicadas y conecta ambas
pantallas, pero no es el flujo principal.

**Independent Test**: desde registro se presiona "Inicia sesión" y se llega al inicio de sesión;
desde inicio de sesión se presiona "Regístrate" y se llega al registro.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario presiona "Inicia sesión" en "¿Ya tienes
   cuenta? Inicia sesión", **Then** se muestra la pantalla de inicio de sesión en la dirección
   `/login`, sin mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** el usuario presiona "Regístrate", **Then**
   se muestra la pantalla de registro en la dirección `/registro`.
3. **Given** el usuario navegó entre pantallas, **When** usa los botones atrás/adelante del
   navegador, **Then** se muestra la pantalla correspondiente a cada dirección.
4. **Given** el usuario abre directamente `/registro` o `/login`, **When** la página carga,
   **Then** se muestra la pantalla correspondiente.

---

### User Story 4 - Opciones aún no disponibles (Priority: P3)

Como nuevo cliente, quiero saber que el registro con Google o Apple llegará pronto, en lugar de
que los botones no hagan nada.

**Why this priority**: es parte del diseño, pero la funcionalidad real está fuera de alcance.

**Independent Test**: se presiona Google, Apple y "términos y condiciones" y se verifica el aviso.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario presiona "Google" o "Apple", **Then** se
   muestra un aviso "Próximamente" y no se crea ninguna cuenta ni se pierden los datos escritos.
2. **Given** la pantalla de registro, **When** el usuario presiona el enlace "términos y
   condiciones", **Then** se muestra el aviso "Próximamente" y la casilla no cambia de estado.

---

### User Story 5 - Registro en cualquier dispositivo (Priority: P2)

Como nuevo cliente, quiero registrarme desde el celular o la computadora con una presentación
adecuada a cada pantalla.

**Why this priority**: la campaña de captación llega por ambos canales.

**Independent Test**: se abre la pantalla con anchos de escritorio y de móvil y se verifica la
distribución.

**Acceptance Scenarios**:

1. **Given** un ancho de pantalla de escritorio (960 px o más), **When** carga el registro,
   **Then** se ven dos paneles: el de marca a la izquierda y el formulario a la derecha.
2. **Given** un ancho de móvil (menos de 960 px), **When** carga el registro, **Then** se ve una
   barra compacta con el logo KynWallet y debajo el formulario (sin titular, texto de apoyo ni
   tarjeta), y no hay desplazamiento horizontal desde 320 px de ancho.

---

### Edge Cases

- Campos con solo espacios: el nombre y el correo se consideran vacíos; la contraseña no se
  recorta (los espacios cuentan como caracteres).
- Nombre con caracteres no permitidos (números, símbolos como `<`, `@`, `#`): se muestra "Ingresa
  un nombre válido".
- Nombre de más de 80 caracteres o correo de más de 254: se muestra el mensaje de dato inválido.
- Contraseña de más de 128 caracteres: "La contraseña no puede superar 128 caracteres".
- Confirmación vacía con contraseña llena: "Confirma tu contraseña".
- Correo ya registrado: se muestra "Este correo ya está registrado" junto al campo de correo; la
  cuenta no se crea y los datos escritos se conservan, salvo las contraseñas.
- Fallo inesperado del servicio de registro: se muestra "No pudimos crear tu cuenta. Intenta más
  tarde." sin revelar detalles internos; los datos se conservan, salvo las contraseñas.
- Doble clic o Enter repetido en "Crear cuenta": solo se procesa un envío.
- Dirección desconocida (p. ej. `/otra`): se muestra la pantalla de inicio de sesión.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE mostrar un formulario de registro con los campos Nombre completo,
  Correo electrónico, Contraseña y Confirmar contraseña, con etiquetas visibles y los textos de
  ejemplo del diseño.
- **FR-002**: El sistema DEBE mostrar una casilla "Acepto los términos y condiciones" que el
  usuario debe marcar para crear la cuenta.
- **FR-003**: El nombre completo DEBE ser obligatorio; tras quitar espacios periféricos DEBE tener
  entre 2 y 80 caracteres y contener solo letras (incluidas las acentuadas y la ñ), espacios,
  apóstrofos, puntos y guiones.
- **FR-004**: El correo DEBE ser obligatorio y tener un formato válido (usuario, `@`, dominio y
  extensión de al menos 2 caracteres), con un máximo de 254 caracteres; se valida y registra sin
  espacios periféricos y en minúsculas.
- **FR-005**: La contraseña DEBE ser obligatoria y tener entre 8 y 128 caracteres; no se recorta.
- **FR-006**: La confirmación de contraseña DEBE ser obligatoria y coincidir exactamente con la
  contraseña.
- **FR-007**: El botón "Crear cuenta" DEBE validar todos los campos y la casilla de términos antes
  de enviar; si existe algún error NO DEBE crear la cuenta.
- **FR-008**: Los errores DEBEN mostrarse en línea, junto al campo correspondiente, en cuanto el
  usuario sale de un campo que ya tocó o al enviar el formulario; DEBEN actualizarse mientras el
  usuario corrige el dato.
- **FR-009**: Al enviar con errores, el foco DEBE moverse al primer campo con error, en el orden
  visual del formulario.
- **FR-010**: Mientras el registro está en curso, el botón DEBE mostrar un estado de carga, quedar
  deshabilitado e impedir envíos duplicados.
- **FR-011**: Si el registro es exitoso, el sistema DEBE llevar al usuario a la pantalla de inicio
  de sesión (`/login`) y mostrar el mensaje "¡Tu cuenta fue creada con éxito! Inicia sesión para
  continuar." una sola vez.
- **FR-012**: Si el correo ya está registrado, el sistema DEBE mostrar "Este correo ya está
  registrado" junto al campo de correo y no crear la cuenta.
- **FR-013**: Si el servicio de registro falla, el sistema DEBE mostrar "No pudimos crear tu
  cuenta. Intenta más tarde." sin detalles internos.
- **FR-014**: Tras un error de envío (FR-012, FR-013) el sistema DEBE vaciar los campos de
  contraseña y confirmación y conservar el resto de los datos.
- **FR-015**: Los botones "Google" y "Apple" y el enlace "términos y condiciones" DEBEN mostrar el
  aviso "Próximamente" dentro de la página (no como ventana emergente del navegador), anunciado a
  tecnologías de asistencia, sin alterar los datos del formulario.
- **FR-016**: El enlace "Inicia sesión" DEBE llevar a la pantalla de inicio de sesión (`/login`),
  y el enlace "Regístrate" de la pantalla de inicio de sesión DEBE llevar a la pantalla de registro
  (`/registro`).
- **FR-017**: Cada pantalla DEBE tener su propia dirección (`/login`, `/registro`); abrirla
  directamente o usar atrás/adelante del navegador DEBE mostrar la pantalla correspondiente. La
  raíz y cualquier dirección desconocida DEBEN mostrar el inicio de sesión.
- **FR-018**: Los campos de contraseña y confirmación DEBEN ofrecer un control para mostrar u
  ocultar su contenido.
- **FR-019**: En anchos de 960 px o más, la pantalla DEBE mostrar el panel de marca (logo,
  "Comienza tu camino financiero.", texto de apoyo y tarjeta ilustrativa) junto al formulario; en
  anchos menores DEBE mostrar solo una barra compacta con el logo y el formulario, sin
  desplazamiento horizontal desde 320 px.
- **FR-023**: Una cuenta creada con éxito DEBE poder usarse para iniciar sesión hasta que se
  recargue la página; el nombre de bienvenida DEBE ser el nombre completo registrado.
- **FR-020**: La pantalla DEBE reproducir los colores, tipografía y distribución del frame
  "04 · Registro" de Figma, salvo los ajustes de contraste aprobados para la pantalla de inicio de
  sesión.
- **FR-021**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas a cada campo, errores
  anunciados a tecnologías de asistencia, navegación completa con teclado y contraste suficiente.
- **FR-022**: Los datos personales y las contraseñas NO DEBEN aparecer en la dirección del
  navegador, en registros de eventos ni en mensajes de error.

### Key Entities

- **Solicitud de registro**: datos que el cliente envía para crear su cuenta: nombre completo,
  correo electrónico, contraseña y aceptación de términos. La confirmación de contraseña solo se
  usa para validar y no forma parte de la solicitud.
- **Cuenta**: cliente registrado, identificado de forma única por su correo; tiene nombre completo
  y contraseña.
- **Resultado del registro**: éxito, correo ya registrado o servicio no disponible.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un nuevo cliente completa el registro con datos válidos en menos de 1 minuto.
- **SC-002**: El 100 % de los envíos con algún dato inválido o sin aceptar términos se bloquea y
  muestra al menos un mensaje junto al campo afectado.
- **SC-003**: El 100 % de los registros exitosos termina en la pantalla de inicio de sesión con el
  mensaje de éxito visible.
- **SC-004**: Los mensajes de validación aparecen en menos de 1 segundo tras salir del campo o
  enviar el formulario.
- **SC-005**: La pantalla no presenta violaciones de accesibilidad WCAG 2.1 AA detectables
  automáticamente, en estado inicial, con errores visibles y tras un error de envío.
- **SC-006**: La pantalla se usa sin desplazamiento horizontal en anchos de 320 px a 1440 px y
  muestra dos paneles a partir de 960 px.
- **SC-007**: Una revisión visual lado a lado contra el frame "04 · Registro" no encuentra
  diferencias de textos, colores, tipografía ni orden de elementos, salvo los ajustes de contraste
  documentados.

## Assumptions

- Esta entrega es una demostración solo del lado del cliente, igual que el inicio de sesión
  existente: el registro es simulado (con una breve espera) y no existe backend ni base de datos.
- El correo se considera "ya registrado" si coincide con alguna cuenta de demostración existente o
  con una cuenta creada antes durante la misma sesión del navegador.
- Las cuentas creadas no se conservan al recargar la página (persistencia fuera de alcance).
- La dirección de la pantalla de registro es `/registro`, en español como el resto del producto.
- Se reutilizan los ajustes de contraste ya aprobados en la pantalla de inicio de sesión cuando un
  color de Figma no alcanza WCAG 2.1 AA.
- "Solo el formulario" en móvil se interpreta como en el inicio de sesión: se ocultan titular,
  texto de apoyo y tarjeta, y se conserva la barra compacta con el logo (ver Clarifications).

### Fuera de alcance

- Backend real y persistencia de cuentas entre sesiones.
- Verificación del correo electrónico.
- Registro o acceso con Google y Apple.
- Contenido de los términos y condiciones.
- Inicio de sesión automático tras el registro.
- Reglas de complejidad de contraseña adicionales a la longitud (mayúsculas, números, símbolos).
