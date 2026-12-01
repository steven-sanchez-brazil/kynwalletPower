---

description: "Task list for Registro de Usuarios de KynWallet"
---

# Tasks: Registro de Usuarios de KynWallet

**Input**: Design documents from `/specs/002-registro-usuarios/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: OBLIGATORIAS. La Constitución (Principio I, no negociable) exige TDD: cada prueba se
escribe y se ve fallar antes del código que la satisface. Los casos se nombran con el escenario o
requisito (`US2-4`, `FR-012`).

**Organization**: tareas agrupadas por historia de usuario.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede ejecutarse en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia de usuario de spec.md (US1…US5)

## Path Conventions

Proyecto único: `src/` en la raíz; pruebas junto al código (`*.test.ts(x)`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: recursos del diseño y tokens.

- [ ] T001 [P] Descargar con `curl -L` los recursos del frame `04 · Registro` desde las URLs de `get_design_context` (nodo `31:2`) a `src/ui/assets/logo-dot.svg` (31:4), `src/ui/assets/logo-dot-2.svg` (31:5), `src/ui/assets/eye-filled.svg` (31:28) y `src/ui/assets/social-dot.svg` (31:42), sin modificar su contenido (research.md R5)
- [ ] T002 [P] Agregar el token `--brand-gradient-register: linear-gradient(70.73deg, #ff8a65 31.7%, #ef5226 83.46%)` y `--card-chip-line: rgba(22, 24, 44, 0.15)` en `src/ui/styles/tokens.css` (research.md R5)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: reglas de dominio, enrutamiento y layout compartido que necesitan todas las historias.

**⚠️ CRITICAL**: ninguna historia puede empezar antes de completar esta fase.

- [ ] T003 Escribir pruebas que fallen de `validateRegistration` en `src/domain/registration.test.ts`: una tabla por campo con vacíos, solo espacios, límites 2/80 del nombre, caracteres no permitidos, correo inválido y > 254, contraseña 7/8/128/129 sin recorte, confirmación vacía y distinta, términos sin aceptar y formulario válido → `{}` (data-model.md `RegistrationForm.fullName`, `RegistrationForm.email`, `RegistrationForm.password`, `RegistrationForm.confirmPassword`, `RegistrationForm.acceptedTerms`)
- [ ] T004 Agregar en `src/domain/messages.ts` los mensajes `FULL_NAME_REQUIRED`, `FULL_NAME_INVALID`, `CONFIRM_PASSWORD_REQUIRED`, `PASSWORDS_MISMATCH`, `TERMS_REQUIRED`, `EMAIL_TAKEN`, `REGISTRATION_UNAVAILABLE`, `REGISTRATION_SUCCESS` y `COMING_SOON` con los textos de data-model.md y contracts/ui-registro.md
- [ ] T005 Exportar `validateEmail` y `validatePassword` desde `src/domain/validation.ts` sin cambiar su comportamiento (las pruebas existentes siguen en verde)
- [ ] T006 Implementar `src/domain/registration.ts`: tipos `RegistrationForm`, `RegistrationRequest`, `RegistrationResult`, `RegistrationErrors`, constantes `FULL_NAME_MIN_LENGTH`/`FULL_NAME_MAX_LENGTH` y `validateRegistration` hasta que T003 pase (data-model.md `RegistrationForm.*`, `RegistrationRequest`, `RegistrationResult`)
- [ ] T007 [P] Usar `FULL_NAME_MAX_LENGTH` del dominio en lugar de la constante local en `src/infrastructure/loadDemoAccounts.ts` (refactor; `loadDemoAccounts.test.ts` sigue en verde)
- [ ] T008 [P] Escribir pruebas que fallen de `resolveRoute` en `src/ui/routing/routes.test.ts`: `/login` → login, `/registro` → register, `/`, `/otra` y `/registro/x` → login (contracts/ui-registro.md, Rutas)
- [ ] T009 Implementar `ROUTES` y `resolveRoute` en `src/ui/routing/routes.ts` hasta que T008 pase
- [ ] T010 Escribir pruebas que fallen de `useRoute` y `navigate` en `src/ui/routing/useRoute.test.tsx`: lee la ruta inicial, `navigate` agrega entrada y re-renderiza, `popstate` re-renderiza, la raíz y rutas desconocidas se reemplazan por `/login` con `replaceState` (FR-017, research.md R1)
- [ ] T011 Implementar `useRoute` y `navigate` en `src/ui/routing/useRoute.ts` con `useSyncExternalStore` hasta que T010 pase
- [ ] T012 Mover `src/ui/features/login/LoginScreen.tsx` y `LoginScreen.module.css` a `src/ui/layout/AuthLayout/AuthLayout.tsx` y `AuthLayout.module.css`; `AuthLayout` recibe `brand: ReactNode` y `children`; actualizar `src/App.tsx` (las pruebas existentes siguen en verde)
- [ ] T013 Escribir pruebas que fallen de `BrandPanel` en `src/ui/layout/BrandPanel/BrandPanel.test.tsx`: muestra `title` y `description` recibidos; la variante `register` usa `logo-dot.svg` y `logo-dot-2.svg`; la variante por defecto conserva `logo-mark.svg`
- [ ] T014 Implementar en `src/ui/layout/BrandPanel/BrandPanel.tsx` y `.module.css` las props `title: ReactNode`, `description: string` y `variant?: 'login' | 'register'` (degradado, logo de dos elipses en 56/64 y 60/76, texto a 22 px, línea del chip solo en `register`) hasta que T013 pase; el login pasa sus textos actuales

**Checkpoint**: dominio, rutas y layout listos.

---

## Phase 3: User Story 1 - Crear una cuenta con datos válidos (Priority: P1) 🎯 MVP

**Goal**: registrar una cuenta válida y llegar a `/login` con el mensaje de éxito; la cuenta sirve para iniciar sesión.

**Independent Test**: completar los 4 campos válidos, aceptar términos, "Crear cuenta" → `/login` con "¡Tu cuenta fue creada con éxito! Inicia sesión para continuar."; iniciar sesión con esa cuenta → bienvenida.

### Tests for User Story 1 ⚠️ (escribir primero y verlas fallar)

- [ ] T015 [P] [US1] Pruebas de contrato C1–C6 de `register` en `src/infrastructure/InMemoryAuthGateway.test.ts`, incluida `authenticate` exitosa tras registrar y que la lista inicial no se modifica (contracts/registration-gateway.md; data-model.md `Account.email`)
- [ ] T016 [P] [US1] Pruebas de `createRegisterAccount` en `src/application/registerAccount.test.ts`: normaliza `fullName` y `email`, no envía `confirmPassword` ni `acceptedTerms`, rechazo del puerto → `unavailable` (data-model.md `RegistrationRequest.fullName`, `RegistrationRequest.email`, `RegistrationRequest.password`)
- [ ] T017 [P] [US1] Pruebas de `registerReducer` en `src/ui/features/register/registerReducer.test.ts`: `change`, `toggleTerms`, `submit` válido → `submitting`, `submit` repetido ignorado (FR-010) (data-model.md `RegisterFormState.status`, `RegisterFormState.values`, `RegisterFormState.acceptedTerms`)
- [ ] T018 [P] [US1] Pruebas de `RegisterForm` en `src/ui/features/register/RegisterForm.test.tsx`: US1-1 llama `registerAccount` con los datos y luego `onRegistered`; US1-2 botón "Creando cuenta…" con `aria-busy` y deshabilitado; US1-3 correo normalizado; US1-4 Enter envía
- [ ] T019 [P] [US1] Pruebas de integración en `src/App.test.tsx`: en `/registro` se ve "Crea tu cuenta"; registro exitoso → URL `/login` y mensaje de éxito; US1-5 tras otra navegación el mensaje no reaparece; US1-6 login con la cuenta nueva muestra "¡Bienvenido, <nombre>!"

### Implementation for User Story 1

- [ ] T020 [P] [US1] Crear el puerto `src/application/ports/RegistrationGateway.ts`
- [ ] T021 [US1] Implementar `createRegisterAccount` en `src/application/registerAccount.ts` hasta que T016 pase
- [ ] T022 [US1] Implementar `register` en `src/infrastructure/InMemoryAuthGateway.ts` (lista interna copiada, mismo `delayMs`, `implements RegistrationGateway`) hasta que T015 pase
- [ ] T023 [US1] Implementar `initialRegisterState` y `registerReducer` (acciones `change`, `toggleTerms`, `submit`, `result`) en `src/ui/features/register/registerReducer.ts` hasta que T017 pase
- [ ] T024 [US1] Implementar `useRegisterForm` en `src/ui/features/register/useRegisterForm.ts` (guarda contra envíos en vuelo y desmontaje, como `useLoginForm`)
- [ ] T025 [US1] Implementar `RegisterForm` en `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` según el frame `31:2` (título 30/700, subtítulo 16 a 6 px, campos con `autocomplete` del contrato, `gap` 16 px, botón "Crear cuenta", separador "o regístrate con", Google/Apple, pie) reutilizando `TextField`, `PasswordField`, `Checkbox`, `Button`, `SocialButton`, `Divider`, hasta que T018 pase
- [ ] T026 [US1] Agregar a `src/ui/features/login/LoginForm.tsx` la prop `successMessage?: string` mostrada con `Alert tone="info"` sobre el formulario
- [ ] T027 [US1] Integrar en `src/App.tsx` la ruta `register` con `AuthLayout` + `BrandPanel variant="register"` ("Comienza tu / camino financiero.", texto de apoyo) + `RegisterForm`, y el mensaje flash (research.md R2; data-model.md `AppState.flash`); en `src/main.tsx` crear una sola instancia de `InMemoryAuthGateway` para `createAuthenticate` y `createRegisterAccount`, hasta que T019 pase

**Checkpoint**: US1 funcional y probada de forma independiente (MVP).

---

## Phase 4: User Story 2 - Corregir datos inválidos antes de enviar (Priority: P1)

**Goal**: errores en línea por campo, foco en el primer error, errores de envío.

**Independent Test**: enviar vacío y con cada dato inválido; verificar mensajes, foco y que no se llama a `registerAccount`.

### Tests for User Story 2 ⚠️

- [ ] T028 [P] [US2] Pruebas de `registerReducer` en `src/ui/features/register/registerReducer.test.ts`: `blur` muestra solo errores de campos tocados (US2-7), corregir limpia el error (US2-6), cambiar la contraseña re-evalúa la confirmación tocada (US2-8), `submit` con errores toca todo y queda en `editing`, `result` `email-taken` → error en correo y contraseñas vacías y no tocadas (FR-012, FR-014), `result` `unavailable` → `submitError` (FR-013); editar el correo limpia `EMAIL_TAKEN` (data-model.md `RegisterFormState.touched`, `RegisterFormState.fieldErrors`, `RegisterFormState.emailTaken`, `RegisterFormState.submitError`)
- [ ] T029 [P] [US2] Pruebas de `Checkbox` en `src/ui/components/Checkbox/Checkbox.test.tsx`: acepta `label` como `ReactNode`, muestra `error` vinculado por `aria-describedby` con `aria-invalid`, reenvía `ref`
- [ ] T030 [P] [US2] Pruebas de `RegisterForm` en `src/ui/features/register/RegisterForm.test.tsx`: US2-1 vacío → 5 mensajes, foco en "Nombre completo", sin llamada; US2-2 a US2-5 mensajes exactos; FR-009 foco en el primer campo con error en orden visual incluida la casilla; FR-012 "Este correo ya está registrado" y foco en correo; FR-013 `alert` "No pudimos crear tu cuenta. Intenta más tarde."

### Implementation for User Story 2

- [ ] T031 [US2] Completar `registerReducer` (acciones `blur`, errores visibles, resultados de error) en `src/ui/features/register/registerReducer.ts` hasta que T028 pase
- [ ] T032 [US2] Extender `src/ui/components/Checkbox/Checkbox.tsx` y `.module.css` con `label: ReactNode`, `error?`, `ref?` (comportamiento por defecto intacto para "Recordarme") hasta que T029 pase
- [ ] T033 [US2] Completar `RegisterForm` en `src/ui/features/register/RegisterForm.tsx`: `onBlur` por campo, errores por campo y en la casilla, foco al primer error, `Alert tone="error"` para `unavailable`, hasta que T030 pase

**Checkpoint**: US1 y US2 funcionan juntas.

---

## Phase 5: User Story 3 - Navegar entre registro e inicio de sesión (Priority: P2)

**Goal**: enlaces cruzados y direcciones reales con atrás/adelante.

**Independent Test**: "Inicia sesión" → `/login`; "Regístrate" → `/registro`; atrás/adelante cambian de pantalla.

### Tests for User Story 3 ⚠️

- [ ] T034 [P] [US3] Prueba en `src/ui/features/login/LoginForm.test.tsx`: US3-2 "Regístrate" llama `onGoToRegister` (reemplaza la prueba del aviso de función no disponible para ese botón)
- [ ] T035 [P] [US3] Prueba en `src/ui/features/register/RegisterForm.test.tsx`: US3-1 "Inicia sesión" llama `onGoToLogin`
- [ ] T036 [P] [US3] Pruebas en `src/App.test.tsx`: US3-1/US3-2 navegación por enlaces cambia URL y pantalla; US3-3 `history.back()` / `forward()`; US3-4 carga directa de `/registro` y `/login`; `/otra` → `/login`

### Implementation for User Story 3

- [ ] T037 [US3] Agregar la prop `onGoToRegister` a `src/ui/features/login/LoginForm.tsx` para "Regístrate" hasta que T034 pase
- [ ] T038 [US3] Conectar "Inicia sesión" a `onGoToLogin` en `src/ui/features/register/RegisterForm.tsx` hasta que T035 pase
- [ ] T039 [US3] Conectar `navigate` y `useRoute` en `src/App.tsx` (limpiando el flash en cualquier navegación) hasta que T036 pase

**Checkpoint**: navegación completa.

---

## Phase 6: User Story 5 - Registro en cualquier dispositivo (Priority: P2)

**Goal**: dos paneles ≥ 960 px; barra de logo + formulario en móvil.

**Independent Test**: DevTools a 375 px y 1440 px (jsdom no calcula layout; verificación manual, quickstart.md #13).

- [ ] T040 [US5] Verificar y ajustar en `src/ui/layout/BrandPanel/BrandPanel.module.css` y `src/ui/features/register/RegisterForm.module.css` que < 960 px se muestra solo la barra de logo (variante `register` incluida) y que no hay scroll horizontal desde 320 px (nombres y botones sociales se ajustan) (FR-019)

**Checkpoint**: responsive validado.

---

## Phase 7: User Story 4 - Opciones aún no disponibles (Priority: P3)

**Goal**: aviso "Próximamente" en Google, Apple y términos, con los iconos del frame.

**Independent Test**: presionar cada control y verificar el `status` "Próximamente" y la casilla sin cambio.

### Tests for User Story 4 ⚠️

- [ ] T041 [P] [US4] Pruebas en `src/ui/components/PasswordField/PasswordField.test.tsx` (`toggleIcon` opcional, por defecto `eye.svg`) y `src/ui/components/SocialButton/SocialButton.test.tsx` (`icon` opcional, por defecto `social-placeholder.svg`)
- [ ] T042 [P] [US4] Pruebas en `src/ui/features/register/RegisterForm.test.tsx`: US4-1 Google y Apple muestran `status` "Próximamente" sin llamar a `registerAccount` y conservando los datos; US4-2 "términos y condiciones" muestra el aviso y la casilla no cambia (research.md R7)

### Implementation for User Story 4

- [ ] T043 [US4] Agregar `toggleIcon` a `src/ui/components/PasswordField/PasswordField.tsx` e `icon` a `src/ui/components/SocialButton/SocialButton.tsx` hasta que T041 pase
- [ ] T044 [US4] Agregar la acción `showNotice` al reductor y el aviso, `eye-filled.svg` y `social-dot.svg` en `src/ui/features/register/RegisterForm.tsx` hasta que T042 pase (data-model.md `RegisterFormState.notice`)

**Checkpoint**: todas las historias completas.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T045 [P] Pruebas axe en `src/App.test.tsx` para el registro: estado inicial, con errores visibles, tras error de envío y login con mensaje de éxito (SC-005, FR-021)
- [ ] T046 [P] Actualizar `README.md`: rutas `/login` y `/registro`, registro en memoria hasta recargar, nuevas notas de diseño (research.md R5, R6) y alcance
- [ ] T047 Ejecutar `npm run verify` y corregir hasta que pasen lint, formato, tipos, pruebas con cobertura ≥ 80 %, build, auditorías y escaneo de secretos (Constitución 9.4)
- [ ] T048 Validación visual: levantar `npm run dev`, comparar `/registro` a 1440 px con la captura de `get_design_context` del nodo `31:2` y recorrer quickstart.md; registrar diferencias residuales en research.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)**: sin dependencias.
- **Foundational (2)**: depende de Setup (T014 usa T001/T002); bloquea todas las historias.
- **US1 (3)**: depende de Foundational.
- **US2 (4)**: depende de US1 (amplía `registerReducer` y `RegisterForm`).
- **US3 (5)**: depende de US1 (rutas ya integradas en `App`).
- **US5 (6)**: depende de US1 (pantalla existente).
- **US4 (7)**: depende de US1; independiente de US2, US3 y US5.
- **Polish (8)**: depende de todas las historias.

### Within Each User Story

- Pruebas primero y en rojo → implementación → refactor.
- Dominio → aplicación → infraestructura → UI → integración en `App`.

### Parallel Opportunities

- T001 ∥ T002; T007 ∥ T008 (tras T006).
- US1: T015, T016, T017, T018, T019 en paralelo; T020 en paralelo con las pruebas.
- US2: T028, T029, T030 en paralelo.
- US3: T034, T035, T036 en paralelo.
- Tras US1, las fases US3, US5 y US4 pueden avanzar en paralelo con US2 si hay más de una persona (tocan `RegisterForm.tsx`, coordinar).
- Polish: T045 ∥ T046.

## Parallel Example: User Story 1

```bash
# Pruebas en rojo en paralelo:
Task: "T015 contrato register en src/infrastructure/InMemoryAuthGateway.test.ts"
Task: "T016 createRegisterAccount en src/application/registerAccount.test.ts"
Task: "T017 registerReducer en src/ui/features/register/registerReducer.test.ts"
Task: "T018 RegisterForm en src/ui/features/register/RegisterForm.test.tsx"
Task: "T019 integración en src/App.test.tsx"
```

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 + Phase 2.
2. Phase 3 (US1) → validar de forma independiente → PR en borrador.

### Incremental Delivery

1. US1 (MVP) → US2 (validaciones, también P1, necesarias antes de entregar) → US3 → US5 → US4 → Polish.
2. Cada fase termina con `npm test` en verde.
