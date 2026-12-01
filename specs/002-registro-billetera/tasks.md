---

description: "Task list for 002-registro-billetera"
---

# Tasks: Pantalla de Registro de KynWallet

**Input**: Design documents from `/specs/002-registro-billetera/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/register-gateway.md,
contracts/ui-register.md, quickstart.md. Diseño de referencia: `figma-registro.md` (raíz).

**Tests**: OBLIGATORIAS. La Constitución (Principio I, TDD) exige escribir las pruebas antes del
código y verlas fallar. Cada historia empieza por sus pruebas.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Rutas relativas a la raíz del repositorio. Las pruebas viven junto al código (`*.test.ts(x)`).
- Trazabilidad (Constitución 9.2): cada `it(...)` DEBE empezar con el ID del escenario o requisito
  que verifica, p. ej. `it('US2-5: confirmación distinta → "Las contraseñas no coinciden"')`.
- Las restricciones de campos se citan por su definición canónica en
  [data-model.md](./data-model.md) (`Entidad.campo`); no se repiten aquí.
- Los textos exactos están en [contracts/ui-register.md](./contracts/ui-register.md) y los
  espaciados, colores y tipografías en `figma-registro.md`. Se usan los tokens de
  `src/ui/styles/tokens.css`; no se añaden colores nuevos.
- Los archivos `RegisterForm.*` y `registerReducer.*` se amplían historia a historia, así que las
  historias se implementan en orden de prioridad; el paralelismo [P] aplica entre archivos distintos.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: confirmar la línea base. No hay dependencias nuevas (plan.md, Technical Context)

- [X] T001 Confirmar la línea base de la feature 001: ejecutar `npm run verify` en la rama actual sin cambios (debe terminar en verde) y comprobar que existe `.env.local` con una cuenta **ficticia** en `VITE_DEMO_USERS` (formato en `.env.example`; no se versiona, regla 5.3)

**Checkpoint**: `npm run verify` termina con código 0 antes de tocar código

> **Nota de ejecución (2026-12-01)**: línea base verificada: lint, formato, tipos, 111 pruebas
> (cobertura 98,9 %), build, licencias y secretos pasan. `audit:deps` falla por avisos nuevos en
> dependencias **transitivas de desarrollo** que no pertenecen a esta feature: `cross-spawn` (crítico,
> vía `eslint`) y `undici` (alto, vía `jsdom`). Resolverlos exige actualizar dependencias
> (`npm audit fix`), lo que queda fuera del alcance de esta feature y requiere decisión del equipo
> (Constitución 7.3). Además, `figma-registro.md` se formateó con Prettier para que `format` pase.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: reglas de dominio, textos y componentes compartidos que todas las historias usan

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests ⚠️

> Escribir primero; confirmar que FALLAN antes de implementar

- [X] T002 [P] Pruebas del dominio en `src/domain/registration.test.ts`: `normalizeName` recorta y colapsa espacios internos; `validateRegistration` devuelve `{}` con datos válidos y los errores de [data-model.md](./data-model.md) `RegistrationInput.fullName` (vacío, < 2, > 80, caracteres no permitidos como `Ana1` y `<b>x</b>`; acepta `María-José O'Brien`, `Ñandú` y alfabetos no latinos), `RegistrationInput.email` y `RegistrationInput.password` (mismas reglas que el login), `RegistrationInput.confirmPassword` (vacía, distinta, comparación exacta con espacios y mayúsculas) y `RegistrationInput.acceptedTerms` (sin marcar); el nombre se valida normalizado; el orden de las claves del resultado es `fullName`, `email`, `password`, `confirmPassword`, `acceptedTerms`
- [X] T003 [P] Ampliar `src/ui/components/Checkbox/Checkbox.test.tsx`: `label` acepta contenido enriquecido con un `Button` de variante `link` y el nombre accesible de la casilla es el texto completo; activar el enlace no cambia el estado de la casilla; con `error` la casilla lleva `aria-invalid="true"` y `aria-describedby` apuntando al mensaje visible; sin `error` no hay `aria-invalid`; sin violaciones de `axe` con y sin error
- [X] T004 [P] Pruebas de `ResultView` en `src/ui/components/ResultView/ResultView.test.tsx`: `heading` nivel 1 con el título, recibe el foco al montar (`tabIndex={-1}`), muestra el texto de apoyo, el `button` con la etiqueta dada llama a `onAction`; sin violaciones de `axe`. Verificar que `src/ui/features/login/WelcomeView.test.tsx` sigue pasando sin cambios

### Implementation

