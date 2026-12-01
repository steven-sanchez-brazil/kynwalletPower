---
description: "Lista de tareas para la pantalla de registro de KynWallet"
---

# Tasks: Pantalla de Registro de KynWallet

**Input**: documentos de diseño en `/specs/002-registro-cuenta/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (registration-gateway.md,
routing.md, ui-register.md), quickstart.md

**Tests**: OBLIGATORIAS. La Constitución (Principio I, TDD) exige escribir cada prueba primero y
verla fallar antes del código de producción. Las pruebas se nombran con el ID del escenario o
requisito (`US2-4`, `FR-014a`, `R2`, `N4`) para la trazabilidad (9.2).

**Organization**: tareas agrupadas por historia de usuario de spec.md. Las referencias
`Entidad.campo` apuntan a [data-model.md](./data-model.md), que es la fuente canónica de las
reglas de cada campo; las tareas no las repiten.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia de usuario a la que pertenece (US1…US5)

## Path Conventions

Proyecto único de frontend en la raíz: código en `src/` y pruebas junto al código
(`*.test.ts(x)`), como en la feature 001 (plan.md, Structure Decision).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: confirmar la línea base. No hay dependencias nuevas (research.md R1).

- [ ] T001 Ejecutar `npm ci` y `npm run verify` en la raíz y confirmar que todo pasa antes de tocar código. Si algo falla, registrarlo antes de seguir: la línea base de la 001 debe estar verde
- [ ] T002 [P] Agregar a `src/ui/styles/tokens.css` los tokens de research.md R8 y R12: `--brand-gradient-register: linear-gradient(70.73deg, #ff8a65 31.698%, #ef5226 83.455%)` (exacto del frame, cubierto por la excepción EXC-001 de plan.md), `--success-600` y `--success-50`. Para `--success-600`, elegir un verde con contraste ≥ 4.5:1 sobre `--success-50` y sobre blanco, y anotar el ratio en un comentario

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: dominio, almacén compartido, router y layout, que usan todas las historias.

**⚠️ CRITICAL**: ninguna historia puede empezar hasta terminar esta fase.

### Dominio

- [ ] T003 [P] Crear `src/domain/registration.ts` con los tipos `RegistrationData`, `NewAccount` y `RegistrationResult`, exactamente como en contracts/registration-gateway.md (data-model.md `RegistrationResult.kind`: `created` con `email`, `email-unavailable` o `unavailable`)
- [ ] T004 [P] Agregar a `src/domain/messages.ts` estos textos: `FULL_NAME_REQUIRED` ("Ingresa tu nombre completo"), `FULL_NAME_TOO_LONG` ("El nombre no puede superar 100 caracteres"), `NEW_PASSWORD_REQUIRED` ("Ingresa una contraseña"), `CONFIRM_PASSWORD_REQUIRED` ("Confirma tu contraseña"), `PASSWORD_MISMATCH` ("Las contraseñas no coinciden"), `TERMS_REQUIRED` ("Debes aceptar los términos y condiciones"), `EMAIL_UNAVAILABLE` ("No pudimos crear tu cuenta con este correo"), `REGISTER_UNAVAILABLE` ("No pudimos crear tu cuenta. Intenta más tarde."), `REGISTER_SUCCESS` ("Tu cuenta se creó correctamente. Inicia sesión para continuar.") y `COMING_SOON` ("Próximamente"). No modificar los textos existentes
- [ ] T005 Pruebas que deben fallar en `src/domain/validation.test.ts` (research.md R5):
  - `validateFullName` cumple la regla de data-model.md `RegistrationData.fullName`: vacío o solo espacios, 100 y 101 caracteres, y "María José O'Neill-Peña" aceptado.
  - `validateEmail` y `validatePassword` exportados devuelven los mismos mensajes que hoy.
  - `validatePassword(password, MESSAGES.NEW_PASSWORD_REQUIRED)` usa el mensaje de obligatorio recibido.
  - `validateCredentials` no cambia: sus pruebas existentes deben seguir pasando.
- [ ] T006 Implementar en `src/domain/validation.ts`, hasta pasar T005: `FULL_NAME_MAX_LENGTH = 100`, `validateFullName` y la exportación de `validateEmail` y `validatePassword`, este último con un parámetro opcional `requiredMessage` cuyo valor por defecto es `MESSAGES.PASSWORD_REQUIRED`
- [ ] T007 [P] Pruebas que deben fallar en `src/domain/registrationValidation.test.ts`:
  - Datos válidos devuelven `{}`.
  - Un error por clave según data-model.md `RegistrationData.fullName`, `RegistrationData.email`, `RegistrationData.password`, `RegistrationData.confirmPassword` y `RegistrationData.acceptedTerms`, con la precedencia descrita en data-model.md ("obligatorio" antes que formato; coincidencia solo con confirmación no vacía).
  - Las contraseñas no se recortan y la comparación distingue mayúsculas y espacios.
  - El orden de las claves del resultado sigue el orden visual: `fullName`, `email`, `password`, `confirmPassword`, `acceptedTerms`.
- [ ] T008 Implementar `validateRegistration` y el tipo `RegistrationErrors` en `src/domain/registrationValidation.ts` hasta pasar T007, reutilizando las funciones de T006 sin duplicar reglas (FR-011)
- [ ] T009 [P] En `src/infrastructure/loadDemoAccounts.ts`, reemplazar `DISPLAY_NAME_MAX_LENGTH = 80` por `FULL_NAME_MAX_LENGTH` del dominio (research.md R5). Actualizar el caso de longitud en `src/infrastructure/loadDemoAccounts.test.ts` a 100 y 101 caracteres

### Almacén compartido y gateways

- [ ] T010 [P] Pruebas que deben fallar en `src/infrastructure/InMemoryAccountStore.test.ts` (contracts/registration-gateway.md, "InMemoryAccountStore"; data-model.md "Cuenta en el almacén"):
  - `isAvailable` devuelve `false` con `null`.
  - `findByEmail` no distingue mayúsculas ni espacios periféricos.
  - `add` normaliza el correo.
  - `add` lanza un error si el correo ya existe o si el almacén no está disponible.
  - Mutar el arreglo inicial no afecta al almacén.
- [ ] T011 Implementar `src/infrastructure/InMemoryAccountStore.ts` hasta pasar T010
- [ ] T012 Adaptar `src/infrastructure/InMemoryAuthGateway.test.ts` para construir el gateway con `new InMemoryAccountStore(...)` y agregar C7: una cuenta agregada con `store.add` se autentica (contracts/registration-gateway.md, "Cambio en InMemoryAuthGateway"). Verificar que C7 falla
- [ ] T013 Cambiar el constructor de `src/infrastructure/InMemoryAuthGateway.ts` a `(store: InMemoryAccountStore, options?)` hasta pasar T012. C4 pasa a ser `!store.isAvailable()`; C1–C6 se mantienen
- [ ] T014 Actualizar `src/main.tsx` para crear un único `InMemoryAccountStore` con `loadDemoAccounts(...)` y pasarlo a `InMemoryAuthGateway`, según el fragmento de contracts/registration-gateway.md. Ejecutar `npm test` y confirmar que la 001 sigue en verde

### Router

- [ ] T015 [P] Pruebas que deben fallar en `src/ui/routing/router.test.ts` (contracts/routing.md):
  - N1: `/login`, `/registro`, `/registro/` y `/REGISTRO` se resuelven bien.
  - N2: `/` y `/otra` se resuelven a `login`.
  - N3: `navigate` hace `pushState` con `state === null` y `useRoute` (con `renderHook`) se actualiza.
  - N4: un `popstate` tras `history.back()` actualiza `useRoute`.
- [ ] T016 Implementar `src/ui/routing/router.ts` (`ROUTES`, `Route`, `resolveRoute`, `navigate`, `useRoute` con `useSyncExternalStore`) hasta pasar T015, sin dependencias nuevas (research.md R1)
- [ ] T017 [P] Pruebas que deben fallar en `src/ui/routing/Link.test.tsx`:
  - Renderiza un `link` con `href` igual a `to`.
  - N5: un clic simple llama a `navigate` sin recargar.
  - N6: un clic con `ctrlKey` o `metaKey` no llama a `preventDefault`.
  - Sin violaciones de axe.
- [ ] T018 Implementar `src/ui/routing/Link.tsx` y `Link.module.css` hasta pasar T017, con el estilo de enlace de `Button variant="link"`: `--brand-700`, 14 px SemiBold, subrayado en hover y `--focus-ring`

### Layout y panel de marca

- [ ] T019 [P] Pruebas que deben fallar en `src/ui/layout/BrandPanel/BrandPanel.test.tsx`:
  - Sin props, muestra los textos del login y la clase de `--brand-gradient`.
  - Con `title`, `subtitle`, `gradient="register"` y `mobile="hidden"`, muestra esos textos y aplica las clases de `--brand-gradient-register` y de ocultar en móvil.
  - La tarjeta tiene `aria-hidden="true"`.
- [ ] T020 Ampliar `src/ui/layout/BrandPanel/BrandPanel.tsx` y `BrandPanel.module.css` hasta pasar T019 (research.md R6, R10 y R12):
  - Props `title: ReactNode`, `subtitle: string`, `gradient: 'login' | 'register'` y `mobile: 'logo' | 'hidden'`, con los valores por defecto del login.
  - La clase `register` aplica `background: var(--brand-gradient-register)`.
  - Con `mobile="hidden"`, `display: none` por debajo de 960 px.
- [ ] T021 Extraer `src/ui/layout/AuthLayout/AuthLayout.tsx` y `AuthLayout.module.css` desde `LoginScreen.tsx` y `LoginScreen.module.css`, con las props `brand: ReactNode` y `children` y los mismos puntos de corte. Hacer que `src/ui/features/login/LoginScreen.tsx` use `AuthLayout` con `<BrandPanel />` y borrar `LoginScreen.module.css`. Confirmar que `src/App.test.tsx` sigue pasando

**Checkpoint**: dominio, almacén, router y layout listos. `npm test` en verde.

---

## Phase 3: User Story 1 - Crear una cuenta con datos válidos (Priority: P1) 🎯 MVP

**Goal**: con datos válidos y la casilla marcada se crea la cuenta y el usuario llega a `/login`
con el aviso de éxito y el correo precargado. Después puede iniciar sesión con esa cuenta. Un
correo existente se rechaza.

**Independent Test**: quickstart.md, escenarios 11–14.

### Tests for User Story 1 ⚠️

> Escribir primero y confirmar que fallan.

- [ ] T022 [P] [US1] Pruebas de contrato en `src/application/registerAccount.test.ts` (contracts/registration-gateway.md, U1–U4) con un `RegistrationGateway` falso:
  - U2 entrega `NewAccount` normalizado según data-model.md `NewAccount.fullName`, `NewAccount.email` y `NewAccount.password`.
  - U1 no llama al gateway con datos inválidos.
  - U3 convierte las excepciones en `unavailable`.
  - U4 no envía `confirmPassword` ni `acceptedTerms`.
- [ ] T023 [P] [US1] Pruebas de contrato en `src/infrastructure/InMemoryRegistrationGateway.test.ts` (R1–R7) con `delayMs: 0`:
  - R1 agrega la cuenta (`displayName = fullName`) y devuelve el correo normalizado.
  - R2 y R3 devuelven `email-unavailable` para correos demo y de la sesión.
  - R4 y R5 devuelven `unavailable`.
  - R6: con `vi.useFakeTimers()` y `delayMs: 1000`, los casos R1 y R2 no resuelven antes de 1000 ms.
  - R7: el resultado nunca contiene la contraseña.
- [ ] T024 [P] [US1] Pruebas en `src/ui/components/Button/Button.test.tsx` (research.md R6): con `loading`, se renderiza un indicador `aria-hidden` además de `loadingLabel`, y el nombre accesible sigue siendo `loadingLabel`. Los casos existentes deben seguir pasando
- [ ] T025 [P] [US1] Pruebas en `src/ui/components/Checkbox/Checkbox.test.tsx` (research.md R6):
  - `label` acepta un `ReactNode` y el nombre accesible es su texto completo.
  - Propaga `name`, `disabled` y `ref`.
  - Al marcarse con clic o con la barra espaciadora, llama a `onChange(true)`.
  - Los casos existentes deben seguir pasando.
- [ ] T026 [P] [US1] Pruebas en `src/ui/components/Alert/Alert.test.tsx`: `tone="success"` usa `role="status"`; sin violaciones de axe
- [ ] T027 [P] [US1] Pruebas del reducer en `src/ui/features/register/registerReducer.test.ts`:
  - El estado inicial cumple data-model.md `RegisterFormState.status` (`editing`), `RegisterFormState.values` vacíos y `RegisterFormState.acceptedTerms` en `false`.
  - Un `submit` válido pasa a `submitting` y un segundo `submit` se ignora.
  - `result` con `email-unavailable` vuelve a `editing` con `RegisterFormState.emailTaken = true` y las contraseñas vacías.
  - `result` con `unavailable` vuelve a `editing` con `RegisterFormState.submitError = 'unavailable'` y las contraseñas vacías.
  - Editar el correo limpia `emailTaken`; editar cualquier campo limpia `submitError`.
- [ ] T028 [P] [US1] Pruebas en `src/ui/features/login/loginReducer.test.ts`: `createInitialLoginState('ana@example.test')` precarga el correo; `initialLoginState` sigue vacío; `logout` vuelve al estado vacío (data-model.md, "Cambios en LoginFormState")
- [ ] T029 [US1] Pruebas de integración en `src/ui/features/register/RegisterForm.test.tsx` con `src/test/registerStub.ts` (caso de uso falso con `defer` y `release`, como `authStub.ts`) y datos válidos de `src/test/fixtures.ts`:
  - US1-1: con datos válidos y la casilla marcada, llama a `onRegistered` con el correo normalizado.
  - US1-2: durante la espera, "Crear cuenta" tiene `aria-busy`, muestra "Creando cuenta…" y todos los controles están deshabilitados; un segundo clic no vuelve a invocar el caso de uso.
  - US1-3: Enter en cualquier campo envía; el correo con mayúsculas y espacios y el nombre con espacios se normalizan.
  - US1-8: con `email-unavailable` aparece `EMAIL_UNAVAILABLE` bajo el correo, las contraseñas se vacían y el foco va al correo.
  - Edge Case: con `unavailable` aparece el `alert` `REGISTER_UNAVAILABLE` sobre el botón.
- [ ] T030 [US1] Pruebas de integración en `src/ui/features/login/LoginForm.test.tsx`:
  - Con `successMessage` e `initialEmail`, se ve el `status` `REGISTER_SUCCESS` y el correo precargado.
  - El aviso desaparece tras enviar.
  - Sin props, todo se comporta como hoy.
- [ ] T031 [US1] Pruebas de punta a punta en `src/App.test.tsx`, con `InMemoryAccountStore` y gateways reales con `delayMs: 0`, empezando en `/registro` (`window.history.pushState`):
  - US1-1: tras registrarse, la URL es `/login` y se ven el aviso y el correo precargado.
  - US1-6: con la contraseña registrada se ve "¡Bienvenido, {nombre}!".
  - US1-5: al volver a montar `App` (simula recargar) no aparece el aviso.
  - US1-7: con un almacén nuevo, la cuenta ya no existe y se ve "Correo o contraseña incorrectos".

### Implementation for User Story 1

- [ ] T032 [P] [US1] Crear el puerto `src/application/ports/RegistrationGateway.ts` y el caso de uso `src/application/registerAccount.ts` (`createRegisterAccount`, tipo `RegisterAccount`) hasta pasar T022
- [ ] T033 [P] [US1] Implementar `src/infrastructure/InMemoryRegistrationGateway.ts` (constructor `(store, { delayMs = 1000 })`) hasta pasar T023. La espera ocurre antes de consultar el almacén (R6). Sin `console`
- [ ] T034 [P] [US1] Ampliar `src/ui/components/Button/Button.tsx` y `Button.module.css` hasta pasar T024: un spinner de 16 px con `border` blanco y animación `spin`, desactivada con `@media (prefers-reduced-motion: reduce)`. El botón conserva su alto (FR-022)
- [ ] T035 [P] [US1] Ampliar `src/ui/components/Checkbox/Checkbox.tsx` hasta pasar T025, con `label: ReactNode`, `name`, `disabled` y `ref` (props opcionales; "Recordarme" del login no cambia)
- [ ] T036 [P] [US1] Agregar `tone: 'success'` a `src/ui/components/Alert/Alert.tsx` y `Alert.module.css` (fondo `--success-50`, texto `--success-600`) hasta pasar T026
- [ ] T037 [US1] Implementar `src/ui/features/register/registerReducer.ts` hasta pasar T027, con los campos de data-model.md `RegisterFormState` (`status`, `values`, `acceptedTerms`, `touched`, `fieldErrors`, `emailTaken`, `submitError`, `notice`) y las acciones `change`, `blur`, `toggleTerms`, `submit`, `result` y `showNotice`. Los errores se calculan solo con `validateRegistration`
- [ ] T038 [US1] Implementar `src/ui/features/login/loginReducer.ts` (`createInitialLoginState(email = '')`, con `initialLoginState = createInitialLoginState()`) y `useLoginForm.ts` (parámetro opcional `initialEmail`) hasta pasar T028
- [ ] T039 [US1] Crear `src/ui/features/register/useRegisterForm.ts` siguiendo el patrón de `useLoginForm.ts`: guarda de envío en curso con `useRef`, comprobación de montaje y `submit()` que devuelve los errores para que la vista gestione el foco. Llama a `onRegistered(result.email)` cuando el resultado es `created`
- [ ] T040 [US1] Crear `src/ui/features/register/RegisterForm.tsx` y `RegisterForm.module.css` hasta pasar T029, según contracts/ui-register.md y el layout de docs/figma/04-registro.md §6:
  - Encabezado: `h1` "Crea tu cuenta" con `tabIndex={-1}` y el subtítulo.
  - Los cuatro campos, con `TextField` y dos `PasswordField` (`autocomplete` `name`, `email` y `new-password`).
  - La casilla `Checkbox` con el texto "Acepto los términos y condiciones".
  - Un `<fieldset disabled={submitting}>` sin borde ni margen (research.md R7).
  - `Alert` de error sobre `Button` con `loadingLabel="Creando cuenta…"`.
  - `Divider` "o regístrate con", y `SocialButton` Google y Apple en una grilla `1fr 1fr` con gap de 16 px.
  - Pie con "¿Ya tienes cuenta?" y, por ahora, el texto "Inicia sesión" sin enlace (lo conecta US3).
  - Espaciados del §6 con valores de tokens.
- [ ] T041 [US1] Ampliar `src/ui/features/login/LoginForm.tsx` hasta pasar T030: props opcionales `initialEmail` y `successMessage`; `Alert tone="success"` sobre el formulario mientras `successVisible` sea `true`, y se oculta en el primer envío
- [ ] T042 [US1] Crear `src/ui/features/register/RegisterScreen.tsx`: `AuthLayout` con un `BrandPanel` con `title` "Comienza tu<br/>camino financiero.", el `subtitle` de research.md R11, `gradient="register"` y `mobile="hidden"`; contiene `RegisterForm`. Hacer que `LoginScreen.tsx` acepte la prop `notice?: RegistrationNotice` (data-model.md `RegistrationNotice.email`) y la pase a `LoginForm` como `initialEmail` y `successMessage={MESSAGES.REGISTER_SUCCESS}`
- [ ] T043 [US1] Reescribir `src/App.tsx` hasta pasar T031 (contracts/routing.md, "Aviso de registro exitoso"):
  - Props `authenticate` y `registerAccount`.
  - `useRoute()` elige la pantalla.
  - N2: `replaceState` a `/login` si la ruta no es válida.
  - `notice` en estado de React, que se borra al salir de `/login`.
  - `onRegistered` guarda el aviso y llama a `navigate(ROUTES.login)`.
  - Actualizar `src/main.tsx` para crear `registerAccount` con `InMemoryRegistrationGateway(store)` y pasarlo a `App`.

**Checkpoint**: US1 funciona de punta a punta. `npm test` en verde.

---

## Phase 4: User Story 2 - Corregir datos inválidos con mensajes por campo (Priority: P1)

**Goal**: cada regla incumplida muestra su mensaje bajo el elemento correcto, y la cuenta no se
crea.

**Independent Test**: quickstart.md, escenarios 3–7.

### Tests for User Story 2 ⚠️

- [ ] T044 [P] [US2] Pruebas en `src/ui/features/register/registerReducer.test.ts`:
  - `blur` muestra solo el error del campo tocado.
  - US2-5: cambiar `password` recalcula la coincidencia si `confirmPassword` ya fue tocada.
  - `toggleTerms` marca `touched.acceptedTerms` y quita o pone el error.
  - Un `submit` con errores marca todo como tocado y sigue en `editing` (data-model.md `RegisterFormState.touched` y `RegisterFormState.fieldErrors`).
- [ ] T045 [P] [US2] Pruebas en `src/ui/components/Checkbox/Checkbox.test.tsx`: con `error`, la casilla tiene `aria-invalid="true"` y `aria-describedby` apunta al mensaje visible bajo el renglón; sin violaciones de axe
- [ ] T046 [US2] Pruebas de integración en `src/ui/features/register/RegisterForm.test.tsx`:
  - US2-1: enviar vacío muestra los cinco mensajes, no llama al caso de uso y el foco va a "Nombre completo".
  - US2-2, US2-3 y US2-4: al salir de cada campo aparece su mensaje.
  - US2-5: el mensaje de "no coinciden" desaparece al corregir cualquiera de los dos campos.
  - US2-6: con todo válido y la casilla sin marcar, solo aparece `TERMS_REQUIRED`.
  - US2-7: corregir un campo solo quita su mensaje.
  - US2-8: cada campo con error tiene `aria-invalid` y su mensaje en `aria-describedby`.
  - Edge Cases: nombre de 101 caracteres, contraseña de 129 y contraseña con espacios.

### Implementation for User Story 2

- [ ] T047 [US2] Completar las acciones `blur`, `change` (recalcular la coincidencia) y `toggleTerms` en `src/ui/features/register/registerReducer.ts` hasta pasar T044
- [ ] T048 [P] [US2] Ampliar `src/ui/components/Checkbox/Checkbox.tsx` y `Checkbox.module.css` con `error?: string` hasta pasar T045: borde `--danger-600` y mensaje de 13 px `--danger-600` con `id` asociado, igual que `TextField` (research.md R8)
- [ ] T049 [US2] Conectar en `src/ui/features/register/RegisterForm.tsx` los `error`, `onBlur` y el foco al primer error en orden visual (`fullName` → `acceptedTerms`, con refs) hasta pasar T046

**Checkpoint**: US1 y US2 en verde, juntas y por separado.

---

## Phase 5: User Story 3 - Ir al inicio de sesión si ya tengo cuenta (Priority: P2)

**Goal**: "Inicia sesión" lleva a `/login`; "Regístrate" del login lleva a `/registro`; "atrás"
funciona, y el foco y el título se actualizan.

**Independent Test**: quickstart.md, escenarios 1, 2 y 15.

### Tests for User Story 3 ⚠️

- [ ] T050 [US3] Actualizar `src/ui/features/login/LoginForm.test.tsx`: quitar 'Regístrate' del `it.each` de avisos y de la prueba que lo busca como `button`, y agregar FR-018: existe el `link` "Regístrate" con `href="/registro"`. Confirmar que falla
- [ ] T051 [US3] Pruebas en `src/App.test.tsx`:
  - US3-1: en `/registro`, "Inicia sesión" lleva a `/login` sin aviso.
  - US3-2: en `/login`, "Regístrate" lleva a `/registro` con el formulario vacío.
  - US3-3: `history.back()` vuelve a la pantalla anterior.
  - N7: tras navegar, el foco está en el `h1` y `document.title` es "KynWallet · Crear cuenta" o "KynWallet · Iniciar sesión"; en la carga inicial el foco no se mueve.

### Implementation for User Story 3

- [ ] T052 [P] [US3] En `src/ui/features/login/LoginForm.tsx`, reemplazar el `Button` "Regístrate" por `<Link to={ROUTES.register}>` y agregar `tabIndex={-1}` al `h1` "Bienvenido de nuevo" hasta pasar T050
- [ ] T053 [P] [US3] En `src/ui/features/register/RegisterForm.tsx`, cambiar el pie por `<Link to={ROUTES.login}>Inicia sesión</Link>`
- [ ] T054 [US3] En `src/App.tsx`, agregar el efecto de cambio de ruta hasta pasar T051 (research.md R9): actualiza `document.title` y, salvo en el primer render, enfoca `document.querySelector('main h1')`. Actualizar `<title>` de `index.html` solo si hace falta (sigue siendo el del login)

**Checkpoint**: navegación completa entre las dos pantallas.

---

## Phase 6: User Story 4 - Mostrar u ocultar las contraseñas (Priority: P3)

**Goal**: cada campo de contraseña tiene su propio control de visibilidad, accesible y operable
con teclado.

**Independent Test**: quickstart.md, escenario 10.

### Tests for User Story 4 ⚠️

- [ ] T055 [P] [US4] Pruebas en `src/ui/components/PasswordField/PasswordField.test.tsx`: con `disabled`, el botón de visibilidad también está deshabilitado (research.md R6). Los casos existentes deben seguir pasando
- [ ] T056 [US4] Pruebas en `src/ui/features/register/RegisterForm.test.tsx`:
  - US4-1 y US4-2: el control de "Contraseña" alterna `type` y su nombre accesible.
  - US4-3: activar uno no cambia el otro.
  - US4-4: ambos se alcanzan con Tab y se activan con Enter o Espacio, y tienen `aria-pressed`.

### Implementation for User Story 4

- [ ] T057 [US4] Ampliar `src/ui/components/PasswordField/PasswordField.tsx` para pasar `disabled={props.disabled}` al botón de visibilidad hasta pasar T055. T056 debería pasar sin más cambios; si no, corregir en `RegisterForm.tsx`

**Checkpoint**: US4 en verde.

---

## Phase 7: User Story 5 - Elementos del diseño fuera del alcance (Priority: P3)

**Goal**: Google, Apple y "términos y condiciones" muestran "Próximamente" sin perder datos ni
cambiar la casilla.

**Independent Test**: quickstart.md, escenarios 8 y 9.

### Tests for User Story 5 ⚠️

- [ ] T058 [P] [US5] Pruebas en `src/ui/components/SocialButton/SocialButton.test.tsx`: propaga `disabled`
- [ ] T059 [US5] Pruebas en `src/ui/features/register/RegisterForm.test.tsx`:
  - US5-1: Google o Apple muestran el `status` "Próximamente", conservan los datos y no llaman al caso de uso.
  - US5-2: "términos y condiciones" muestra "Próximamente" y la casilla no cambia.
  - US5-3: el aviso desaparece al enviar.

### Implementation for User Story 5

- [ ] T060 [P] [US5] Agregar `disabled?: boolean` a `src/ui/components/SocialButton/SocialButton.tsx` hasta pasar T058
- [ ] T061 [US5] En `src/ui/features/register/RegisterForm.tsx`, agregar hasta pasar T059 (research.md R6):
  - `showNotice(MESSAGES.COMING_SOON)` en Google y Apple.
  - Dentro del `label` de la casilla, el `Button variant="link"` "términos y condiciones" con un `onClick` que llama a `event.preventDefault()` y muestra el aviso.
  - `Alert tone="info"` bajo los botones sociales.
  - La acción `showNotice` limpia el aviso en `submit` en `registerReducer.ts`.

**Checkpoint**: todas las historias funcionan de forma independiente.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T062 [P] Auditoría de accesibilidad en `src/App.test.tsx` con `expectNoA11yViolations` para `/registro` en todos sus estados: inicial, con todos los errores, con la casilla marcada, en carga (stub diferido), con el aviso "Próximamente" y con el correo duplicado. También para `/login` con el aviso de éxito (SC-005, FR-027)
- [ ] T063 [P] Verificar a mano el diseño responsivo en `src/ui/features/register/RegisterForm.module.css` y `AuthLayout.module.css` (quickstart, escenarios 16 y 17):
  - Sin scroll horizontal en 320, 768, 1024 y 1440 px.
  - Por debajo de 960 px, solo el formulario.
  - Google y Apple sin texto cortado en 320 px.
  - Ajustar el CSS si algo falla (FR-028, SC-007).
- [ ] T064 [P] Verificación visual frente a `docs/figma/04-registro.png` a 1440 px (SC-006, quickstart, escenario 21):
  - Textos, orden, jerarquía y degradado exacto.
  - Registrar en el PR el contraste medido del panel bajo EXC-001 (plan.md).
- [ ] T065 [P] Actualizar los contratos de la 001:
  - `specs/001-login-billetera/contracts/ui-login.md`: la fila "Registro" pasa a `link` "Regístrate" → `/registro`, y se agrega la fila del aviso de cuenta creada, según contracts/ui-register.md, "Cambios en el contrato de UI del login".
  - `specs/001-login-billetera/contracts/auth-gateway.md`: el constructor usa el almacén y se agrega C7.
- [ ] T066 [P] Actualizar `README.md` con las rutas `/login` y `/registro`, la nota de hosting estático (reescribir ambas rutas a `index.html`, contracts/routing.md "Hosting") y que las cuentas registradas se pierden al recargar
- [ ] T067 Ejecutar `npm run verify` (lint, format, typecheck, cobertura ≥ 80 %, build, auditorías, secretlint) y corregir hasta que todo termine con código 0. Confirmar con `npm run lint` que no hay importaciones prohibidas entre capas
- [ ] T068 Recorrer los escenarios 1–21 de `specs/002-registro-cuenta/quickstart.md` con `npm run dev` y `npm run preview`. En el escenario 20, confirmar en las herramientas de desarrollo que no hay datos en `localStorage` ni `sessionStorage` y que la URL nunca contiene el correo ni la contraseña (FR-015, SC-008)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de T001 y bloquea todas las historias.
- **US1 (Phase 3)**: depende de la fase 2. Es el MVP.
- **US2 (Phase 4)**: depende de la fase 2. Usa `RegisterForm` y `registerReducer` de US1, porque amplía los mismos archivos; hacerla después de US1.
- **US3 (Phase 5)**: depende de la fase 2 (router, `Link`) y de que existan `RegisterForm` (T040) y `App` con rutas (T043).
- **US4 y US5 (Phases 6 y 7)**: dependen de T040. Son independientes entre sí.
- **Polish (Phase 8)**: depende de todas las historias.

### Dentro de la fase 2

- T005 → T006 → T008 (T007 puede escribirse en paralelo con T005).
- T010 → T011 → T012 → T013 → T014.
- T015 → T016 → T017 → T018.
- T019 → T020 → T021.

### Dentro de cada historia

- Las pruebas se escriben primero y deben fallar; después, la implementación hasta que pasen.
- Componentes compartidos → reducer → hook → formulario → pantalla → `App`.

## Parallel Example: User Story 1

```bash
# Pruebas que se pueden escribir juntas (archivos distintos):
Task: "T022 registerAccount.test.ts"
Task: "T023 InMemoryRegistrationGateway.test.ts"
Task: "T024 Button.test.tsx · T025 Checkbox.test.tsx · T026 Alert.test.tsx"
Task: "T027 registerReducer.test.ts · T028 loginReducer.test.ts"

# Implementaciones en paralelo una vez escritas sus pruebas:
Task: "T032 registerAccount.ts · T033 InMemoryRegistrationGateway.ts"
Task: "T034 Button · T035 Checkbox · T036 Alert"
```

## Parallel Example: Foundational

```bash
Task: "T003 registration.ts · T004 messages.ts · T009 loadDemoAccounts"
Task: "T010 InMemoryAccountStore.test.ts · T015 router.test.ts · T019 BrandPanel.test.tsx"
```

---

## Implementation Strategy

### MVP (solo US1)

1. Fases 1 y 2.
2. Fase 3 (US1): registro → login con aviso → inicio de sesión con la cuenta nueva.
3. **Parar y validar** con los escenarios 11–14 del quickstart.

### Entrega incremental

1. MVP (US1).
2. US2: validaciones visibles por campo. Con US1, completa las historias P1.
3. US3: navegación entre las pantallas (P2).
4. US4 y US5 en paralelo (P3).
5. Polish: auditoría de accesibilidad, diseño responsivo, contratos de la 001, README y `verify`.

---

## Notes

- Cada tarea de implementación termina con su prueba en verde y sin romper las de la 001.
- Commit por tarea o grupo lógico, con el ID de la tarea o del requisito en el mensaje (9.2).
- EXC-001 (contraste del panel de marca) es una excepción vigente: no "corregir" el degradado
  sin aprobación de diseño. El ajuste está documentado en plan.md.
