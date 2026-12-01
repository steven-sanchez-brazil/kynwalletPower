---

description: "Task list for 002-registro-usuarios"
---

# Tasks: Pantalla de Registro de Usuarios de KynWallet

**Input**: Design documents from `/specs/002-registro-usuarios/`

**Prerequisites**: plan.md, spec.md, checklists/requirements.md

**Tests**: OBLIGATORIAS. La Constitución, Principio I, exige escribir las pruebas antes del código
de producción, confirmar que fallan y luego implementar. Cada historia empieza por sus pruebas.

**Organization**: Las tareas se agrupan por historia de usuario para permitir implementación y
prueba independientes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos diferentes, sin dependencias).
- **[Story]**: Historia US1-US5 a la que pertenece la tarea.
- Todas las rutas son relativas a la raíz del repositorio.
- Las pruebas viven junto al código (`*.test.ts` o `*.test.tsx`).
- Trazabilidad obligatoria: cada `it(...)` comienza con `US` o `FR`, por ejemplo
  `it('US2-3: corrige el error al cambiar el correo')`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparar la documentación y confirmar que el proyecto existente puede albergar el
registro sin inicialización duplicada.

- [ ] T001 Revisar los componentes existentes y confirmar que el registro reutiliza `TextField`,
  `PasswordField`, `Checkbox`, `Button`, `Alert`, `SocialButton`, `Divider` y `BrandPanel`
  (Principio 8.5).
- [ ] T002 Confirmar en `package.json`, `vite.config.ts` y `tsconfig.json` que no se requiere una
  nueva dependencia de routing, formularios o estado global.
- [ ] T003 [P] Agregar un contrato observable de UI en
  `specs/002-registro-usuarios/contracts/ui-register.md` con roles, nombres accesibles, errores,
  estados y textos exactos.
- [ ] T004 [P] Crear `specs/002-registro-usuarios/data-model.md` con `RegistrationData`,
  `RegistrationResult`, `RegistrationState`, invariantes y transiciones.
- [ ] T005 [P] Crear `specs/002-registro-usuarios/research.md` con las decisiones visuales,
  responsive, routing ligero, memoria compartida y concurrencia de envíos.
- [ ] T006 [P] Crear `specs/002-registro-usuarios/quickstart.md` con los pasos de ejecución,
  registros válidos e inválidos y navegación entre `/register` y `/login`.

**Checkpoint**: el proyecto existente queda identificado y la feature tiene documentación de
diseño, datos y contratos.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Añadir el modelo de dominio y las reglas compartidas que usarán todas las historias.
No iniciar ninguna historia hasta completar esta fase.

### Tests first

- [ ] T007 [P] Escribir las pruebas de dominio en `src/domain/registration.test.ts` para
  `RegistrationData`, `RegistrationResult`, límites de nombre y normalización de correo.
- [ ] T008 [P] Ampliar `src/domain/validation.test.ts` con las reglas de registro: nombre vacío,
  nombre mayor a 80 caracteres, correo inválido, contraseña menor/mayor a límites, confirmación
  diferente y términos no aceptados.
- [ ] T009 [P] Escribir las pruebas del puerto en
  `src/application/registerUser.test.ts` para delegación, correo normalizado, contraseña sin
  modificación, duplicado y resultado inesperado.
- [ ] T010 [P] Escribir las pruebas de almacenamiento compartido en
  `src/infrastructure/InMemoryRegistrationGateway.test.ts` para crear una cuenta, rechazar un
  correo duplicado y permitir el login posterior con la nueva cuenta.
- [ ] T011 [P] Escribir las pruebas del reducer en
  `src/ui/features/register/registerReducer.test.ts` para estado inicial, valores, campos tocados,
  carga, duplicado, éxito y aviso social.

### Implementation

- [ ] T012 [P] Añadir a `src/domain/registration.ts` los tipos `RegistrationData`,
  `RegistrationResult` y reglas puras de nombre, confirmación y términos.
- [ ] T013 [P] Ampliar `src/domain/messages.ts` con los textos de todos los errores de registro,
  duplicado, éxito, `Próximamente` y errores inesperados.
- [ ] T014 [P] Crear `src/application/ports/RegistrationGateway.ts` con el contrato
  `register(data): Promise<RegistrationResult>`.
- [ ] T015 [P] Crear `src/application/registerUser.ts` con el caso de uso que normaliza y delega
  en `RegistrationGateway`.
