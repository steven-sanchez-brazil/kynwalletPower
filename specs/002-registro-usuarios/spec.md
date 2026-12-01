# Feature Specification: Registro de Usuarios de KynWallet

**Feature Branch**: `002-registro-usuarios`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Construir la pantalla de Registro de Usuarios de KynWallet aplicando el flujo de Spec Driven Development y utilizando el diseño de Figma como referencia, con campos de nombre completo, correo electrónico, contraseña y confirmar contraseña, aceptación de términos, creación simulada de cuenta, acceso social pendiente y navegación hacia el login."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`, archivo `Billetera-Virtual---Prototipos`).
La pantalla reproducida está compuesta por un panel de marca a la izquierda y un panel de formulario a la
derecha. En escritorio, el panel de marca contiene el logo "KynWallet", el titular "Comienza tu camino
financiero.", el texto "Crea tu cuenta en minutos y comienza a enviar, recibir y administrar tu dinero
desde un único lugar." y una tarjeta ilustrativa. El panel de formulario contiene el título "Crea tu
cuenta", el subtítulo "Completa tus datos para comenzar", los cuatro campos solicitados, el
checkbox de términos, el botón "Crear cuenta", el separador "o regístrate con", los botones Google y
Apple, y el enlace "¿Ya tienes cuenta? Inicia sesión".

Esta feature amplía la interfaz existente de login; reutiliza los componentes visuales y los tokens
corporativos de la feature `001-login-billetera`. No se introducen servicios backend ni almacenamiento
persistente para el registro.

## Clarifications

### Session 2026-12-01

- Q: ¿Qué significa un registro exitoso en esta demo? → A: Se valida el formulario y se agrega la cuenta
  registrada a la memoria de la sesión del navegador, se muestra un mensaje de éxito al llegar a
  `/login` y no se conserva al recargar la página.
- Q: ¿Qué ocurre con Google y Apple? → A: Se muestran según el diseño, pero al activarlos muestran
  únicamente una alerta con el texto "Próximamente".
- Q: ¿Qué debe pasar al aceptar términos? → A: El checkbox es obligatorio y debe quedar marcado para
  habilitar el envío válido del formulario.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta de demostración (Priority: P1)

Como usuario nuevo, quiero completar mis datos y crear una cuenta, para poder acceder después a
KynWallet.

**Why this priority**: es el flujo principal de la feature y el resultado requerido por la
demostración.

**Independent Test**: se carga `/register`, se ingresan datos válidos, se aceptan los términos y se
presiona "Crear cuenta"; se verifica la navegación a `/login` y el mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario escribe un nombre completo válido,
   un correo válido, una contraseña de al menos 8 caracteres, una confirmación igual y acepta los
   términos, **Then** el sistema registra la cuenta en memoria y navega a `/login`.
2. **Given** el registro fue exitoso, **When** aparece la pantalla de login, **Then** se muestra
   exactamente el mensaje "Cuenta creada correctamente. Ya puedes iniciar sesión." y conserva la
   interfaz de login.
3. **Given** el usuario se registró con datos válidos, **When** permanece en la SPA sin recargar,
   **Then** puede iniciar sesión con el correo y contraseña registrados.
4. **Given** el usuario completa el registro, **When** recarga el navegador, **Then** la cuenta
   registrada no permanece disponible porque no existe persistencia.

---

### User Story 2 - Validar los datos antes de registrar (Priority: P1)

Como usuario, quiero recibir errores claros junto a los campos incorrectos, para corregir el
formulario antes de enviarlo.

**Why this priority**: evita registros inválidos y hace el comportamiento previsible.

**Independent Test**: se envía el formulario vacío y con cada combinación inválida y se verifican
los mensajes, el foco y el bloqueo del envío.

**Acceptance Scenarios**:

1. **Given** el formulario vacío, **When** el usuario presiona "Crear cuenta", **Then** se muestran
   los mensajes "Ingresa tu nombre completo", "Ingresa tu correo electrónico",
   "Ingresa tu contraseña", "Confirma tu contraseña" y "Debes aceptar los términos y condiciones",
   no se ejecuta el registro y el foco se mueve al primer campo con error.
2. **Given** el usuario ingresa un correo sin formato válido, **When** sale del campo o envía,
   **Then** se muestra "Ingresa un correo electrónico válido".
3. **Given** el usuario ingresa una contraseña menor a 8 caracteres, **When** sale del campo o
   envía, **Then** se muestra "La contraseña debe tener al menos 8 caracteres".
4. **Given** las contraseñas no coinciden, **When** sale del campo de confirmación o envía,
   **Then** se muestra "Las contraseñas no coinciden".
5. **Given** un campo tiene un error visible, **When** el usuario corrige su valor, **Then** el
   mensaje de ese campo desaparece cuando el valor vuelve a ser válido.
