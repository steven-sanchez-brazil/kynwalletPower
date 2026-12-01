# Feature Specification: Registro de usuario de KynWallet

**Feature Branch**: `002-register-user`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Crear el registro de usuario con nombre completo, correo
electrónico, contraseña y confirmación de contraseña; aceptación de términos y condiciones;
validación antes del envío; opciones sociales informativas; acceso al login; redirección al login
con confirmación al registrarse correctamente; validaciones inline y diseño adaptable."

**Diseño de referencia**: Figma, frame `04 · Registro` (archivo
[Billetera Virtual - Prototipos](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=31-2)).
En escritorio presenta dos paneles; en móvil se muestra solo el formulario, según el requisito
de esta feature.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta (Priority: P1)

Como visitante, quiero completar mis datos y aceptar los términos y condiciones para registrar
una cuenta en KynWallet.

**Independent Test**: completar los campos con datos válidos, aceptar los términos y enviar;
comprobar la navegación a `/login` y que allí se muestra un mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** el formulario de registro, **When** el usuario completa todos los campos con valores
   válidos, confirma la contraseña y acepta los términos, **Then** se procesa el registro y, si
   resulta exitoso, se redirige a `/login` y se muestra un mensaje de éxito.
2. **Given** el formulario con datos válidos, **When** el usuario activa "Crear cuenta", **Then**
   se validan todos los campos antes de procesar el registro.
3. **Given** uno o más valores inválidos o requeridos ausentes, **When** el usuario activa
   "Crear cuenta", **Then** se muestran los errores inline correspondientes y el registro no se
   procesa.
4. **Given** el registro no se ha completado correctamente, **When** el usuario permanece en el
   formulario, **Then** no se le presenta una confirmación de registro exitoso.

### User Story 2 - Corregir errores del formulario (Priority: P1)

Como visitante, quiero ver los errores junto a los campos que debo corregir para completar el
registro correctamente.

**Independent Test**: enviar campos vacíos, un correo inválido, una contraseña de menos de ocho
caracteres y contraseñas distintas; verificar los errores asociados y que no se procesa el
registro.

**Acceptance Scenarios**:

1. **Given** un campo obligatorio vacío, **When** se intenta crear la cuenta, **Then** ese campo
   muestra un error inline.
2. **Given** un correo con formato inválido, **When** se intenta crear la cuenta, **Then** el
   correo muestra un error inline y no se procesa el registro.
3. **Given** una contraseña de menos de ocho caracteres, **When** se intenta crear la cuenta,
   **Then** la contraseña muestra un error inline y no se procesa el registro.
4. **Given** una contraseña y su confirmación que no coinciden, **When** se intenta crear la
   cuenta, **Then** la confirmación muestra un error inline y no se procesa el registro.
5. **Given** los términos sin aceptar, **When** se intenta crear la cuenta, **Then** no se
   procesa el registro.
6. **Given** un valor corregido, **When** el formulario vuelve a validarse, **Then** se actualiza
   o elimina el error inline correspondiente.

### User Story 3 - Usar las opciones de acceso existentes (Priority: P2)

Como visitante, quiero volver al login si ya tengo una cuenta y saber que Google y Apple aún no
están disponibles.

**Independent Test**: activar cada botón social y el enlace de login; comprobar el aviso y la
ruta de destino respectivos.

**Acceptance Scenarios**:

1. **Given** el formulario de registro, **When** el usuario activa Google o Apple, **Then** se
   muestra una alerta con el texto "Próximamente".
2. **Given** el formulario de registro, **When** el usuario activa "¿Ya tienes cuenta? Inicia
   sesión", **Then** navega a `/login`.

### User Story 4 - Usar el formulario en escritorio y móvil (Priority: P2)

Como visitante, quiero que el registro se adapte al dispositivo para poder completarlo tanto en
escritorio como en móvil.

**Independent Test**: revisar el formulario en una vista de escritorio y otra móvil.

**Acceptance Scenarios**:

1. **Given** una vista de escritorio, **When** se muestra el registro, **Then** se presenta una
   distribución de dos paneles.
2. **Given** una vista móvil, **When** se muestra el registro, **Then** se presenta solo el
   formulario, sin el panel de marca.

## Edge Cases

- Se intenta enviar el formulario sin completar ningún campo.
- El correo no cumple el formato existente del proyecto.
- La contraseña tiene menos de ocho caracteres.
- La confirmación no coincide con la contraseña.
- No se aceptan los términos y condiciones.
- Se corrige un campo después de que aparezca su error.
- Se llega a `/login` mediante el enlace del formulario o tras un registro exitoso; el mensaje
  de éxito solo corresponde al segundo caso.
