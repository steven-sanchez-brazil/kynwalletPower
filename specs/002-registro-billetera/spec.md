# Feature Specification: Pantalla de Registro de KynWallet

**Feature Branch**: `feature/registro-daniel-huaman` (directorio de la especificación: `002-registro-billetera`)

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Pantalla de Registro de KynWallet (demo solo-cliente), siguiendo el
mismo enfoque que la feature 001-login-billetera. El usuario ingresa Nombre completo, Correo
electrónico, Contraseña y Confirmar contraseña, acepta los términos y pulsa «Crear cuenta»; el
registro se simula (espera de ~1 s, sin backend ni persistencia) y se muestra una vista de
confirmación con un botón para ir a iniciar sesión. Incluye validación por campo, manejo de correo
ya registrado, navegación entre Login y Registro, y los mismos comportamientos de accesibilidad,
teclado y responsividad del login. Fuera de alcance: backend real, persistencia, verificación de
correo, medidor de fortaleza de contraseña, registro con Google/Apple, recuperar contraseña,
bloqueo por intentos y diseño de tablet distinto del login."

**Diseño de referencia**: Figma, frame `04 · Registro` (archivo `SkjtUT56Lz71OAFAqKX95n`, nodo
`31:2`). El resumen de medidas, colores, tipografías, espaciados y textos exactos está en
`figma-registro.md` (raíz del repositorio). Se compone de un panel de marca (logo KynWallet,
titular "Comienza tu camino financiero.", texto de apoyo y tarjeta ilustrativa) y un panel de
formulario ("Crea tu cuenta", campos Nombre completo, Correo electrónico, Contraseña y Confirmar
contraseña, casilla "Acepto los términos y condiciones", botón "Crear cuenta", acceso con Google y
Apple, y enlace "Inicia sesión").

**Relación con la feature 001**: esta pantalla reutiliza el sistema de diseño, las reglas de
validación y los comportamientos de `001-login-billetera`. Las modificaciones al login son dos:
el enlace "Regístrate" deja de mostrar el aviso de función no disponible y navega a Registro (ver
FR-016), y el login reconoce también las cuentas registradas durante la sesión (ver FR-014).

## Clarifications

### Session 2026-12-01

- Q: ¿La cuenta recién creada puede iniciar sesión en el login durante la misma sesión del
  navegador? → A: Sí, mientras no se recargue la página (el login reconoce las cuentas registradas
  en la sesión además de las de demostración; esto modifica el comportamiento de la feature 001).
- Q: Cuando el correo ya está registrado, ¿el mensaje debe decirlo de forma explícita o ser
  neutro, sin confirmar que el correo existe? → A: Neutro: "No fue posible crear la cuenta con ese
  correo. Intenta con otro o inicia sesión." (no confirma que el correo exista).
- Q: Si el usuario recarga la página estando en Registro (o en la confirmación), ¿debe quedarse en
  Registro o volver al inicio de sesión? → A: Vuelve al inicio de sesión (la app siempre arranca en
  el login; Registro solo se alcanza desde ahí).
- Q: Si la configuración de cuentas de demostración falta o es inválida, ¿Registro debe seguir
  funcionando o mostrar que el servicio no está disponible? → A: Mostrar "Servicio de registro no
  disponible. Intenta más tarde." y no permitir crear cuentas, igual que el login (no cambia 001).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como persona nueva en KynWallet, quiero completar mis datos, aceptar los términos y crear mi
cuenta, para poder empezar a usar la billetera.

**Why this priority**: es el propósito central de la pantalla; sin este flujo no existe valor
demostrable.

**Independent Test**: se completan los cuatro campos con datos válidos y un correo no registrado,
se marca la casilla de términos, se presiona "Crear cuenta" y se verifica que aparece la vista de
confirmación con el nombre ingresado y el botón para ir a iniciar sesión.

**Acceptance Scenarios**:

1. **Given** la pantalla de Registro cargada, **When** el usuario completa nombre, correo,
   contraseña y confirmación válidos, marca "Acepto los términos y condiciones" y presiona
   "Crear cuenta", **Then** el formulario se reemplaza por una vista de confirmación que muestra
   un mensaje con el nombre del usuario y un botón "Ir a iniciar sesión".
2. **Given** el usuario envió el formulario con datos válidos, **When** el registro simulado está
   en curso, **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no
   admite envíos adicionales.