- [ ] T016 [P] Implementar las reglas de `src/domain/validation.ts` y hacer pasar T008, sin
  duplicar validaciones en componentes o infraestructura.
- [ ] T017 [P] Implementar `src/infrastructure/InMemoryRegistrationGateway.ts` contra una colección
  compartida de `DemoAccount[]`, haciendo pasar T010.
- [ ] T018 [P] Implementar `src/ui/features/register/registerReducer.ts` y sus estados, haciendo
  pasar T011.
- [ ] T019 [P] Adaptar `src/ui/layout/BrandPanel/BrandPanel.tsx` mediante props o variante para
  mostrar el contenido exacto del frame `04 · Registro` sin duplicar estructura.

**Checkpoint**: validaciones, caso de uso, cuentas compartidas y estado base están probados.

---

## Phase 3: User Story 1 - Crear una cuenta de demostración (Priority: P1) 🎯 MVP

**Goal**: el usuario completa datos válidos, crea una cuenta en memoria y navega a `/login`.

**Independent Test**: ingresar datos válidos y términos aceptados, ejecutar "Crear cuenta" y
verificar `/login` más el mensaje de éxito.

### Tests for User Story 1 ⚠️

- [ ] T020 [P] [US1] Escribir pruebas de integración de
  `src/ui/features/register/RegisterForm.test.tsx` para registro válido, cuenta disponible durante
  la SPA y navegación a `/login`.
- [ ] T021 [P] [US1] Escribir pruebas de integración en `src/App.test.tsx` para renderizar
  `/register`, navegar a `/login` tras éxito y mostrar el aviso exacto.
- [ ] T022 [P] [US1] Escribir pruebas de integración entre registro y login para iniciar sesión
  inmediatamente con el correo normalizado y contraseña creada.
- [ ] T023 [P] [US1] Escribir una prueba de que recargar elimina las cuentas registradas en la
  sesión y conserva solo las configuradas en `VITE_DEMO_USERS` (sin persistencia).

### Implementation for User Story 1

- [ ] T024 [P] [US1] Implementar
  `src/ui/features/register/useRegisterForm.ts` con `useReducer`, validación, envío único y despacho
  del caso de uso.
- [ ] T025 [US1] Implementar `src/ui/features/register/RegisterForm.tsx` con nombre completo,
  correo, contraseña, confirmación, términos y botón "Crear cuenta".
- [ ] T026 [US1] Implementar `src/ui/features/register/RegisterForm.module.css` y
  `src/ui/features/register/RegisterScreen.tsx` reutilizando `LoginScreen` o una composición
  compatible.
- [ ] T027 [US1] Conectar en `src/main.tsx` una instancia compartida de cuentas con el gateway
  existente de autenticación y el nuevo gateway de registro.
- [ ] T028 [US1] Ampliar `src/App.tsx` para resolver `/register` y `/login`, navegar con
  `history.pushState()` y responder a `popstate` sin React Router.
- [ ] T029 [US1] Hacer que el registro exitoso navegue a `/login` y pase el estado visual
  exacto "Cuenta creada correctamente. Ya puedes iniciar sesión." al login.
- [ ] T030 [US1] Permitir que `LoginForm` consulte la colección compartida y autentique una cuenta
  creada sin recarga.

**Checkpoint**: US1 crea una cuenta, redirige a `/login` y permite iniciar sesión.

---

## Phase 4: User Story 2 - Validar los datos antes de registrar (Priority: P1)

**Goal**: todos los campos y el checkbox muestran errores inline antes de ejecutar el registro.

**Independent Test**: enviar vacío y combinaciones inválidas; el gateway no se invoca y el foco se
mueve al primer error.

### Tests for User Story 2 ⚠️

- [ ] T031 [P] [US2] Ampliar `src/domain/validation.test.ts` con los mensajes exactos de
  obligatoriedad, formato de correo, longitud de contraseña y coincidencia.
- [ ] T032 [P] [US2] Ampliar `registerReducer.test.ts` para `blur`, campos tocados, `submit`
  inválido, limpieza al corregir y estado `submitting`.
- [ ] T033 [P] [US2] Añadir pruebas RTL de `RegisterForm.test.tsx` para formulario vacío, primer
  foco con error, correo inválido, contraseña corta y confirmación distinta.