- [X] T005 Añadir a `src/domain/messages.ts` los textos de [contracts/ui-register.md](./contracts/ui-register.md) con las claves `NAME_REQUIRED`, `NAME_TOO_SHORT`, `NAME_TOO_LONG`, `NAME_INVALID`, `CONFIRM_REQUIRED`, `CONFIRM_MISMATCH`, `TERMS_REQUIRED`, `EMAIL_TAKEN` (mensaje neutro de correo duplicado) y `REGISTER_UNAVAILABLE`; los textos existentes no cambian (fuente única, Principio IV)
- [X] T006 Exportar `validateEmail` y `validatePassword` en `src/domain/validation.ts` (hoy privadas) sin cambiar su comportamiento; `src/domain/validation.test.ts` sigue en verde
- [X] T007 Implementar `src/domain/registration.ts` hasta pasar T002: tipos `RegistrationInput`, `RegistrationErrors` y `RegistrationResult` (unión `success` con `displayName`, `email-taken`, `unavailable`) según [data-model.md](./data-model.md) `RegistrationInput` y `RegistrationResult`; `normalizeName`; y `validateRegistration` reutilizando `validateEmail` y `validatePassword`. Cumple las reglas de `RegistrationInput.fullName`, `RegistrationInput.email`, `RegistrationInput.password`, `RegistrationInput.confirmPassword` y `RegistrationInput.acceptedTerms` con una lista de permitidos (regla 5.1); sin importar React ni otras capas
- [X] T008 [P] Ampliar `src/ui/components/Checkbox/Checkbox.tsx` y `Checkbox.module.css` hasta pasar T003: `label` pasa de `string` a `ReactNode`; nueva prop opcional `error?: string` con `aria-invalid`, `aria-describedby` (id generado con `useId`) y un `<p>` de error con el mismo estilo que el de `TextField` (13px Medium `var(--danger-600)`); el uso existente en `LoginForm` no cambia
- [X] T009 [P] Crear `src/ui/components/ResultView/ResultView.tsx` y `ResultView.module.css` hasta pasar T004 moviendo la estructura y los estilos de `src/ui/features/login/WelcomeView.tsx` y `WelcomeView.module.css` (título 30px Bold con `tabIndex={-1}` y foco al montar, texto de apoyo 16px `var(--neutral-600)`, `Button` primary); refactorizar `WelcomeView` para que use `ResultView` y eliminar `WelcomeView.module.css`. Todas las pruebas de 001 siguen en verde
- [X] T010 [P] Crear los auxiliares de prueba: ampliar `src/test/fixtures.ts` con `TEST_REGISTRATION` (nombre `Ana Ruiz`, correo `ana.ruiz@example.test`, contraseña ficticia de 8+ caracteres) y crear `src/test/registerStub.ts`, un caso de uso `register` falso controlable (`vi.fn`, `defer()` y `release()`) con la misma forma que `src/test/authStub.ts` y resultado configurable (`success`, `email-taken` o `unavailable`)

**Checkpoint**: las pruebas del dominio, `Checkbox` y `ResultView` pasan y `npm run verify` sigue en verde

---

## Phase 3: User Story 1 - Crear una cuenta con datos válidos (Priority: P1) 🎯 MVP

**Goal**: con datos válidos y un correo nuevo, el usuario ve la confirmación "¡Cuenta creada, {nombre}!" y el login reconoce la cuenta mientras no se recargue la página

**Independent Test**: renderizar `RegisterForm` con un caso de uso falso, completar los campos, marcar los términos y enviar (quickstart 2 a 5); y, con los gateways reales compartiendo la colección, registrar y luego autenticar (quickstart 6 a 8, a nivel de infraestructura)

### Tests for User Story 1 ⚠️

> Escribir primero; confirmar que FALLAN antes de implementar

