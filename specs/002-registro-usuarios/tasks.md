---

description: "Task list for 002-registro-usuarios"
---

# Tasks: Pantalla de Registro de Usuarios de KynWallet

**Input**: Design documents from `/specs/002-registro-usuarios/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/registration-gateway.md,
contracts/ui-register.md, quickstart.md

**Tests**: OBLIGATORIAS (Constitución, Principio I). Cada bloque empieza por sus pruebas y se
confirma que FALLAN antes de implementar.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede ejecutarse en paralelo (archivos distintos, sin dependencias)
- **[Story]**: historia de spec.md (US1–US6)
- Trazabilidad (9.2): cada `it(...)` empieza con el ID del escenario o requisito.

---

## Phase 1: Setup

- [X] T001 Verificar la línea base: `npm test` en verde (111 pruebas) antes de cambiar código

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: reglas de dominio, puerto, caso de uso, adaptador, enrutador y layout compartido

### Tests ⚠️

- [ ] T002 [P] Pruebas de `validateRegistration` en `src/domain/registration.test.ts`: formulario válido → `{}`; nombre vacío o solo espacios → `NAME_REQUIRED` (US2-8); nombre de 81 caracteres → `NAME_TOO_LONG` (US2-9) y de 80 tras recortar → válido; correo y contraseña con las reglas de 001 (US2-2, US2-3); confirmación vacía → `CONFIRM_REQUIRED`; distinta → `PASSWORDS_MISMATCH` (US2-4); contraseña con espacios respetados; términos sin aceptar → `TERMS_REQUIRED`; formulario vacío → 5 errores (US2-1)
- [ ] T003 [P] Pruebas de `createRegister` en `src/application/register.test.ts`: normaliza correo y recorta el nombre antes de delegar (US1-4); devuelve el resultado del puerto; excepción del puerto → `unavailable` (FR-022)
- [ ] T004 [P] Pruebas de `InMemoryRegistrationGateway` en `src/infrastructure/InMemoryRegistrationGateway.test.ts` según contracts/registration-gateway.md R1–R7 (R7: `InMemoryAuthGateway` con el mismo arreglo autentica la cuenta creada, FR-012)
- [ ] T005 [P] Pruebas del enrutador en `src/ui/routing/router.test.tsx`: `usePath` refleja `location.pathname`; `navigate` hace `pushState` y re-renderiza; `popstate` (Atrás) actualiza la ruta (US3-3); `Link` navega sin recargar y conserva `href` (US3-1)
- [ ] T006 [P] Pruebas de `Checkbox` en `src/ui/components/Checkbox/Checkbox.test.tsx`: `label` como ReactNode conserva el nombre accesible; `error` → `aria-invalid` y `aria-describedby`; acepta `ref`; sin violaciones de `axe`

### Implementation

- [ ] T007 Exportar `validateEmail`, `validatePassword` y `NAME_MAX_LENGTH = 80` desde `src/domain/validation.ts`; usar `NAME_MAX_LENGTH` en `src/infrastructure/loadDemoAccounts.ts` (DRY)
- [ ] T008 Agregar textos a `src/domain/messages.ts`: `NAME_REQUIRED`, `NAME_TOO_LONG`, `CONFIRM_REQUIRED`, `PASSWORDS_MISMATCH`, `TERMS_REQUIRED`, `EMAIL_TAKEN`, `REGISTER_UNAVAILABLE`, `REGISTER_SUCCESS`, `COMING_SOON`
- [ ] T009 Crear `src/domain/registration.ts` (tipos `RegistrationForm`, `NewAccount`, `RegistrationResult`, `RegistrationErrors` y `validateRegistration`) hasta pasar T002
- [ ] T010 Crear `src/application/ports/RegistrationGateway.ts` y `src/application/register.ts` hasta pasar T003
- [ ] T011 Crear `src/infrastructure/InMemoryRegistrationGateway.ts` hasta pasar T004
- [ ] T012 Crear `src/ui/routing/router.ts` (`usePath`, `navigate`) y `src/ui/routing/Link.tsx` (+ `Link.module.css` con el estilo de enlace de `Button` variante `link`) hasta pasar T005
- [ ] T013 Ampliar `src/ui/components/Checkbox/Checkbox.tsx` y su CSS hasta pasar T006, sin romper el uso de "Recordarme"
- [ ] T014 Mover `src/ui/features/login/LoginScreen.*` a `src/ui/layout/AuthLayout/AuthLayout.*` y hacer que `BrandPanel` reciba `title`, `subtitle` y `hideOnMobile` (R8); el login conserva sus textos actuales
- [ ] T015 Crear `src/test/registerStub.ts` (caso de uso falso con `defer`/`release`, como `authStub.ts`)

**Checkpoint**: pruebas de dominio, caso de uso, adaptador, enrutador y Checkbox en verde; login sin regresiones

---

## Phase 3: User Story 1 + 2 - Crear la cuenta y validar los datos (Priority: P1) 🎯 MVP

**Goal**: formulario de registro con validación inline que crea la cuenta y notifica el éxito

**Independent Test**: quickstart escenarios 1–6

### Tests ⚠️

- [ ] T016 [P] [US2] Pruebas de `registerReducer` en `src/ui/features/register/registerReducer.test.ts` según data-model.md (errores solo en campos tocados, recalcular la confirmación al cambiar la contraseña US2-5, `toggleTerms` limpia el error US2-10, `submit` doble ignorado, `email-taken` y `unavailable` vacían contraseñas)
- [ ] T017 [US1] [US2] Pruebas de `RegisterForm` en `src/ui/features/register/RegisterForm.test.tsx`: US1-1 (llama a `onRegistered` tras `success`), US1-2 (carga "Creando cuenta…", un solo envío), US1-3 (Enter envía), US1-6 (error inesperado: alerta, conserva datos, vacía contraseñas), US1-9 (correo ya registrado: mensaje en el campo y foco), US2-1 (5 mensajes y foco en nombre), US2-2, US2-3, US2-4, US2-5, US2-6, US2-7 (`aria-describedby`), US2-9, US2-10; FR-018 (ni `console` ni `Storage` reciben la contraseña); sin violaciones de `axe` con y sin errores

### Implementation

- [ ] T018 [US2] Crear `src/ui/features/register/registerReducer.ts` hasta pasar T016
- [ ] T019 [US1] Crear `src/ui/features/register/useRegisterForm.ts` (envío único con `inFlight`, como `useLoginForm`)
- [ ] T020 [US1] [US2] Crear `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` con los textos y el orden del frame `04 · Registro` (contracts/ui-register.md) hasta pasar T017

**Checkpoint**: el formulario funciona aislado con un caso de uso falso

---

## Phase 4: User Story 3 - Navegación entre registro e inicio de sesión (Priority: P2)

### Tests ⚠️

- [ ] T021 [US3] Pruebas de integración en `src/App.test.tsx`: `/registro` muestra el registro y `/login` el login (US3-4); "Inicia sesión" → `/login` (US3-1); "Regístrate" → `/registro` (US3-2); Atrás vuelve (US3-3); ruta desconocida → `/login`; `document.title` por ruta; registro exitoso → `/login` con mensaje de éxito (US1-1) que desaparece al escribir (US1-5) y no reaparece tras navegar; la cuenta creada inicia sesión (US1-8, con gateways en memoria reales); `axe` en ambas pantallas
- [ ] T022 [US3] Actualizar `src/ui/features/login/LoginForm.test.tsx`: "Regístrate" es un enlace a `/registro` (FR-015) y sale del caso US5-1 de 001; el mensaje de éxito recibido se muestra como `status`

### Implementation

- [ ] T023 [US3] `LoginForm`: "Regístrate" pasa a `Link` a `/registro`; nueva prop opcional `successMessage` que se oculta al primer cambio
- [ ] T024 [US3] `App.tsx`: recibe `authenticate` y `register`; rutas, `document.title`, `flash` en memoria
- [ ] T025 [US1] `main.tsx`: un único arreglo de cuentas para `InMemoryAuthGateway` e `InMemoryRegistrationGateway` (R4)

---

## Phase 5: User Story 4 - Responsive (Priority: P2)

- [ ] T026 [US4] CSS: `BrandPanel` con `hideOnMobile` se oculta por debajo de 960 px; formulario sin scroll horizontal desde 320 px (verificación manual: quickstart escenario 10)

---

## Phase 6: User Story 5 y 6 - Avisos y visibilidad de contraseñas (Priority: P3)

- [ ] T027 [US5] Pruebas en `RegisterForm.test.tsx`: Google, Apple y "términos y condiciones" muestran "Próximamente", conservan datos y no cambian la casilla (US5-1, US5-2)
- [ ] T028 [US6] Pruebas en `RegisterForm.test.tsx`: cada campo de contraseña tiene su propio control de visibilidad independiente (US6-1)
- [ ] T029 [US5] [US6] Implementación correspondiente en `RegisterForm.tsx` hasta pasar T027–T028

---

## Phase 7: Polish & Cross-Cutting

- [ ] T030 Actualizar `README.md` (rutas, registro, arquitectura) y `index.html` si aplica (8.3)
- [ ] T031 `npm run lint`, `npm run format`, `npm run typecheck`, `npm run test:coverage` (≥ 80 %), `npm run build` y `npm run scan:secrets` en verde

---

## Dependencies & Execution Order

- Phase 2 bloquea a todas las historias. T002–T006 en paralelo; luego T007–T015.
- Phase 3 (MVP) antes de Phase 4, que integra las rutas.
- Phases 5 y 6 dependen de Phase 3.
- Phase 7 al final.