6. **Given** el checkbox no está marcado, **When** el usuario intenta enviar, **Then** no se registra
   la cuenta y se muestra el error asociado al checkbox.

---

### User Story 3 - Navegar desde el registro (Priority: P2)

Como usuario que ya posee una cuenta, quiero usar el enlace visible en el registro para volver al
login sin perderme.

**Why this priority**: evita duplicar rutas innecesarias y ofrece una salida directa al flujo
existente.

**Independent Test**: se carga `/register`, se activa "¿Ya tienes cuenta? Inicia sesión" y se
verifica la navegación exacta a `/login`.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa
   "¿Ya tienes cuenta? Inicia sesión", **Then** se navega a `/login`.
2. **Given** el usuario navega al login desde el registro, **When** el usuario regresa con el
   navegador, **Then** vuelve a `/register` sin mostrar el mensaje de registro exitoso.

---

### User Story 4 - Mostrar alternativas sociales pendientes (Priority: P3)

Como usuario, quiero ver las opciones de Google y Apple sin confundirlas con funciones operativas,
para saber que están planificadas.

**Why this priority**: conserva la fidelidad visual sin ampliar el alcance a proveedores OAuth.

**Independent Test**: se activa cada proveedor y se verifica una alerta con el texto
"Próximamente".

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa "Google", **Then** se muestra una
   alerta exacta "Próximamente" y no se navega ni se registra una cuenta.
2. **Given** la pantalla de registro, **When** el usuario activa "Apple", **Then** se muestra una
   alerta exacta "Próximamente" y no se navega ni se registra una cuenta.

---

### User Story 5 - Usar el registro en móvil y escritorio (Priority: P2)

Como usuario, quiero que el registro sea utilizable en pantallas pequeñas y fiel al diseño en
escritorio.

**Why this priority**: garantiza que el diseño responsive forme parte del alcance, no solo del
desktop.

**Independent Test**: se renderiza la interfaz en 1440 px y 320 px y se valida la estructura, el
desplazamiento horizontal y la operabilidad por teclado.

**Acceptance Scenarios**:

1. **Given** un viewport de escritorio amplio, **When** se carga `/register`, **Then** se muestran
   dos paneles y el formulario permanece alineado a la derecha.
2. **Given** un viewport de 960 px o menos, **When** se carga `/register`, **Then** el panel de
   marca se oculta y se muestra solo el panel de formulario.
3. **Given** un viewport desde 320 px hasta escritorio, **When** se usa el formulario, **Then** no
   existe desplazamiento horizontal y todos los controles son alcanzables con teclado.

---

### Edge Cases

- Nombre completo vacío o compuesto solo por espacios: se rechaza.
- Nombre completo supera 80 caracteres: se rechaza con "El nombre completo no puede superar 80 caracteres".
- Correo con espacios periféricos: se normaliza sin distinguir mayúsculas al validar y registrar.
- Correo supera 254 caracteres: se rechaza con "Ingresa un correo electrónico válido".
- Contraseña menor a 8 caracteres: se rechaza.
- Contraseña supera 128 caracteres: se rechaza con "La contraseña no puede superar 128 caracteres".
- Confirmación menor a 8 caracteres o vacía: se usa el mensaje de obligatoriedad o coincidencia
  correspondiente, sin exponer reglas duplicadas.
- El correo ya está registrado en cuentas ficticias o en cuentas creadas durante la sesión: se
  muestra "Este correo ya está registrado".
- El usuario presiona "Crear cuenta" varias veces seguidas: solo se procesa una vez mientras el
  registro está en curso.
- Los datos contienen caracteres especiales válidos: se aceptan dentro de las reglas de formato.
- El registro falla por una configuración o estado inesperado: se muestra un mensaje comprensible
  sin detalles técnicos.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La pantalla DEBE reproducir la estructura visual y los textos del frame
  `04 · Registro` de Figma (`31:2`) y utilizar los componentes y tokens existentes cuando sean
  adecuados.
- **FR-002**: La ruta `/register` DEBE mostrar el formulario de registro.
- **FR-003**: El formulario DEBE incluir los campos "Nombre completo", "Correo electrónico",
  "Contraseña" y "Confirmar contraseña".
- **FR-004**: El campo "Nombre completo" DEBE ser obligatorio y tener entre 1 y 80 caracteres,
  excluyendo valores compuestos únicamente por espacios.
- **FR-005**: El campo "Correo electrónico" DEBE ser obligatorio, normalizarse mediante trim y
  conversión a minúsculas, tener formato válido y no superar 254 caracteres.
- **FR-006**: El campo "Contraseña" DEBE ser obligatorio y tener entre 8 y 128 caracteres.
- **FR-007**: El campo "Confirmar contraseña" DEBE ser obligatorio y coincidir exactamente con
  "Contraseña", respetando mayúsculas y espacios.