- [X] T011 [P] [US1] Pruebas del caso de uso en `src/application/register.test.ts` ([contracts/register-gateway.md](./contracts/register-gateway.md) U1 a U4; U3: si el gateway rechaza o lanza → `unavailable`): delega en un `RegistrationGateway` falso con el correo normalizado, el nombre normalizado como `displayName` y la contraseña sin modificar, y devuelve su resultado sin alterarlo; el resultado nunca contiene la contraseña
- [X] T012 [P] [US1] Pruebas del gateway en `src/infrastructure/InMemoryRegistrationGateway.test.ts` (contrato R1 y R6): un correo nuevo añade la cuenta y devuelve `success` con el `displayName`; con `delayMs: 1000` y `vi.useFakeTimers()` no resuelve antes de 1000 ms (FR-010); **integración con `InMemoryAuthGateway` sobre el mismo arreglo**: tras registrar, `authenticate` con esa cuenta devuelve `success` con el nombre registrado (US1-7), con otra contraseña devuelve `invalid-credentials` (US1-8), y con un arreglo nuevo (recarga) devuelve `invalid-credentials` (US1-9, FR-015); el resultado y el almacenamiento no exponen la contraseña fuera de la colección
- [X] T013 [P] [US1] Pruebas del reductor en `src/ui/features/register/registerReducer.test.ts` ([data-model.md](./data-model.md) `RegisterFormState.status`, `RegisterFormState.values`, `RegisterFormState.acceptedTerms`, `RegisterFormState.registeredName`): estado inicial `editing` con todo vacío y casilla sin marcar; `change` actualiza el valor y `toggleTerms` la casilla; `submit` válido → `submitting`; un segundo `submit` en `submitting` se ignora (FR-010); `success` → `registered` con el nombre normalizado
- [X] T014 [US1] Pruebas de `RegisterForm` en `src/ui/features/register/RegisterForm.test.tsx` con `registerStub` y `user-event`: US1-1 datos válidos y términos marcados → `heading` "¡Cuenta creada, Ana Ruiz!" con el botón "Ir a iniciar sesión"; US1-2 durante la espera el botón tiene `aria-busy`, está deshabilitado y un segundo clic no invoca de nuevo el caso de uso; US1-3 correo con mayúsculas y espacios se envía y registra; US1-4 Enter en un campo de texto envía el formulario; US1-5 "Ir a iniciar sesión" llama a `onGoToLogin`; US1-6 el foco va al mensaje de confirmación

### Implementation for User Story 1

- [X] T015 [P] [US1] Crear el puerto `src/application/ports/RegistrationGateway.ts` con `register(account: DemoAccount): Promise<RegistrationResult>` ([contracts/register-gateway.md](./contracts/register-gateway.md))
- [X] T016 [US1] Implementar `src/application/register.ts` hasta pasar T011: `RegistrationRequest`, `Register` y `createRegister(gateway)`, que normaliza con `normalizeEmail` y `normalizeName` y delega en el gateway; sin registrar la contraseña
- [X] T017 [P] [US1] Implementar `src/infrastructure/InMemoryRegistrationGateway.ts` hasta pasar T012: constructor `(accounts: DemoAccount[] | null, options?: { delayMs?: number })` con `delayMs` por defecto 1000; tras la espera añade la cuenta con `push` al **mismo arreglo** que lee `InMemoryAuthGateway` (colección compartida, research R2) y devuelve `success`. La cuenta cumple [data-model.md](./data-model.md) `Cuenta registrada.email`, `Cuenta registrada.password` y `Cuenta registrada.displayName`; sin `console` ni registro de la contraseña
- [X] T018 [US1] Implementar `src/ui/features/register/registerReducer.ts` hasta pasar T013 con el estado de [data-model.md](./data-model.md) `RegisterFormState.status`, `RegisterFormState.values`, `RegisterFormState.acceptedTerms` y `RegisterFormState.registeredName`; `submit` solo pasa a `submitting` si `validateRegistration` no devuelve errores
- [X] T019 [US1] Implementar el hook `src/ui/features/register/useRegisterForm.ts`: envuelve `useReducer`; `submit` despacha `submit`, llama al caso de uso `register` inyectado con `{ fullName, email, password }` y despacha el resultado; guarda contra doble envío con un `ref` y ignora resultados si el componente se desmonta (mismo patrón que `useLoginForm`)
- [X] T020 [US1] Implementar `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` hasta pasar T014: `<form noValidate>` con encabezado `h1` "Crea tu cuenta" (30px Bold `var(--neutral-900)`) y subtítulo "Completa tus datos para comenzar"; `TextField` "Nombre completo" (`autoComplete="name"`, placeholder "Ej: Diego Martínez"), `TextField` "Correo electrónico" (`type="email"`, `autoComplete="email"`), `PasswordField` "Contraseña" y `PasswordField` "Confirmar contraseña" (`autoComplete="new-password"`, placeholder "••••••••"), `Checkbox` con la etiqueta "Acepto los términos y condiciones" (el enlace se conecta en US6) y `Button` primary `type="submit"` "Crear cuenta" con `loadingLabel` "Creando cuenta…". Espaciados según `figma-registro.md` §4 (hueco entre campos 15px). Si `status === 'registered'`, renderiza `ResultView` con título "¡Cuenta creada, {nombre}!", texto "Ya puedes iniciar sesión con tu correo y tu contraseña." y botón "Ir a iniciar sesión" que llama a la prop `onGoToLogin`. Recibe `register` y `onGoToLogin` por props