3. **Given** el usuario escribe el correo con mayúsculas o espacios al inicio o al final,
   **When** envía el formulario con el resto de los datos válidos, **Then** el registro se realiza
   igualmente (el correo se normaliza: sin espacios periféricos y sin distinguir mayúsculas).
4. **Given** el usuario está en cualquier campo de texto con datos válidos en todo el formulario,
   **When** presiona la tecla Enter, **Then** el formulario se envía igual que al presionar
   "Crear cuenta".
5. **Given** la vista de confirmación, **When** el usuario presiona "Ir a iniciar sesión",
   **Then** se muestra la pantalla de inicio de sesión con los campos vacíos y sin mensajes.
6. **Given** la vista de confirmación, **When** aparece, **Then** el foco se mueve al mensaje de
   confirmación y este es anunciado por tecnologías de asistencia.
7. **Given** una cuenta recién registrada, **When** el usuario va al login e ingresa el correo y
   la contraseña con los que se registró, **Then** inicia sesión y ve la vista de bienvenida con
   el nombre con el que se registró.
8. **Given** una cuenta recién registrada, **When** el usuario ingresa en el login su correo con
   otra contraseña, **Then** se muestra el mensaje genérico "Correo o contraseña incorrectos".
9. **Given** una cuenta recién registrada, **When** se recarga la página e intenta iniciar sesión
   con esa cuenta, **Then** se muestra el mensaje genérico de credenciales incorrectas (la cuenta
   ya no existe).

---

### User Story 2 - Validar los campos antes de enviar (Priority: P1)

Como usuario, quiero que el formulario me indique qué datos faltan o son incorrectos antes de
crear la cuenta, para corregirlos rápidamente.

**Why this priority**: evita registros con datos inválidos y es indispensable para que el
formulario sea utilizable y seguro (validación en el límite del sistema, Constitución 5.1).

**Independent Test**: se envía el formulario vacío, luego con un nombre demasiado corto, un correo
mal formado, contraseñas que no coinciden y sin aceptar los términos, y se verifican los mensajes
asociados a cada campo.

**Acceptance Scenarios**:

1. **Given** todos los campos vacíos y la casilla sin marcar, **When** el usuario presiona
   "Crear cuenta", **Then** se muestran los mensajes de campo obligatorio junto a cada campo y
   junto a la casilla, no se ejecuta el registro y el foco se mueve al primer campo con error
   (en el orden: nombre, correo, contraseña, confirmación, términos).
2. **Given** un nombre con menos de 2 caracteres, más de 80 caracteres o con caracteres no
   permitidos (por ejemplo, dígitos o símbolos), **When** el usuario sale del campo o envía el
   formulario, **Then** se muestra el mensaje de validación del nombre que corresponda.
3. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
4. **Given** una contraseña con menos de 8 o más de 128 caracteres, **When** el usuario sale del
   campo o envía el formulario, **Then** se muestra el mensaje de longitud correspondiente y no se
   ejecuta el registro.
5. **Given** una contraseña válida y una confirmación distinta, **When** el usuario sale del campo
   de confirmación o envía el formulario, **Then** se muestra "Las contraseñas no coinciden".
6. **Given** una confirmación que coincide con la contraseña, **When** el usuario modifica la
   contraseña, **Then** el campo de confirmación se vuelve a evaluar y muestra "Las contraseñas
   no coinciden" si ya no coinciden (y el mensaje desaparece si vuelven a coincidir).
7. **Given** la casilla de términos sin marcar, **When** el usuario envía el formulario, **Then**
   se muestra "Debes aceptar los términos y condiciones" junto a la casilla y no se ejecuta el
   registro; al marcarla el mensaje desaparece.
8. **Given** un campo con mensaje de validación, **When** el usuario corrige el valor, **Then** el
   mensaje de ese campo desaparece.
9. **Given** un campo con error, **When** es leído por un lector de pantalla, **Then** se anuncia
   el mensaje de error asociado a ese campo (también el de la casilla de términos).

---

### User Story 3 - Ser informado cuando el correo ya está registrado (Priority: P2)

Como usuario, quiero saber cuando no se puede crear la cuenta con el correo que ingresé, para
usar otro correo o iniciar sesión con el existente.

**Why this priority**: es un resultado alterno frecuente del registro y requerido por el alcance,
pero el flujo principal (P1) es demostrable sin él.

**Independent Test**: se intenta registrar un correo que ya pertenece a una cuenta existente y se
verifica el mensaje, la conservación de datos y el foco.

**Acceptance Scenarios**:

1. **Given** un correo que coincide con una cuenta ya existente (cuenta de demostración o cuenta
   registrada antes en la misma sesión del navegador), **When** el usuario envía el formulario con
   datos válidos, **Then** no se crea la cuenta y se muestra el mensaje de error neutro "No fue
   posible crear la cuenta con ese correo. Intenta con otro o inicia sesión.", que no confirma que
   el correo exista ni revela detalles internos del sistema.
2. **Given** el mismo correo escrito con mayúsculas o espacios periféricos, **When** el usuario
   envía el formulario, **Then** también se detecta como ya registrado.
3. **Given** el mensaje de correo ya registrado, **When** se muestra el error, **Then** el nombre
   y el correo se conservan, ambas contraseñas se vacían y el foco se coloca en el campo de correo.
4. **Given** se muestra el mensaje de correo ya registrado, **When** el usuario modifica
   cualquiera de los campos, **Then** el mensaje desaparece.

---

### User Story 4 - Moverse entre Inicio de sesión y Registro (Priority: P2)

Como usuario, quiero pasar del login al registro y viceversa, para elegir si entro con una cuenta
existente o creo una nueva.

**Why this priority**: conecta las dos pantallas; sin ella, Registro no es alcanzable desde el
producto, aunque cada pantalla es demostrable por separado.

**Independent Test**: desde el login se activa "Regístrate" y se verifica que aparece Registro;
desde Registro se activa "Inicia sesión" y se verifica que aparece el login.

**Acceptance Scenarios**:

1. **Given** la pantalla de inicio de sesión, **When** el usuario activa "Regístrate", **Then** se
   muestra la pantalla de Registro (sin el aviso de función no disponible).
2. **Given** la pantalla de Registro, **When** el usuario activa "Inicia sesión", **Then** se
   muestra la pantalla de inicio de sesión con los campos vacíos.
3. **Given** el usuario escribió datos en Registro, **When** navega al login y regresa a Registro,
   **Then** el formulario de Registro aparece vacío (no se conservan datos entre pantallas).
4. **Given** cualquiera de las dos pantallas, **When** el usuario opera el enlace de navegación
   solo con teclado, **Then** puede alcanzarlo y activarlo.
5. **Given** el usuario está en la pantalla de Registro (o en su confirmación), **When** recarga la
   página, **Then** se muestra la pantalla de inicio de sesión con los campos vacíos.

---

### User Story 5 - Mostrar u ocultar las contraseñas (Priority: P3)

Como usuario, quiero poder ver temporalmente lo que escribí en los campos de contraseña, para
confirmar que no cometí errores al escribirlas.

**Why this priority**: es una mejora de conveniencia presente en el diseño, no imprescindible para
el registro.

**Independent Test**: se escribe una contraseña, se activa su control de visibilidad y se verifica
que el texto se muestra; se vuelve a activar y se oculta; se comprueba que el otro campo no
cambia.

**Acceptance Scenarios**:

1. **Given** una contraseña ingresada y oculta, **When** el usuario activa el control de
   visibilidad de ese campo, **Then** el texto se muestra legible y el control indica "Ocultar
   contraseña".
2. **Given** la contraseña visible, **When** el usuario vuelve a activar el control, **Then** se
   oculta y el control indica "Mostrar contraseña".
3. **Given** los dos campos de contraseña, **When** el usuario cambia la visibilidad de uno,
   **Then** el otro conserva su estado (los controles son independientes).
4. **Given** cualquiera de los controles de visibilidad, **When** el usuario lo opera solo con
   teclado, **Then** puede alcanzarlo y activarlo, y su estado es anunciado por tecnologías de
   asistencia.

---

### User Story 6 - Elementos del diseño fuera del alcance de la demostración (Priority: P3)

Como usuario de la demostración, quiero que los elementos visibles del diseño que no forman parte
del alcance (Google, Apple y el enlace "términos y condiciones") me informen que no están
disponibles, para no quedar con la impresión de un error.

**Why this priority**: garantiza fidelidad al diseño sin ampliar el alcance funcional (YAGNI).

**Independent Test**: se activa cada uno de estos elementos y se verifica el aviso informativo y
que los datos escritos se conservan.

**Acceptance Scenarios**:

1. **Given** la pantalla de Registro, **When** el usuario activa "Google", "Apple" o el enlace
   "términos y condiciones", **Then** se muestra el aviso "Función no disponible en esta
   demostración" y el formulario conserva los datos ingresados y el estado de la casilla.