- [ ] T034 [P] [US2] Añadir pruebas para el checkbox obligatorio y para que el término aceptado
  permita el envío.
- [ ] T035 [P] [US2] Añadir pruebas de correo duplicado y error inesperado en el caso de uso y
  adaptador.

### Implementation for User Story 2

- [ ] T036 [P] [US2] Completar el reducer para marcar campos como tocados, calcular errores
  visibles y evitar transiciones a carga cuando hay errores (FR-006).
- [ ] T037 [P] [US2] Añadir referencias accesibles con `aria-describedby` y `aria-invalid` en
  `RegisterForm.tsx`, reutilizando `TextField` y `Checkbox`.
- [ ] T038 [US2] Implementar el foco al primer campo/control inválido al enviar y el foco a contraseña
  o confirmación según corresponda.
- [ ] T039 [US2] Mostrar el estado de carga en "Crear cuenta", deshabilitar envíos adicionales y
  evitar doble registro mediante la protección `inFlight`.
- [ ] T040 [US2] Mostrar "Este correo ya está registrado" y un mensaje seguro para errores
  inesperados, sin detalles internos.
- [ ] T041 [US2] Mostrar y ocultar los errores conforme el valor cambia o vuelve a ser válido,
  reutilizando `Alert` solo para mensajes globales.

**Checkpoint**: US2 bloquea registros inválidos y anuncia los errores correctamente.

---

## Phase 5: User Story 3 - Navegar desde el registro (Priority: P2)

**Goal**: el usuario puede regresar al login desde el enlace solicitado.

**Independent Test**: navegar desde `/register` a `/login` y comprobar el comportamiento del botón
atrás.

### Tests for User Story 3 ⚠️

- [ ] T042 [P] [US3] Probar en `RegisterForm.test.tsx` que "¿Ya tienes cuenta? Inicia sesión"
  ejecuta navegación exacta a `/login`.
- [ ] T043 [P] [US3] Probar en `App.test.tsx` que el enlace no recarga la página y que el botón
  atrás vuelve a `/register`.
- [ ] T044 [P] [US3] Probar que navegar a `/login` manualmente no muestra el mensaje de registro
  exitoso salvo que exista un registro válido previo.

### Implementation for User Story 3

- [ ] T045 [US3] Añadir el enlace como `Button variant="link"` con navegación SPA a `/login`.
- [ ] T046 [US3] Registrar y limpiar el estado de éxito para que solo se muestre inmediatamente
  después de un registro válido y no tras navegación normal o recarga.

**Checkpoint**: US3 navega sin recarga y conserva el estado de éxito solo en el contexto correcto.

---

## Phase 6: User Story 4 - Mostrar alternativas sociales pendientes (Priority: P3)

**Goal**: Google y Apple conservan la fidelidad visual y muestran una alerta informativa.

**Independent Test**: activar Google y Apple por separado y comprobar la alerta "Próximamente".

### Tests for User Story 4 ⚠️

- [ ] T047 [P] [US4] Añadir pruebas en `RegisterForm.test.tsx` para Google y Apple; deben mostrar
  `role="status"` con "Próximamente" y no registrar ni navegar.
- [ ] T048 [P] [US4] Añadir una prueba de que la alerta social no modifica los valores del
  formulario ni las validaciones.

### Implementation for User Story 4

- [ ] T049 [US4] Reutilizar `SocialButton` para Google y Apple y conectar ambos a una única
  acción que despliega "Próximamente".
- [ ] T050 [US4] Renderizar la alerta social con `Alert tone="info"` sin limpiar datos ni cambiar
  la ruta.

**Checkpoint**: US4 ofrece alertas sociales accesibles sin implementar OAuth.

---

## Phase 7: User Story 5 - Usar el registro en móvil y escritorio (Priority: P2)

**Goal**: reproducir dos paneles en escritorio y ocultar el panel de marca en mobile.

**Independent Test**: revisar 1440 px y 320 px; verificar dos columnas, una columna y ausencia de
overflow.

### Tests for User Story 5 ⚠️

- [ ] T051 [P] [US5] Añadir pruebas CSS/layout o de composición para que el registro renderice
  `BrandPanel` sobre 960 px y no lo renderice o lo oculte por debajo.
- [ ] T052 [P] [US5] Añadir pruebas de accesibilidad RTL/axe sobre el formulario vacío, con
  errores y con la alerta social.