**Checkpoint**: US1 funciona a nivel de componente y de gateways; sus pruebas pasan (el acceso desde la app llega en US4)

---

## Phase 4: User Story 2 - Validar los campos antes de enviar (Priority: P1)

**Goal**: cada campo muestra su error al salir de él o al enviar, y no se crea la cuenta mientras haya errores

**Independent Test**: enviar el formulario vacío y luego con nombre corto, correo mal formado, contraseñas distintas y sin términos; verificar mensajes, foco y que el caso de uso no se invoca (quickstart 9 a 14)

### Tests for User Story 2 ⚠️

- [X] T021 [P] [US2] Ampliar `src/ui/features/register/registerReducer.test.ts` ([data-model.md](./data-model.md) `RegisterFormState.touched` y `RegisterFormState.fieldErrors`): `blur` marca el campo como tocado y solo los campos tocados muestran error; `submit` con errores se queda en `editing`, marca todo como tocado y no pasa a `submitting` (FR-009); cambiar `password` reevalúa `confirmPassword` si ya fue tocada, y el error aparece y desaparece al igualarlas (US2-6); marcar la casilla marca `acceptedTerms` como tocada y quita su error; corregir un valor oculta su mensaje (US2-8)
- [X] T022 [US2] Ampliar `src/ui/features/register/RegisterForm.test.tsx`: US2-1 envío vacío → mensajes junto a cada campo y a la casilla, el caso de uso no se invoca y el foco va al nombre; el foco va al primer campo con error en el orden nombre, correo, contraseña, confirmación, términos (probar con distintos campos válidos); US2-2 nombre corto, largo y con caracteres no permitidos → el mensaje correspondiente al salir del campo; US2-3 `usuario@` → "Ingresa un correo electrónico válido"; US2-4 contraseña de 7 y de 129 caracteres → su mensaje; US2-5 confirmación distinta → "Las contraseñas no coinciden"; US2-6 editar la contraseña reevalúa la confirmación; US2-7 sin términos → "Debes aceptar los términos y condiciones" y desaparece al marcarla; US2-8 corregir oculta el mensaje; US2-9 cada error está vinculado con `aria-describedby` y el control con `aria-invalid` (incluida la casilla); caso límite: el texto pegado se valida igual que el escrito

### Implementation for User Story 2