2. **Given** la casilla de términos, **When** el usuario activa el enlace "términos y condiciones"
   que está dentro de su etiqueta, **Then** el estado de la casilla no cambia.

---

### Edge Cases

- El usuario presiona "Crear cuenta" varias veces seguidas: solo se procesa un intento.
- El correo o el nombre contienen espacios al inicio o al final: se ignoran al validar y al
  comparar; el nombre se muestra recortado en la confirmación.
- La contraseña y su confirmación contienen espacios: se respetan tal cual, sin recortarlos, y la
  comparación distingue mayúsculas y espacios.
- Longitudes fuera de rango (correo > 254, nombre > 80, contraseña > 128): se rechazan con mensaje
  de validación y no se ejecuta el registro.
- El usuario pega texto en los campos: se acepta y se valida igual que el texto escrito.
- El nombre contiene marcado o caracteres de control (por ejemplo, `<b>x</b>`): se rechaza por
  caracteres no permitidos; nunca se interpreta como contenido.
- La contraseña se edita después de escribir la confirmación: la confirmación se reevalúa.
- El usuario recarga la página en Registro o en la confirmación: vuelve al inicio de sesión y no se
  conserva ningún dato ni cuenta creada (no hay persistencia).
- Se intenta registrar el mismo correo dos veces en la misma sesión del navegador: el segundo
  intento se trata como correo ya registrado.
- Falla inesperada del registro simulado, o configuración de cuentas de demostración ausente o
  inválida: se muestra "Servicio de registro no disponible. Intenta más tarde." sin detalles
  técnicos, no se crea la cuenta y el formulario conserva el nombre y el correo.
- Ventana estrecha (dispositivo móvil): el formulario permanece completamente utilizable sin
  desplazamiento horizontal.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La pantalla DEBE reproducir la estructura, textos y jerarquía visual del diseño de
  referencia de Figma (`04 · Registro`, resumido en `figma-registro.md`), aplicando el sistema de
  diseño corporativo del proyecto. Las desviaciones respecto de Figma (colores accesibles, divisor
  simétrico, tarjeta y logo del login) DEBEN quedar documentadas.
- **FR-002**: La pantalla DEBE permitir ingresar Nombre completo, Correo electrónico, Contraseña y
  Confirmar contraseña, y marcar la casilla "Acepto los términos y condiciones".
- **FR-003**: El sistema DEBE validar que el nombre sea obligatorio, tenga entre 2 y 80 caracteres
  (sin contar espacios periféricos) y contenga únicamente letras (incluidas las acentuadas y la
  ñ), espacios, apóstrofes, guiones y puntos.
- **FR-004**: El sistema DEBE validar el correo con las mismas reglas del login: obligatorio,
  formato de correo válido y máximo 254 caracteres, normalizado antes de validar y comparar.
- **FR-005**: El sistema DEBE validar que la contraseña sea obligatoria y tenga entre 8 y 128
  caracteres, sin recortar espacios.
- **FR-006**: El sistema DEBE validar que la confirmación sea obligatoria y coincida exactamente
  con la contraseña, y DEBE reevaluarla cada vez que cambie la contraseña.
- **FR-007**: El sistema DEBE exigir que la casilla de términos esté marcada para poder crear la
  cuenta.
- **FR-008**: El sistema DEBE mostrar los mensajes de validación junto al campo (o la casilla)
  correspondiente, al salir del campo y al intentar enviar, y DEBE ocultarlos cuando el valor se
  corrija. Los errores solo se muestran en campos ya tocados o tras intentar enviar.
- **FR-009**: El sistema NO DEBE ejecutar el registro mientras existan errores de validación, y al
  intentar enviar DEBE mover el foco al primer campo con error en el orden: nombre, correo,
  contraseña, confirmación, términos.
- **FR-010**: El registro simulado DEBE incluir una espera breve (aprox. 1 segundo) con indicador
  de carga, durante la cual el envío queda deshabilitado y no admite envíos adicionales.
- **FR-011**: Ante un registro correcto, el sistema DEBE reemplazar el formulario por una vista de
  confirmación con un mensaje que incluya el nombre del usuario y un botón "Ir a iniciar sesión";
  al cambiar de vista, el foco DEBE moverse al mensaje de confirmación.
- **FR-012**: El sistema DEBE detectar que el correo ya pertenece a una cuenta existente (cuenta
  de demostración o cuenta registrada antes en la misma sesión del navegador), comparando el correo
  normalizado, y en ese caso NO DEBE crear la cuenta y DEBE mostrar, con rol de alerta, el único
  mensaje neutro "No fue posible crear la cuenta con ese correo. Intenta con otro o inicia
  sesión.", sin confirmar que el correo exista ni revelar detalles internos.