- **FR-008**: El checkbox "Acepto los términos y condiciones" DEBE ser obligatorio para enviar
  el formulario.
- **FR-009**: El botón "Crear cuenta" DEBE validar todos los campos y el checkbox antes de
  ejecutar el registro.
- **FR-010**: Los errores inline DEBEN mostrarse junto a su campo, estar asociados mediante
  `aria-describedby`, anunciarse con la semántica apropiada y desaparecer al corregirse el valor.
- **FR-011**: El envío DEBE bloquearse cuando existan errores de validación y el foco DEBE pasar
  al primer campo o control con error.
- **FR-012**: La validación de formato DEBE ejecutarse al salir del campo y al intentar enviar.
- **FR-013**: El botón "Crear cuenta" DEBE mostrar un estado de carga y quedar deshabilitado
  mientras el registro simulado está en curso.
- **FR-014**: La cuenta creada exitosamente DEBE quedar disponible en memoria durante la sesión
  SPA para iniciar sesión.
- **FR-015**: Tras un registro exitoso, el sistema DEBE redirigir a `/login` y mostrar
  "Cuenta creada correctamente. Ya puedes iniciar sesión."
- **FR-016**: Los botones "Google" y "Apple" DEBEN mostrar exactamente la alerta "Próximamente"
  y NO DEBEN ejecutar autenticación, navegación ni creación de cuenta.
- **FR-017**: El texto "¿Ya tienes cuenta? Inicia sesión" DEBE navegar a `/login`.
- **FR-018**: En escritorio DEBE mostrarse el panel de marca y el panel de formulario en dos
  columnas.
- **FR-019**: En viewports de 960 px o menos, el panel de marca DEBE ocultarse y solo DEBE
  mostrarse el formulario.
- **FR-020**: La pantalla DEBE ser utilizable desde 320 px sin desplazamiento horizontal.
- **FR-021**: La pantalla DEBE cumplir WCAG 2.1 nivel AA en orden de foco, etiquetas, contraste,
  semántica y navegación por teclado.
- **FR-022**: La contraseña NO DEBE mostrarse por defecto ni registrarse en consola, URL,
  almacenamiento persistente o mensajes de error.
- **FR-023**: El correo ya registrado DEBE producir un único mensaje genérico
  "Este correo ya está registrado", sin revelar información técnica.
- **FR-024**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible y sin detalles
  internos.

### Key Entities

- **Registro de usuario**: datos ingresados para crear una cuenta; contiene nombre completo, correo,
  contraseña y confirmación. La confirmación no forma parte de la cuenta persistida.
- **Cuenta registrada**: representación de una cuenta disponible en memoria; contiene nombre
  completo, correo normalizado y contraseña para la simulación del login.
- **Estado del registro**: valores, campos visitados, errores inline, aceptación de términos,
  estado de envío y aviso social.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede crear una cuenta válida y llegar a `/login` en menos de 30 segundos
  desde que carga el formulario.
- **SC-002**: El resultado de registro válido o inválido aparece en menos de 2 segundos.
- **SC-003**: Los escenarios P1 y P2 tienen cobertura automatizada y pasan al menos al 100 %.
- **SC-004**: El 100 % de las validaciones inline se comprueba mediante nombres, roles y textos
  accesibles.
- **SC-005**: No existen incumplimientos WCAG 2.1 AA detectables automáticamente en la pantalla.
- **SC-006**: La revisión visual en escritorio y móvil no detecta diferencias relevantes en textos,
  jerarquía, colores aprobados ni orden de elementos frente al diseño.
- **SC-007**: El análisis de secretos no detecta contraseñas, tokens o cuentas reales en archivos
  versionados.
- **SC-008**: En un viewport de 320 px no existe desplazamiento horizontal ni controles fuera del
  área visible.

## Assumptions

- El registro es exclusivamente una simulación del lado del cliente, sin backend ni base de datos.
- Las cuentas creadas pueden convivir en memoria con las cuentas ficticias cargadas mediante
  `VITE_DEMO_USERS`, para permitir iniciar sesión sin recarga.
- Los términos y condiciones se representan mediante un checkbox obligatorio; no se crean rutas,
  modales o documentos adicionales dentro de esta feature.
- La creación de cuentas con Google y Apple queda fuera de alcance; los botones son elementos
  visuales que muestran "Próximamente".
- El idioma de la interfaz es español.
- Se reutilizan los componentes `TextField`, `PasswordField`, `Checkbox`, `Button`, `Alert`,
  `SocialButton`, `Divider` y `BrandPanel` cuando sea posible.
- El diseño de escritorio corresponde a la estructura observada en el frame; la adaptación móvil
  deriva del mismo diseño y oculta el panel de marca por debajo de 960 px.
- No existe BRD ni ARD específico para esta feature; la Constitución del proyecto continúa siendo
  la autoridad para prácticas de arquitectura, seguridad, pruebas y accesibilidad.