- [X] T023 [US2] Ampliar `src/ui/features/register/registerReducer.ts` hasta pasar T021: `touched` por campo, `fieldErrors` calculados con `validateRegistration` solo para campos tocados ([data-model.md](./data-model.md) `RegisterFormState.touched` y `RegisterFormState.fieldErrors`), acciones `blur` y `toggleTerms` que marcan la casilla como tocada, y reevaluación de `confirmPassword` al cambiar `password`
- [X] T024 [US2] Ampliar `src/ui/features/register/useRegisterForm.ts` y `RegisterForm.tsx` hasta pasar T022: `blur` y `submit` (que devuelve los errores para gestionar el foco); pasar `error` a `TextField`, `PasswordField` y `Checkbox`; `onBlur` en cada control; un `ref` por control y, al enviar con errores, foco al primer campo con error en el orden del contrato ([contracts/ui-register.md](./contracts/ui-register.md#foco-tras-un-resultado))

**Checkpoint**: US1 y US2 funcionan juntas; sus pruebas pasan

---

## Phase 5: User Story 3 - Correo ya registrado (Priority: P2)

**Goal**: un correo ya existente (demostración o sesión) no crea la cuenta y muestra un mensaje neutro; el servicio no disponible se informa sin detalles internos

**Independent Test**: registrar el correo de una cuenta existente y verificar mensaje, datos conservados, contraseñas vacías y foco en el correo (quickstart 15 y 20)

### Tests for User Story 3 ⚠️

- [X] T025 [P] [US3] Ampliar `src/infrastructure/InMemoryRegistrationGateway.test.ts` ([contracts/register-gateway.md](./contracts/register-gateway.md) R2 a R5): R2 correo de una cuenta de demostración → `email-taken` sin añadir nada; R2 correo registrado antes en la sesión → `email-taken`; R3 el mismo correo con otra capitalización o espacios periféricos → `email-taken`; R4 `accounts === null` → `unavailable` sin crear la cuenta; R5 si la colección lanza al escribir (arreglo congelado) → `unavailable` sin rechazar la promesa
- [X] T026 [P] [US3] Ampliar `src/ui/features/register/registerReducer.test.ts` ([data-model.md](./data-model.md) `RegisterFormState.submitError`): `email-taken` → `submitError` conservando `fullName`, `email` y `acceptedTerms` y con ambas contraseñas vacías; `unavailable` → mismo tratamiento con `submitError: 'unavailable'`; editar cualquier campo o la casilla limpia `submitError` y vuelve a `editing` (US3-4)
- [X] T027 [US3] Ampliar `src/ui/features/register/RegisterForm.test.tsx`: US3-1 un resultado `email-taken` muestra un `alert` con "No fue posible crear la cuenta con ese correo. Intenta con otro o inicia sesión.", sin confirmación y sin confirmar que el correo exista; US3-2 un correo con mayúsculas y espacios también llega al caso de uso y recibe el mismo tratamiento; US3-3 se conservan nombre y correo, las contraseñas quedan vacías y el foco va al correo; US3-4 editar un campo oculta el mensaje; FR-023 un resultado `unavailable` muestra el `alert` "Servicio de registro no disponible. Intenta más tarde." y conserva nombre y correo

### Implementation for User Story 3

- [X] T028 [US3] Completar `src/infrastructure/InMemoryRegistrationGateway.ts` hasta pasar T025: comprobar duplicados con `normalizeEmail` sobre la colección completa (demostración y sesión) antes de insertar, de forma síncrona tras la espera (sin carrera entre envíos); `accounts === null` → `unavailable`; capturar cualquier excepción y devolver `unavailable`; cumplir [data-model.md](./data-model.md) `Cuenta registrada.email` (único)
- [X] T029 [US3] Ampliar `src/ui/features/register/registerReducer.ts` y `useRegisterForm.ts` hasta pasar T026: manejar los resultados `email-taken` y `unavailable` ([data-model.md](./data-model.md) `RegisterFormState.submitError`) con las transiciones de la sección "Transiciones clave"
- [X] T030 [US3] Ampliar `src/ui/features/register/RegisterForm.tsx` hasta pasar T027: `Alert` de tono `error` con `MESSAGES.EMAIL_TAKEN` o `MESSAGES.REGISTER_UNAVAILABLE` según `submitError`, colocado sobre el botón "Crear cuenta"; efecto que enfoca el campo de correo cuando `submitError === 'email-taken'`

**Checkpoint**: US1, US2 y US3 funcionan; sus pruebas pasan

---

## Phase 6: User Story 4 - Moverse entre Inicio de sesión y Registro (Priority: P2)

**Goal**: desde el login se llega a Registro con "Regístrate" y se vuelve con "Inicia sesión"; el login reconoce las cuentas nuevas en la app completa

**Independent Test**: en `App`, activar "Regístrate", completar el registro, ir a iniciar sesión y entrar con la cuenta nueva; recargar y comprobar que se vuelve al login (quickstart 1, 6, 8, 16 y 17)

### Tests for User Story 4 ⚠️

- [X] T031 [P] [US4] Crear `src/ui/layout/BrandPanel/BrandPanel.test.tsx`: muestra el `title` y el `subtitle` recibidos por props, el logo "KynWallet" y la tarjeta decorativa con `aria-hidden="true"`; sin violaciones de `axe`
- [X] T032 [P] [US4] Ampliar `src/ui/features/login/LoginForm.test.tsx`: el `setup` pasa `onGoToRegister`; US4-1 "Regístrate" llama a `onGoToRegister` y no muestra el aviso de función no disponible; actualizar `US5-1` (feature 001) para que la lista de elementos con aviso sea "¿Olvidaste tu contraseña?", "Google" y "Apple"; el orden de tabulación de `FR-014` sigue terminando en "Regístrate"; con `focusHeadingOnMount` el `h1` "Bienvenido de nuevo" recibe el foco al montar y sin la prop no
- [X] T033 [US4] Ampliar `src/ui/features/register/RegisterForm.test.tsx`: US4-2 "Inicia sesión" llama a `onGoToLogin`; el `h1` "Crea tu cuenta" recibe el foco al montar; US4-4 "Inicia sesión" se alcanza y se activa solo con teclado
- [X] T034 [US4] Ampliar `src/App.test.tsx` (los casos existentes pasan ahora `register` además de `authenticate`): US4-1 "Regístrate" muestra Registro con el titular "Comienza tu camino financiero." del panel de marca; US4-2 "Inicia sesión" vuelve al login vacío y el foco va a su título; US4-3 los datos escritos en Registro no reaparecen al volver; US4-5 un `App` nuevo arranca siempre en el login; **integración con los gateways reales** (`InMemoryAuthGateway` e `InMemoryRegistrationGateway` con `delayMs: 0` sobre la misma colección): registrar `TEST_REGISTRATION`, "Ir a iniciar sesión" y entrar con esa cuenta muestra "¡Bienvenido, Ana Ruiz!" (US1-7, FR-014, SC-002a); contraseña distinta → "Correo o contraseña incorrectos" (US1-8); registrar el correo de una cuenta de demostración → mensaje neutro (US3-1); una colección nueva (recarga) no reconoce la cuenta (US1-9, FR-015)

### Implementation for User Story 4

- [X] T035 [P] [US4] Modificar `src/ui/layout/BrandPanel/BrandPanel.tsx` hasta pasar T031: recibe `title` (`ReactNode`, admite salto de línea) y `subtitle` (`string`) por props; el logo y la tarjeta no cambian y los estilos de `BrandPanel.module.css` se conservan
- [X] T036 [US4] Renombrar con `git mv` `src/ui/features/login/LoginScreen.tsx` y `LoginScreen.module.css` a `src/ui/layout/AuthScreen/AuthScreen.tsx` y `AuthScreen.module.css`; el componente recibe `brand: { title; subtitle }` y `children`, y pasa el panel de marca a `BrandPanel`; actualizar las importaciones (los estilos y el comportamiento responsivo no cambian, FR-022)
- [X] T037 [US4] Modificar `src/ui/features/login/LoginForm.tsx` hasta pasar T032: nueva prop `onGoToRegister` conectada a "Regístrate" (se elimina su aviso); prop opcional `focusHeadingOnMount` que enfoca el `h1` (`tabIndex={-1}`) al montar
- [X] T038 [US4] Ampliar `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` hasta pasar T033: pie "¿Ya tienes cuenta?" + `Button` variante `link` "Inicia sesión" que llama a `onGoToLogin` (centrado, `gap: 8px`, según `figma-registro.md` §4); enfocar el `h1` al montar
- [X] T039 [US4] Modificar `src/App.tsx` hasta pasar T034: estado `AppView` (`'login' | 'register'`, inicial `'login'`, [data-model.md](./data-model.md) `AppView`), props `authenticate` y `register`, `AuthScreen` con el titular de cada vista ("Tu dinero, sin fronteras." y "Comienza tu camino financiero." con sus textos de apoyo según [contracts/ui-register.md](./contracts/ui-register.md#panel-de-marca)), y `focusHeadingOnMount` en `LoginForm` solo cuando se llega por navegación
- [X] T040 [US4] Modificar `src/main.tsx`: crear `register = createRegister(new InMemoryRegistrationGateway(accounts))` con la **misma** colección `accounts` que usa `InMemoryAuthGateway` y pasar `authenticate` y `register` a `App` (raíz de composición, Constitución 2.5; [contracts/register-gateway.md](./contracts/register-gateway.md#colección-compartida-acoplamiento-intencional))
- [X] T041 [P] [US4] Actualizar la documentación de 001 en `specs/001-login-billetera/contracts/ui-login.md`: la fila "Registro" (`Regístrate`) pasa de mostrar el aviso a navegar a Registro, con referencia a [contracts/ui-register.md](./contracts/ui-register.md#navegación) (regla 8.3: la documentación cambia en el mismo cambio)

**Checkpoint**: la demo completa funciona con `npm run dev`: login → Registro → cuenta nueva → login → bienvenida

---

## Phase 7: User Story 5 - Mostrar u ocultar las contraseñas (Priority: P3)

**Goal**: cada campo de contraseña se muestra u oculta de forma independiente y accesible

**Independent Test**: activar el control de uno de los campos y comprobar que el otro no cambia (quickstart 18)

> La funcionalidad ya existe porque `RegisterForm` reutiliza `PasswordField` (US1). Esta fase solo fija los escenarios con pruebas; si alguno falla, se corrige en `RegisterForm.tsx`.

- [X] T042 [US5] Ampliar `src/ui/features/register/RegisterForm.test.tsx`: US5-1 activar el control de "Contraseña" muestra el texto y el control indica "Ocultar contraseña"; US5-2 volver a activarlo oculta el texto y vuelve "Mostrar contraseña"; US5-3 cambiar la visibilidad de un campo no altera el otro (hay dos controles `button` con nombre "Mostrar contraseña"); US5-4 los controles se alcanzan y activan con teclado y `aria-pressed` refleja su estado

**Checkpoint**: US5 verificada

---

## Phase 8: User Story 6 - Elementos del diseño fuera del alcance (Priority: P3)

**Goal**: Google, Apple y el enlace "términos y condiciones" informan que no están disponibles sin perder datos

**Independent Test**: activar cada elemento y verificar el aviso, los datos y la casilla (quickstart 19)

### Tests for User Story 6 ⚠️

- [X] T043 [P] [US6] Ampliar `src/ui/features/register/registerReducer.test.ts` ([data-model.md](./data-model.md) `RegisterFormState.notice`): `showNotice` guarda el mensaje sin alterar valores ni casilla; `submit` limpia el aviso
- [X] T044 [US6] Ampliar `src/ui/features/register/RegisterForm.test.tsx`: US6-1 "Google", "Apple" y "términos y condiciones" muestran un `status` "Función no disponible en esta demostración" y conservan los datos escritos y el estado de la casilla, y no invocan el caso de uso; US6-2 activar el enlace no cambia la casilla; el aviso desaparece al enviar el formulario

### Implementation for User Story 6

- [X] T045 [US6] Ampliar `src/ui/features/register/registerReducer.ts` y `useRegisterForm.ts` hasta pasar T043: acción `showNotice` y limpieza de `notice` en `submit` ([data-model.md](./data-model.md) `RegisterFormState.notice`)
- [X] T046 [US6] Ampliar `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` hasta pasar T044: el enlace "términos y condiciones" dentro de la etiqueta del `Checkbox` es un `Button` variante `link` cuyo `onClick` hace `preventDefault()` y muestra el aviso (research R8); `Divider` "o regístrate con" (simétrico); dos `SocialButton` "Google" y "Apple" en rejilla de 2 columnas con `gap: 16px` que muestran el aviso; `Alert` de tono `info` con `MESSAGES.FEATURE_UNAVAILABLE`. Orden en el formulario: casilla, botón "Crear cuenta", divisor, botones sociales y pie (`figma-registro.md` §4)

**Checkpoint**: las seis historias funcionan; sus pruebas pasan

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: accesibilidad, seguridad, documentación, fidelidad visual y controles de cumplimiento

- [X] T047 [P] Ampliar `src/App.test.tsx` con `expectNoA11yViolations` para la vista de Registro, la vista de Registro con errores visibles (envío vacío y un aviso de función no disponible) y la vista de confirmación (FR-021, SC-005)
- [X] T048 [P] Ampliar `src/ui/features/register/RegisterForm.test.tsx` con la prueba de seguridad de FR-019: la contraseña y su confirmación no aparecen en el DOM (salvo el valor del campo), la URL, la consola ni `localStorage`/`sessionStorage` en un registro correcto, con correo duplicado y con servicio no disponible; ningún `setItem` de `Storage` (FR-015)
- [X] T049 Ampliar `src/ui/features/register/RegisterForm.test.tsx` con el orden de tabulación de FR-020 según [contracts/ui-register.md](./contracts/ui-register.md#teclado): nombre → correo → contraseña → visibilidad → confirmación → visibilidad → casilla → enlace "términos y condiciones" → "Crear cuenta" → Google → Apple → "Inicia sesión"
- [X] T050 [P] Actualizar `README.md` (regla 8.3): arquitectura con `registration`, `register`, `InMemoryRegistrationGateway`, `AuthScreen`, `ResultView` y `features/register`; el flujo login ↔ registro; que las cuentas registradas viven solo en memoria y el login las reconoce hasta recargar; y quitar "registro" de la lista de elementos fuera de alcance, dejando Google, Apple, "términos y condiciones" y la recuperación de contraseña
- [X] T051 Revisión visual de `RegisterForm`, `AuthScreen` y `BrandPanel` contra `figma-registro.md` a 1440, 960 y 320 px: espaciados, tipografías, radios, textos exactos y orden; sin desplazamiento horizontal (FR-022); solo tokens existentes y las desviaciones registradas en plan.md (Complexity Tracking). Corregir en `RegisterForm.module.css`
- [X] T052 Ejecutar los escenarios 1 a 22 de [quickstart.md](./quickstart.md) con `npm run dev` y anotar cualquier desviación
- [ ] T053 Ejecutar `npm run verify` (lint, formato, tipos, pruebas con cobertura ≥ 80 %, build, `audit:deps`, `audit:licenses` y `scan:secrets`) y confirmar que termina con código 0 sin dependencias nuevas (SC-007, SC-008, Constitución 9.4)

> **Nota de ejecución (2026-12-01)**
>
> - **T051/T052**: revisados en el navegador con `npm run dev` (1440 px, 570 px —mínimo de la
>   ventana— y 320 px con un iframe): formulario, confirmación, correo duplicado (mensaje neutro, datos
>   conservados, foco en el correo), registro → login → bienvenida, recarga → login y sin
>   desplazamiento horizontal a 320 px. El resto de los escenarios del quickstart (validaciones, teclado,
>   avisos, servicio no disponible) están cubiertos por pruebas automáticas.
> - **Diferencias menores con Figma, sin corregir**: la casilla de términos tiene 8 px entre el cuadro y
>   el texto (Figma 04: 12 px; el `Checkbox` es compartido con el login); el titular queda ≈ 4 px más
>   junto (research R9); el título de la pestaña del navegador es "KynWallet · Iniciar sesión" en ambas
>   pantallas (`index.html`).
> - **T053 queda abierta**: lint, formato, tipos, 267 pruebas (cobertura 99,1 %), build, licencias y
>   secretos pasan y `package.json`/`package-lock.json` no cambiaron, pero `audit:deps` sigue
>   fallando por los avisos transitivos previos a esta feature (`cross-spawn` crítico vía `eslint`;
>   `undici` alto vía `jsdom`; ver nota de la Fase 1). Requiere decisión sobre actualizar
>   dependencias (Constitución 7.3).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup y BLOQUEA todas las historias.
- **User Stories (Phase 3+)**: todas dependen de Foundational. Comparten `RegisterForm.*` y `registerReducer.*`, así que se implementan en este orden: US1 → US2 → US3 → US4 → US5 → US6.
- **Polish (Phase 9)**: depende de las seis historias.

### User Story Dependencies

- **US1 (P1)**: tras Foundational. Se prueba a nivel de componente y de gateways.
- **US2 (P1)**: extiende el reductor y el formulario de US1.
- **US3 (P2)**: extiende el gateway, el reductor y el formulario; necesita US1.
- **US4 (P2)**: necesita `RegisterForm` (US1) y el gateway (US1 y US3) para la integración completa. Sin US4 el Registro no es alcanzable desde la app, así que el MVP demostrable es **US1 + US2 + US4**.
- **US5 (P3)**: solo pruebas sobre `PasswordField` reutilizado en US1.
- **US6 (P3)**: extiende el formulario de US1; independiente de US3 y US4.

### Within Each User Story

- Las pruebas se escriben primero y DEBEN fallar antes de implementar.
- Dominio antes que casos de uso, casos de uso antes que gateways, y todos antes que la UI.
- Cada historia debe cerrar con sus pruebas en verde antes de pasar a la siguiente.

### Parallel Opportunities

- Foundational: T002, T003 y T004 (pruebas) en paralelo; T008, T009 y T010 en paralelo tras las pruebas.
- US1: T011, T012 y T013 en paralelo; T015 y T017 en paralelo.
- US3: T025 y T026 en paralelo.
- US4: T031 y T032 en paralelo; T035 y T041 en paralelo con el resto.
- Polish: T047, T048 y T050 en paralelo.

---

## Parallel Example: User Story 1

```bash
# Pruebas de US1 (archivos distintos):
Task: "Pruebas del caso de uso en src/application/register.test.ts"
Task: "Pruebas del gateway en src/infrastructure/InMemoryRegistrationGateway.test.ts"
Task: "Pruebas del reductor en src/ui/features/register/registerReducer.test.ts"

# Puerto y gateway (archivos distintos):
Task: "Crear el puerto src/application/ports/RegistrationGateway.ts"
Task: "Implementar src/infrastructure/InMemoryRegistrationGateway.ts"
```

---

## Implementation Strategy

### MVP First (US1 + US2 + US4)

1. Phase 1: Setup (línea base verde).
2. Phase 2: Foundational (dominio, `Checkbox`, `ResultView`, auxiliares de prueba).
3. Phase 3: US1 y Phase 4: US2 (registro con validación a nivel de componente).
4. Phase 6: US4 (navegación y raíz de composición) para llegar a Registro desde el login.
5. **STOP y VALIDAR**: registro → login → bienvenida con `npm run dev` y los escenarios 1 a 14 del quickstart.

### Incremental Delivery

1. Foundational listo.
2. US1 + US2 → formulario de registro validado.
3. US4 → demo completa y navegable (MVP).
4. US3 → correo duplicado y servicio no disponible.
5. US5 + US6 → paridad con el diseño de Figma.
6. Polish → accesibilidad, seguridad, README, revisión visual y `npm run verify`.

### Single-developer note

Las historias comparten archivos; no se recomienda paralelizar entre historias. El paralelismo útil
es entre pruebas y entre capas distintas dentro de una misma historia.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Verificar que las pruebas fallan antes de implementar; refactorizar solo con las pruebas en verde
- Commit después de cada tarea o grupo lógico, con las referencias de trazabilidad (9.2)
- No se añaden dependencias a `package.json`; el cambio no debe alterar `package-lock.json`
- Quedan pendientes de aprobación del responsable de diseño las desviaciones registradas en plan.md (8.6)