- **FR-013**: Tras un correo ya registrado, el sistema DEBE conservar nombre y correo, vaciar ambas
  contraseñas y mover el foco al campo de correo; el mensaje DEBE desaparecer cuando el usuario
  modifique cualquier campo.
- **FR-014**: Una cuenta registrada con éxito DEBE poder iniciar sesión en la pantalla de login
  mientras no se recargue la página: el login DEBE reconocer las cuentas registradas en la sesión
  además de las cuentas de demostración, con las mismas reglas de la feature 001 (correo sin
  distinguir mayúsculas ni espacios periféricos, contraseña exacta, mensaje genérico ante
  credenciales incorrectas) y mostrar en la bienvenida el nombre con el que se registró.
- **FR-015**: El sistema NO DEBE persistir ningún dato de registro: nada se guarda en el
  almacenamiento del navegador ni sobrevive a recargar la página.
- **FR-016**: El enlace "Regístrate" del login DEBE navegar a la pantalla de Registro (en lugar de
  mostrar el aviso de función no disponible) y el enlace "Inicia sesión" de Registro DEBE volver al
  login con los campos vacíos; al cambiar de pantalla no se conservan datos escritos. Al recargar
  la página, la aplicación DEBE arrancar siempre en el login, también si el usuario estaba en
  Registro o en la confirmación; Registro solo es alcanzable desde el login.
- **FR-017**: Los elementos "Google", "Apple" y el enlace "términos y condiciones" DEBEN mostrarse
  según el diseño y, al activarse, informar "Función no disponible en esta demostración" sin
  perder los datos ingresados ni cambiar el estado de la casilla.
- **FR-018**: Cada campo de contraseña DEBE ocultar los caracteres por defecto y ofrecer su propio
  control accesible, independiente del otro, para mostrarlos u ocultarlos.
- **FR-019**: El sistema NO DEBE registrar ni mostrar las contraseñas en mensajes, registros de
  diagnóstico, URL ni almacenamiento del navegador; ninguna credencial real DEBE aparecer en
  archivos versionados (Constitución, regla 5.3).
- **FR-020**: El formulario DEBE poder enviarse con la tecla Enter y operarse completamente con
  teclado, con orden de foco lógico (nombre, correo, contraseña, visibilidad, confirmación,
  visibilidad, términos, "Crear cuenta", Google, Apple, "Inicia sesión") y foco visible.
- **FR-021**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas a cada campo y a la
  casilla, errores anunciados por tecnologías de asistencia, mensajes de resultado anunciados de
  forma automática y contraste suficiente, tanto en el formulario como en la vista de
  confirmación.
- **FR-022**: La pantalla DEBE adaptarse a anchos desde 320 px hasta escritorio sin desplazamiento
  horizontal; por debajo de 960 px el panel de marca se simplifica manteniendo el logo visible,
  igual que en el login.
- **FR-023**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible para el usuario,
  sin revelar detalles técnicos. Cuando el servicio de registro no esté disponible (en particular,
  si la configuración de cuentas de demostración falta o es inválida, igual que en el login), el
  sistema DEBE mostrar, con rol de alerta, "Servicio de registro no disponible. Intenta más
  tarde.", NO DEBE crear la cuenta y DEBE conservar el nombre y el correo escritos.
- **FR-024**: El panel de marca DEBE mostrar el titular "Comienza tu camino financiero." y el texto
  de apoyo del diseño de Registro, reutilizando el logo y la tarjeta ilustrativa del login.

### Key Entities

- **Solicitud de registro**: datos ingresados en el formulario (nombre completo, correo, contraseña,
  confirmación y aceptación de términos) y su resultado: error de validación, correo ya registrado
  o registro exitoso. No se persiste.
- **Cuenta registrada (de la sesión)**: representa a un usuario creado durante la sesión del
  navegador. Atributos: nombre, correo (identificador único, sin distinguir mayúsculas) y
  contraseña. Existe solo en memoria, se descarta al recargar y es reconocida por el login (FR-014).
- **Cuenta de demostración**: cuenta preexistente definida por configuración externa (feature 001);
  sus correos cuentan como "ya registrados" para esta pantalla.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario completa el registro con datos válidos en menos de 60 segundos desde que
  la pantalla se muestra.