- Google o Apple se activan repetidamente; cada activación informa "Próximamente" sin iniciar un
  flujo de autenticación social.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El formulario DEBE presentar los campos "Nombre completo", "Correo electrónico",
  "Contraseña" y "Confirmar contraseña".
- **FR-002**: El formulario DEBE presentar una casilla para aceptar los términos y condiciones.
- **FR-003**: El botón DEBE llamarse "Crear cuenta" y DEBE validar todos los campos y la
  aceptación de términos antes de procesar el registro. Si existe algún error, NO DEBE procesarlo.
- **FR-004**: Los botones Google y Apple DEBEN mostrar una alerta con el texto exacto
  "Próximamente" y NO DEBEN iniciar autenticación social.
- **FR-005**: El enlace "¿Ya tienes cuenta? Inicia sesión" DEBE navegar a `/login`.
- **FR-006**: Si el registro resulta exitoso, el sistema DEBE redirigir a `/login` y mostrar allí
  un mensaje de éxito.
- **FR-007**: La validación DEBE mostrar errores inline para campos obligatorios vacíos, correo
  inválido, contraseña de menos de ocho caracteres y contraseñas que no coinciden. Al intentar
  enviar, no se DEBE procesar el registro mientras haya errores.
- **FR-008**: En escritorio, la pantalla DEBE presentar dos paneles; en móvil, DEBE mostrar solo
  el formulario.
- **FR-009**: La interfaz y sus mensajes DEBEN estar en español, de acuerdo con el idioma del
  proyecto.
- **FR-010**: La interfaz DEBE cumplir WCAG 2.1 nivel AA conforme a la Constitución, incluyendo
  etiquetas asociadas, errores anunciables y operación por teclado.
- **FR-011**: La contraseña y otros datos personales NO DEBEN exponerse en URL, registros de
  diagnóstico o mensajes de error, conforme a la Constitución.

### Key Entities

- **Datos de registro**: nombre completo, correo electrónico, contraseña y confirmación de
  contraseña. La confirmación existe para validar el formulario; no constituye un dato distinto
  del usuario.
- **Aceptación de términos**: estado de la casilla de aceptación asociado al envío del
  formulario.
- **Resultado de registro**: resultado exitoso que desencadena la navegación a `/login` con
  mensaje de éxito. Esta especificación no define otros resultados de registro.
- **Mensaje de éxito**: confirmación visible en `/login` después de un registro exitoso. El
  texto exacto no fue especificado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Todas las validaciones FR-007 se verifican con pruebas automatizadas; los casos
  inválidos no procesan el registro.
- **SC-002**: El escenario exitoso termina en `/login` y muestra un mensaje de éxito; el enlace
  de login también llega a `/login` sin atribuirle éxito a un registro no realizado.
- **SC-003**: Google y Apple muestran el texto exacto "Próximamente" y no inician autenticación.
- **SC-004**: La vista de escritorio muestra dos paneles y la vista móvil únicamente el
  formulario, sin desplazamiento horizontal en el ancho móvil de referencia del proyecto (320px).
- **SC-005**: La pantalla supera las comprobaciones automatizadas de accesibilidad y permite
  completar el formulario con teclado, conforme a WCAG 2.1 AA.

## Assumptions & Boundaries

- El idioma es español y el diseño de referencia es el frame `04 · Registro` de Figma.
- Para mantener compatibilidad con el modelo actual, se reutilizan sus límites existentes:
  correo de hasta 254 caracteres, contraseña de 8 a 128 caracteres y nombre de 1 a 80
  caracteres. No se añaden reglas de formato o complejidad de contraseña adicionales.
- La casilla de aceptación debe estar marcada para procesar el formulario; no se prescribe el
  texto del error de aceptación.
- El requisito pide un mensaje de éxito pero no determina su texto exacto.
- El proyecto actual es una demo cliente sin backend ni base de datos. Esta feature no define
  persistencia de usuarios, registro remoto, unicidad de correo ni manejo de errores de servicios;
  no se deben introducir esos comportamientos sin una decisión aprobada.
- La especificación define la navegación observable a `/login`; la estrategia técnica de rutas
  y de transporte del mensaje de éxito se resolverá en planificación sin añadir una dependencia
  innecesaria.
- No existen BRD ni ARD conocidos para esta feature. Si se incorporan, la especificación DEBE
  alinearse con ellos conforme al Principio VI de la Constitución.