- [ ] T053 [P] [US5] Añadir una prueba RTL de tabulación y Enter desde el campo de confirmación
  sin romper el orden de foco.

### Implementation for User Story 5

- [ ] T054 [US5] Crear los estilos responsivos de `RegisterScreen.module.css`: 2 columnas desde
  960 px, una columna por debajo y padding lateral desde 320 px.
- [ ] T055 [US5] Configurar el contenido visual exacto del registro en `BrandPanel` y adaptar su
  titular, texto de apoyo y tarjeta.
- [ ] T056 [US5] Ajustar el ancho máximo del formulario, alturas de controles, gap, bordes y focus
  ring con los tokens existentes.
- [ ] T057 [US5] Verificar manualmente y mediante pruebas que no existe overflow horizontal en
  viewport 320 px y que todos los controles permanecen accesibles.

**Checkpoint**: US5 conserva WCAG y el layout responsive requerido.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: cerrar integración, trazabilidad, documentación y controles de calidad.

- [ ] T058 [P] Ampliar `src/App.test.tsx` para verificar `/`, `/login`, `/register` y rutas
  desconocidas.
- [ ] T059 [P] Ampliar los tests de accesibilidad del login para comprobar que el mensaje de éxito
  aparece como `role="status"` y no introduce nuevos errores axe.
- [ ] T060 [P] Confirmar que ninguna prueba ni implementación registra contraseñas, configura
  cuentas reales o escribe secretos en archivos versionados.
- [ ] T061 [P] Actualizar `README.md` con `/register`, `/login`, memoria de cuentas y ejecución
  local de la feature.
- [ ] T062 [P] Actualizar el contrato `ui-register.md` después de la implementación sin diferir
  nombres, roles o textos definidos en la spec.
- [ ] T063 Ejecutar el ciclo de pruebas TDD completo y comprobar que todas las pruebas de nueva
  feature pasan.
- [ ] T064 Ejecutar `npm run verify` y corregir únicamente fallos causados por esta feature.
- [ ] T065 Realizar la revisión visual del frame `04 · Registro` en 1440 px y 320 px y registrar
  cualquier desviación de contraste como excepción aprobable de la Constitución.
- [ ] T066 Revisar el diff final y confirmar trazabilidad bidirecional entre spec, FR/US, código
  y pruebas.

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: puede iniciarse inmediatamente.
- **Foundational (Phase 2)**: depende de Phase 1 y bloquea todas las historias.
- **US1 (Phase 3)**: depende de Phase 2 y constituye el MVP.
- **US2 (Phase 4)**: depende de Phase 2; puede desarrollarse tras US1 o en paralelo una vez el
  contrato de formulario esté establecido.
- **US3 (Phase 5)**: depende de routing y navegación definidos en US1.
- **US4 (Phase 6)**: depende de los componentes compartidos de Phase 2 y puede implementarse en
  paralelo con US5.
- **US5 (Phase 7)**: depende de la estructura visual de US1.
- **Polish (Phase 8)**: depende de que todas las historias requeridas estén implementadas.

### User story independence

- **US1** entrega la creación de cuenta y la redirección.
- **US2** entrega validación y no depende de éxito para probarse.
- **US3** usa el routing mínimo y puede verificarse independientemente.
- **US4** solo muestra avisos; no depende de un backend.
- **US5** modifica layout y accesibilidad sin cambiar reglas de negocio.

### Parallel opportunities

- Todas las tareas marcadas `[P]` pueden ejecutarse simultáneamente si pertenecen a archivos
  diferentes.
- Las pruebas de dominio, infraestructura y reducer pueden escribirse en paralelo.
- El layout desktop/mobile y los botones sociales pueden desarrollarse en paralelo una vez existan
  los componentes compartidos.
- Las tareas de documentación pueden ejecutarse en paralelo con las pruebas iniciales.

## Implementation Strategy

### MVP First (US1 only)

1. Completar Phase 1 y Phase 2.
2. Completar Phase 3.
3. Verificar US1 de punta a punta.
4. Detenerse y demostrar el flujo antes de continuar.

### Incremental Delivery

1. Añadir US2 para validaciones completas.
2. Añadir US3 para navegación hacia `/login`.
3. Añadir US4 para proveedores pendientes.
4. Añadir US5 para responsive y accesibilidad.
5. Ejecutar Polish y `npm run verify`.