- **SC-002**: El resultado de un intento (confirmación o error) se muestra en un máximo de 2
  segundos tras presionar "Crear cuenta".
- **SC-002a**: Un usuario recién registrado completa el flujo registro → inicio de sesión →
  bienvenida sin recargar la página y sin errores.
- **SC-003**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican
  mediante pruebas automatizadas que pasan, y cada requisito (FR-xxx) y escenario (USx-y) está
  cubierto por al menos una prueba identificable.
- **SC-004**: El 90 % de los participantes de una prueba de usabilidad completa el registro en el
  primer intento sin asistencia.
- **SC-005**: Las vistas de Registro y de confirmación no presentan incumplimientos WCAG 2.1 AA en
  una auditoría automatizada de accesibilidad y son operables solo con teclado.
- **SC-006**: La revisión visual frente al diseño de Figma no detecta diferencias en textos, orden
  de elementos ni jerarquía visual, salvo las desviaciones documentadas en FR-001.
- **SC-007**: El análisis de secretos no detecta credenciales en el código fuente versionado.
- **SC-008**: Todos los controles de calidad del proyecto (estilo, tipos, pruebas, compilación,
  dependencias, licencias y secretos) pasan sin errores, con cobertura global de pruebas igual o
  superior al 80 %.

## Assumptions

- La demostración es exclusivamente del lado del cliente: no hay backend, base de datos ni
  persistencia; las cuentas registradas viven solo en la memoria de la sesión del navegador, pero
  el login las reconoce mientras no se recargue la página (FR-014). Las cuentas de demostración
  siguen definidas por configuración externa, sin credenciales en archivos versionados.
- Los escenarios de la feature 001 que dependen de "Regístrate" (aviso de función no disponible)
  deben actualizarse en la planificación, porque el comportamiento cambia (FR-016).
- Un correo se considera duplicado si coincide con una cuenta de demostración (feature 001) o con
  una cuenta registrada antes en la misma sesión del navegador.
- El mensaje de correo ya registrado es neutro (decidido en la clarificación del 2026-12-01). Aun
  así, el hecho de que la creación falle permite deducir que el correo existe; se asume que, por
  tratarse de una demostración sin datos reales, ese riesgo residual de enumeración de correos es
  aceptable y se documenta en el plan (Constitución 5.4/5.5).
- Los textos nuevos no incluidos en Figma son propuestas y pueden ajustarse en la planificación:
  "Ingresa tu nombre completo", "El nombre debe tener al menos 2 caracteres", "El nombre no puede
  superar 80 caracteres", "El nombre solo puede incluir letras, espacios, apóstrofes, guiones y
  puntos", "Confirma tu contraseña", "Las contraseñas no coinciden", "Debes aceptar los términos y
  condiciones", "Servicio de registro no disponible. Intenta más tarde.", "¡Cuenta creada,
  {nombre}!" con un texto de apoyo y el botón "Ir a iniciar sesión".
- Los mensajes de correo y contraseña reutilizan los del login (feature 001).
- Los estados de error, foco, hover, carga y deshabilitado no están en Figma: se reutilizan los del
  login. El estado marcado de la casilla también.
- Los colores de Figma no alcanzan el contraste WCAG 2.1 AA (igual que en el login): se usan las
  variantes accesibles ya definidas en el proyecto y la desviación queda documentada y pendiente de
  aprobación del responsable de diseño (Constitución 8.6).
- Para el panel de marca se reutilizan el logo y la tarjeta del login (en Figma el logo se dibuja
  distinto y el chip de la tarjeta queda pegado al borde); solo cambian el titular y el texto de
  apoyo. El divisor "o regístrate con" es simétrico aunque en Figma no lo es.
- La política de contraseña (8 a 128 caracteres) aplica solo a la validación de formato; no hay
  reglas de complejidad ni medidor de fortaleza.
- Registro no requiere dirección propia: la aplicación siempre arranca en el login y Registro se
  alcanza desde él (FR-016). El mecanismo de navegación concreto se decide en la planificación.
- El idioma de la interfaz es español.
- Quedan fuera de alcance: backend real, persistencia, verificación de correo, medidor de fortaleza
  de contraseña, registro con Google/Apple, recuperar contraseña, bloqueo por intentos y un diseño
  de tablet distinto del login.
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE
  alinearse con ellos (Constitución, Principio VI).
- El diseño de referencia corresponde a escritorio (1440 × 1024); la adaptación a móvil se deriva
  del mismo diseño y de las reglas responsivas del login.
