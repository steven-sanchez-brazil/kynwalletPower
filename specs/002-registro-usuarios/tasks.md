---

description: "Task list for 002-registro-usuarios"
---

# Tasks: Pantalla de Registro de Usuarios de KynWallet

**Input**: Design documents from `/specs/002-registro-usuarios/`

**Prerequisites**: plan.md, spec.md (clarificada 2026-12-01), research.md, data-model.md,
contracts/registration-gateway.md, contracts/ui-register.md, quickstart.md

**Tests**: OBLIGATORIAS (Constitución, Principio I). Cada funcionalidad se divide en una subtarea
`RED` (escribir la prueba y VERLA FALLAR por la razón esperada) seguida de su subtarea
`GREEN/REFACTOR` (código productivo mínimo + refactor SOLID/DRY con las pruebas en verde).

**Organization**: por petición expresa, las fases siguen Clean Architecture **de adentro hacia
afuera** (1 Contratos/Setup → 2 Dominio → 3 Casos de uso → 4 Adaptadores/Infraestructura →
5 Verificación integral), en lugar de la agrupación por historia de la plantilla. La trazabilidad
a las historias se conserva con la etiqueta `[USx/ACy]` en cada tarea RED (Constitución 9.2).

## Format: `- [ ] T### [P?] RED|GREEN|REFACTOR [USx/ACy] Descripción con ruta`

- **[P]**: se puede ejecutar en paralelo con las demás tareas `[P]` contiguas del mismo grupo
  (archivos distintos, sin dependencias entre ellas).
- **`[USx/ACy]`**: historia y criterio de aceptación de [spec.md](./spec.md) que verifica la
  prueba (p. ej. `US2/AC8`). Si no hay criterio de aceptación, se cita el requisito: `[FR-025]`,
  `[SC-005]`, `[Edge]` (caso borde), `[5.1]` (cláusula de la Constitución).
- Cada `it(...)` DEBE empezar con ese ID: `it('US2/AC8: muestra la alerta genérica…')`.
- Una tarea `GREEN` indica entre paréntesis la `RED` que hace pasar.
- Las restricciones de campo se citan como `data-model.md` + `Entidad.campo` y no se repiten.
- Rutas relativas a la raíz del repositorio; las pruebas viven junto al código (`*.test.ts(x)`).
- Textos esperados en las pruebas: literales copiados de la spec (no importar `MESSAGES`), para que
  un cambio accidental del texto haga fallar la prueba.

---

## Phase 1: Contratos / Setup

**Purpose**: línea base verde, tipos de contrato y soportes de prueba. Sin lógica de negocio. Los
stubs lanzan `Error('No implementado')` para que las pruebas RED fallen por la razón correcta
(comportamiento ausente) y no por un import inexistente.

- [x] T001 Instalar dependencias con `npm ci` (hoy `node_modules` no está instalado) y fijar la **línea base**: `npm run lint`, `npm run typecheck` y `npm run test:coverage` en verde sobre la rama `feature/register-customers`; anotar el porcentaje de cobertura global de cada métrica para no disminuirlo (Constitución 8.1) — *Línea base: 111 pruebas verdes; cobertura 98.88 % sentencias, 97.58 % ramas, 100 % funciones, 100 % líneas.*
- [x] T002 [P] Crear `src/domain/account.ts` con `UserRole = 'Cliente'` y el tipo `Account` (data-model.md `Account.email`, `Account.password`, `Account.displayName`, `Account.role`); solo tipos — *Verificada por `typecheck`; comportamiento probado en T024 (`createCustomerAccount`).*
- [x] T003 [P] Crear `src/domain/registration.ts` con los tipos `RegistrationData`, `RegistrationField` y `RegistrationErrors` (data-model.md `RegistrationData.fullName`, `.email`, `.password`, `.confirmPassword`, `.acceptedTerms`) y los stubs `validateRegistration` y `createCustomerAccount` que lanzan `Error('No implementado')` — *Stubs; pruebas RED en T010–T024.*
- [x] T004 [P] Crear `src/application/ports/RegistrationGateway.ts` con `RegistrationOutcome` (`created` | `email-taken` | `unavailable`) y la interfaz `RegistrationGateway` (contracts/registration-gateway.md) — *Contrato; suite G1–G6 en T039.*
- [x] T005 [P] Crear `src/application/ports/RegistrationEventLogger.ts` con `RegistrationEvent` (`type` de 4 valores + `at` ISO-8601; sin campos para valores del usuario, FR-025) y la interfaz `RegistrationEventLogger` — *Contrato; pruebas en T033 y T042.*
- [x] T006 [P] Crear `src/application/registerUser.ts` con los tipos `RegisterResult`, `RegisterUser`, las dependencias `{ gateway, logger, now }` y el stub `createRegisterUser` que lanza `Error('No implementado')` — *Stub; pruebas RED en T027–T033.*
- [x] T007 [P] Ampliar `src/test/fixtures.ts` con `VALID_REGISTRATION` y `makeRegistration(overrides)` (datos ficticios; `TEST_ACCOUNT` queda intacto)
- [x] T008 [P] Crear `src/test/registrationFakes.ts` con `FakeRegistrationGateway` (resultado programable, espía de llamadas), `FakeEventLogger` (acumula eventos) y un reloj fijo `now()`
- [x] T009 Ejecutar `npm run typecheck` y `npm run lint` (la regla de capas debe pasar con los nuevos archivos) y `npm test`; el conjunto existente de 001 debe seguir verde — *typecheck y lint sin errores; 111/111 pruebas verdes.*

**Checkpoint**: contratos compilan, regla de dependencias entre capas intacta, línea base registrada.

---

## Phase 2: Dominio puro

**Purpose**: reglas de validación y creación de cuenta, sin React, sin I/O y sin imports de otras
capas (Constitución 3.2, 3.3). Todo en `src/domain/registration.ts`, por eso las tareas son
secuenciales. Reutiliza `normalizeEmail`, `isValidEmail`, `PASSWORD_MIN_LENGTH` y
`PASSWORD_MAX_LENGTH` de `src/domain/validation.ts` (DRY, 4.1).

- [x] T010 RED [US2/AC1] [FR-003] [5.1] En `src/domain/registration.test.ts` probar el nombre completo: vacío y solo espacios → "Ingresa tu nombre completo"; 1 carácter, 101 caracteres, dígitos (`Ana123`), `<b>x</b>`, `;`, emoji → "Ingresa un nombre válido"; límites válidos de 2 y 100 caracteres; aceptados: tildes y ñ (`Peña Núñez`), apóstrofe, guion, punto y espacios periféricos (recortados). Ver fallar — *RED: 18/18 fallaron con `No implementado`. Cubre: `US2/AC1` (describe "nombre completo"), `US1/AC1`.*
- [x] T011 GREEN (T010) Implementar `validateFullName` en `src/domain/registration.ts` con lista de permitidos y límites según data-model.md `RegistrationData.fullName`; añadir `NAME_REQUIRED` y `NAME_INVALID` a `src/domain/messages.ts` — *18/18 verdes.*
- [x] T012 RED [US2/AC1] [US2/AC2] [5.1] Probar el correo: vacío → "Ingresa tu correo electrónico"; `usuario@` y `usuario.com` → "Ingresa un correo electrónico válido"; 254 caracteres válido y 255 inválido; mayúsculas y espacios periféricos aceptados. Ver fallar — *RED: 7 fallaron con `expected undefined to be …`. Cubre: `US2/AC1`, `US2/AC2`, `US1/AC3` (describe "correo").*
- [x] T013 GREEN (T012) Implementar la validación del correo reutilizando `validation.ts` sin duplicar el patrón ni los límites (data-model.md `RegistrationData.email`) — *Se exporta `validateEmail` de `validation.ts` (sin cambio de comportamiento); 41/41 verdes.*
- [x] T014 RED [US2/AC1] [US2/AC3] [5.1] Probar la contraseña: vacía → "Ingresa tu contraseña"; 7 caracteres → "La contraseña debe tener al menos 8 caracteres"; 8 y 128 válidas; 129 → "La contraseña no puede superar 128 caracteres"; los espacios no se recortan (`'  1234  '` cuenta 8). Ver fallar — *RED: 4 fallaron con `expected undefined`. Cubre: `US2/AC1`, `US2/AC3` (describe "contraseña").*
- [x] T015 GREEN (T014) Implementar la validación de contraseña reutilizando las constantes de `validation.ts` (data-model.md `RegistrationData.password`) — *Se exporta `validatePassword`; 47/47 verdes.*
- [x] T016 RED [US2/AC1] [US2/AC4] [Edge] Probar la confirmación: vacía → "Confirma tu contraseña"; distinta por una letra, por mayúsculas o por un espacio → "Las contraseñas no coinciden"; igual → sin error; si la contraseña cambia después de coincidir, se vuelve a evaluar y aparece el error. Ver fallar — *RED: 5 fallaron con `expected undefined`. Cubre: `US2/AC1`, `US2/AC4`, `Edge` (describe "confirmación").*
- [x] T017 GREEN (T016) Implementar la validación de confirmación (comparación exacta; data-model.md `RegistrationData.confirmPassword`) y añadir `CONFIRM_REQUIRED` y `PASSWORDS_MISMATCH` a `messages.ts` — *53/53 verdes.*
- [x] T018 RED [US2/AC1] [US2/AC5] Probar los términos: `false` → "Debes aceptar los términos y condiciones" en la clave `acceptedTerms`; `true` → sin error. Ver fallar — *RED: 1 falló con `expected undefined`. Cubre: `US2/AC1 US2/AC5` (describe "términos").*
- [x] T019 GREEN (T018) Implementar la validación de términos (data-model.md `RegistrationData.acceptedTerms`) y añadir `TERMS_REQUIRED` a `messages.ts` — *55/55 verdes.*
- [x] T020 RED [US1/AC1] [US2/AC1] Probar `validateRegistration` completa: formulario vacío → exactamente las 5 claves con error; `VALID_REGISTRATION` → `{}`; no muta la entrada; ignora propiedades ajenas (p. ej. `role: 'admin'`); se exporta `REGISTRATION_FIELD_ORDER` (`fullName`, `email`, `password`, `confirmPassword`, `acceptedTerms`) para el foco ante errores. Ver fallar — *RED: falló la prueba del orden de foco (`expected undefined to deeply equal […]`); las demás ya se cumplían por los ciclos anteriores. Cubre: `US2/AC1`, `US1/AC1`, `FR-024` (describe "formulario completo").*
- [x] T021 GREEN (T020) Implementar `validateRegistration` componiendo las validaciones anteriores y exportar `REGISTRATION_FIELD_ORDER` — *Refactor a tabla de validadores recorrida en el orden de foco; 60/60 verdes.*
- [x] T022 RED [5.1] [Edge] Probar bordes de entrada hostil: valores `undefined`, `null` o no `string` en tiempo de ejecución → error de campo sin lanzar excepción; cadena de 1 000 000 de caracteres se rechaza en menos de 50 ms (sin retroceso catastrófico de la expresión regular); acentos combinados (NFD) aceptados; emoji y caracteres de ancho cero rechazados en el nombre; `'; DROP TABLE` rechazado por el `;`. Ver fallar — *RED: 7 fallaron (`TypeError: … reading 'trim'` y `acceptedTerms` no estricto). Cubre: `Edge [5.1]` (describe "entrada hostil").*
- [x] T023 GREEN (T022) Endurecer `registration.ts`: comprobar el tipo antes de operar, validar la longitud **antes** de aplicar expresiones regulares y no lanzar nunca desde el dominio — *`asText()` trata no-strings como vacíos; `acceptedTerms === true` estricto; la longitud ya se valida antes de la expresión regular; 73/73 verdes.*
- [x] T024 RED [US1/AC1] [US1/AC3] [FR-024] Probar `createCustomerAccount`: devuelve `{ email, password, displayName, role: 'Cliente' }` con el correo normalizado (minúsculas y sin espacios), el nombre recortado y la contraseña intacta; un `role: 'admin'` u otras propiedades extra en la entrada se ignoran; no muta la entrada; el resultado tiene exactamente 4 claves. Ver fallar — *RED: 5/5 fallaron con `No implementado`. Cubre: `US1/AC1`, `US1/AC3`, `FR-024` (describe "createCustomerAccount").*
- [x] T025 GREEN (T024) Implementar `createCustomerAccount` construyendo el objeto con lista explícita de propiedades (data-model.md `Account.email`, `Account.password`, `Account.displayName`, `Account.role`) — *78/78 verdes en `src/domain`.*
- [x] T026 REFACTOR Revisar `src/domain/` con las pruebas en verde: ninguna regla duplicada (patrón de correo, límites y textos con una única fuente), nombres claros, funciones de una sola responsabilidad (2.1); `npm run lint` confirma que el dominio no importa React ni otras capas (3.2); ninguna rama sin cubrir en `registration.ts` — *Imports del dominio: solo relativos internos (`./account`, `./messages`, `./validation`); lint, typecheck y Prettier limpios; `registration.ts` al 100 %.*

**Checkpoint**: `npm test` verde; dominio puro y 100 % de las ramas de `registration.ts` cubiertas.

---

## Phase 3: Casos de uso

**Purpose**: `registerUser` orquesta dominio + puertos y es el límite de seguridad (5.1, 5.5,
8.7). Pruebas con `FakeRegistrationGateway` y `FakeEventLogger` (T008). Todo en
`src/application/registerUser.ts`, por eso las tareas son secuenciales.

- [ ] T027 RED [US2/AC1] [US2/AC2] [US2/AC3] [US2/AC4] [US2/AC5] [5.1] En `src/application/registerUser.test.ts` probar U1: ante cualquier error de validación devuelve `{ kind: 'invalid', errors }` con los mismos errores del dominio, **no** llama al gateway y emite exactamente un evento `validation-failed`. Ver fallar
- [ ] T028 GREEN (T027) Implementar `createRegisterUser`: validar con `validateRegistration` → registrar evento → devolver `invalid`; inyectar `{ gateway, logger, now }` (2.5)
- [ ] T029 RED [US1/AC1] [US1/AC3] Probar U2 y U7: con datos válidos y gateway `created` devuelve `{ kind: 'success' }`, emite un evento `account-created` y el gateway recibe una cuenta con correo normalizado, nombre recortado y `role: 'Cliente'`. Ver fallar
- [ ] T030 GREEN (T029) Implementar la ruta de éxito usando `createCustomerAccount`
- [ ] T031 RED [US2/AC8] [FR-022] [5.5] Probar U3, U4 y U5: `email-taken` → `{ kind: 'rejected' }` sin causa y evento `account-exists`; `unavailable` → `unavailable` y evento `service-unavailable`; el gateway que lanza o rechaza la promesa → `unavailable`, la promesa de `registerUser` **nunca** se rechaza y no se propaga el mensaje de la excepción. Ver fallar
- [ ] T032 GREEN (T031) Implementar el mapeo de resultados y el manejo de errores (`try/catch` alrededor del gateway; el resultado hacia la UI no contiene el detalle interno)
- [ ] T033 RED [FR-024] [FR-025] [FR-014] [8.7] Probar U6 y U8: una entrada con `role: 'admin'` produce una cuenta `role: 'Cliente'` sin propiedades extra; cada intento emite **un solo** evento con exactamente las claves `type` y `at` (ISO-8601 del reloj inyectado); `JSON.stringify` de todos los eventos y de todos los resultados no contiene el nombre, el correo ni la contraseña usados. Ver fallar
- [ ] T034 GREEN (T033) Implementar la construcción del evento (un helper que solo recibe el tipo y la hora) y garantizar un único evento por intento
- [ ] T035 REFACTOR Revisar `src/application/` con pruebas en verde: responsabilidades separadas (`mapOutcome`, `buildEvent`), dependencia solo del dominio y de los puertos (3.2, regla ESLint de capas), sin `console` (8.7) y sin imports de `@/infrastructure` ni `@/ui`

**Checkpoint**: `npm test` verde; contrato U1–U8 de contracts/registration-gateway.md cubierto.

---

## Phase 4: Adaptadores / Infraestructura

**Purpose**: implementaciones de los puertos (4A), piezas de interfaz reutilizables y
enrutamiento (4B), pantalla de registro (4C) e integración con `App` y la raíz de composición
(4D). Los grupos 4A y 4B no dependen entre sí y pueden avanzar en paralelo; 4C depende de 4B; 4D
depende de 4A, 4B y 4C.

### 4A. Infraestructura (adaptadores de los puertos)

- [ ] T036 RED [US1/AC5] [FR-010] En `src/infrastructure/InMemoryAccountStore.test.ts` probar: `findByEmail` compara con `normalizeEmail`; `add` devuelve `false` si el correo ya existe (cuenta de demostración o registrada) y no cambia el almacén; las `DemoAccount` se cargan con `role: 'Cliente'`; con `accounts = null` `isAvailable()` es `false`; el almacén no expone el arreglo interno mutable. Ver fallar
- [ ] T037 GREEN (T036) Crear `src/infrastructure/InMemoryAccountStore.ts` (data-model.md `Account.email` como identificador único y `Account.role`)
- [ ] T038 [P] RED [US1/AC5] [FR-013] Crear `src/test/contracts/authGatewayContract.ts` (C1–C6 de 001 · auth-gateway.md más "una cuenta registrada en el almacén puede autenticarse sin recargar") y migrar `src/infrastructure/InMemoryAuthGateway.test.ts` al nuevo constructor `new InMemoryAuthGateway(store, { delayMs })` **sin cambiar ninguna expectativa existente** (Principio 1.2). Ver fallar
- [ ] T039 [P] RED [US2/AC8] [FR-011] [FR-022] Crear `src/test/contracts/registrationGatewayContract.ts` (G1–G6: `created`; `email-taken` sin cambiar el almacén; `unavailable` con almacén nulo; nunca rechaza la promesa; no devuelve ni registra la contraseña; misma espera simulada en G1, G2 y G3 con temporizadores falsos) y ejecutarla en `src/infrastructure/InMemoryRegistrationGateway.test.ts`; añadir la prueba de que la espera por defecto es exactamente 1000 ms. Ver fallar
- [ ] T040 [P] GREEN (T038) Refactorizar `src/infrastructure/InMemoryAuthGateway.ts` para recibir el almacén; sin cambios de comportamiento
- [ ] T041 [P] GREEN (T039) Crear `src/infrastructure/InMemoryRegistrationGateway.ts` (`created` / `email-taken` / `unavailable`; captura toda excepción)
- [ ] T042 [P] RED [FR-025] [8.7] [5.5] Crear `src/test/contracts/registrationEventLoggerContract.ts` (L1–L3) y ejecutarla en `src/infrastructure/ConsoleRegistrationEventLogger.test.ts`: escribe un JSON de una línea con **exactamente** `type` y `at`; no añade otros campos; si `console.info` lanza, `log` no lanza. Ver fallar
- [ ] T043 [P] GREEN (T042) Crear `src/infrastructure/ConsoleRegistrationEventLogger.ts` y, en `eslint.config.js`, una excepción de `no-console` acotada **solo** a ese archivo; comprobar con `npm run lint` que el resto del proyecto sigue prohibiendo `console`
- [ ] T044 REFACTOR Con 4A en verde: extraer la utilidad `wait` duplicada a `src/infrastructure/wait.ts` (4.1) y confirmar que los tres adaptadores cumplen sus suites de contrato (Liskov, 2.3)

### 4B. Piezas de interfaz y enrutamiento

- [ ] T045 [P] RED [US3/AC1] [US3/AC2] [Edge] En `src/ui/routing/routing.test.tsx` probar: `useRoute` devuelve `/login` o `/registro` según `location.pathname`; `navigate` hace `pushState` y notifica; `navigate(..., { replace: true })` usa `replaceState`; `/` y rutas desconocidas se reemplazan por `/login` sin añadir historial; `popstate` (atrás/adelante) actualiza la ruta. Ver fallar
- [ ] T046 [P] GREEN (T045) Crear `src/ui/routing/routes.ts`, `navigate.ts` y `useRoute.ts` (History API + `useSyncExternalStore`, sin dependencias nuevas; research.md R2)
- [ ] T047 [P] RED [US3/AC3] En `src/ui/components/Link/Link.test.tsx` probar: renderiza `<a href>`; el clic simple navega sin recargar y llama `onNavigate`; clic con Ctrl/Cmd/Shift/Alt o botón central no se intercepta; es alcanzable con Tab y se activa con Enter. Ver fallar
- [ ] T048 GREEN (T047, T046) Crear `src/ui/components/Link/Link.tsx` y `Link.module.css` reutilizando los estilos de `Button` variante `link` (`composes`), sin duplicar tokens
- [ ] T049 [P] RED [US2/AC5] [US2/AC7] Ampliar `src/ui/components/Checkbox/Checkbox.test.tsx`: `label` acepta contenido enriquecido; con `error` muestra el mensaje, `aria-invalid="true"` y `aria-describedby`; acepta `ref` para enfocarlo; **todas las pruebas existentes siguen sin modificar**. Ver fallar las nuevas
- [ ] T050 GREEN (T049) Extender `src/ui/components/Checkbox/Checkbox.tsx` y su CSS de forma retrocompatible (`label: ReactNode`, `error?`, `ref?`)
- [ ] T051 [P] RED [US6/AC1] [FR-023] Crear `src/ui/layout/BrandPanel/BrandPanel.test.tsx`: renderiza el logo "KynWallet", el `title` y el `subtitle` recibidos por props, y la tarjeta ilustrativa `aria-hidden`. Ver fallar
- [ ] T052 GREEN (T051) Parametrizar `src/ui/layout/BrandPanel/BrandPanel.tsx` con `title` y `subtitle`; pasar desde `LoginScreen` los textos actuales ("Tu dinero, sin fronteras.…") para que el login no cambie
- [ ] T053 RED [US6/AC1] [US6/AC2] Crear `src/ui/layout/AuthScreen/AuthScreen.test.tsx`: expone el landmark `banner` (panel de marca) antes de `main`; el formulario (`children`) queda dentro de `main`; reenvía `title` y `subtitle` al panel. Ver fallar
- [ ] T054 GREEN/REFACTOR (T053) Crear `src/ui/layout/AuthScreen/AuthScreen.tsx` y `AuthScreen.module.css` moviendo los puntos de corte de `LoginScreen.module.css` (480/960/1280 px); migrar `src/App.tsx` a `AuthScreen` y **eliminar** `src/ui/features/login/LoginScreen.tsx` y su CSS (4.4); `App.test.tsx` y `LoginForm.test.tsx` siguen verdes sin modificarse

### 4C. Pantalla de registro (adaptador de interfaz)

- [ ] T055 RED [US2/AC1] [US2/AC6] [FR-008] Crear `src/ui/features/register/registerReducer.test.ts`: `change` recalcula solo errores de campos tocados y limpia `formError`; `blur` marca el campo y muestra su error; `submit` con errores marca todos, queda `editing` y no pasa a `submitting`; `submit` válido pasa a `submitting`; un segundo `submit` en `submitting` se ignora; `rejected` y `unavailable` vuelven a `editing` con `formError` y **conservando todos los valores**; cambiar la contraseña reevalúa la confirmación; `showNotice` fija "Próximamente". Ver fallar
- [ ] T056 GREEN (T055) Crear `src/ui/features/register/registerReducer.ts` (data-model.md `RegisterFormState.status`, `.values`, `.touched`, `.fieldErrors`, `.formError`, `.notice`; transiciones del diagrama)
- [ ] T057 RED [US1/AC1] [US1/AC2] [US1/AC3] [US1/AC4] En `src/ui/features/register/RegisterForm.test.tsx` (con `registerStub` falso) probar: con datos válidos y casilla marcada, "Crear cuenta" llama una vez al caso de uso con los valores y luego invoca `onRegistered`; durante el envío el botón muestra "Creando cuenta…", queda deshabilitado con `aria-busy` y un segundo clic/Enter no genera otra llamada; Enter en cualquier campo envía el formulario. Ver fallar
- [ ] T058 GREEN (T057) Crear `src/ui/features/register/useRegisterForm.ts` (guarda de envío en curso, como `useLoginForm`), `RegisterForm.tsx` y `RegisterForm.module.css` reutilizando `TextField`, `PasswordField`, `Checkbox`, `Button`; atributos `autoComplete` según contracts/ui-register.md
- [ ] T059 RED [US2/AC1] [US2/AC2] [US2/AC3] [US2/AC4] [US2/AC5] [US2/AC6] [US2/AC7] Ampliar `RegisterForm.test.tsx`: enviar vacío muestra los 5 mensajes junto a su campo/casilla, **no** llama al caso de uso y enfoca el primer control con error en el orden de `REGISTRATION_FIELD_ORDER`; correo inválido se muestra al salir del campo; contraseña corta; confirmación distinta; casilla sin marcar; el mensaje desaparece al corregir; cada campo con error tiene `aria-invalid` y `aria-describedby` hacia su mensaje. Ver fallar
- [ ] T060 GREEN (T059) Conectar errores visibles, foco al primer error y asociaciones ARIA en `RegisterForm.tsx` / `useRegisterForm.ts`
- [ ] T061 RED [US2/AC8] [FR-022] [5.5] Ampliar `RegisterForm.test.tsx`: `rejected` muestra `role="alert"` con "No pudimos crear la cuenta. Revisa tus datos o inicia sesión.", ningún campo queda con `aria-invalid`, y todos los valores (incluidas las contraseñas) se conservan; `unavailable` muestra "Servicio de registro no disponible. Intenta más tarde."; si el caso de uso lanza una excepción inesperada la pantalla muestra el mensaje de servicio no disponible, sin texto técnico ni el contenido de la excepción; ninguna alerta contiene valores ingresados. Ver fallar
- [ ] T062 GREEN (T061) Implementar el manejo de `rejected`/`unavailable`/excepción en `useRegisterForm.ts` (nunca mostrar `error.message`) y añadir `REGISTER_REJECTED` y `REGISTER_UNAVAILABLE` a `src/domain/messages.ts`
- [ ] T063 [P] RED [US4/AC1] [US4/AC2] Crear `src/ui/features/register/RegisterForm.social.test.tsx`: "Google", "Apple" y el enlace "términos y condiciones" muestran un `role="status"` con "Próximamente", no llaman al caso de uso y conservan los datos ingresados. Ver fallar
- [ ] T064 GREEN (T063) Conectar el aviso "Próximamente" (`Alert` `info`) y `SocialButton`/`Divider` ("o regístrate con") en `RegisterForm.tsx`; añadir `COMING_SOON` a `messages.ts`
- [ ] T065 RED [US5/AC1] [US5/AC2] [US5/AC3] [US5/AC4] [US3/AC1] Ampliar `RegisterForm.test.tsx`: "Contraseña" y "Confirmar contraseña" ocultan por defecto y alternan **de forma independiente** ("Mostrar/Ocultar contraseña"); ambos controles se operan con teclado; el pie "¿Ya tienes cuenta? Inicia sesión" es un `link` con `href="/login"`. Ver fallar
- [ ] T066 GREEN (T065) Ajustar `RegisterForm.tsx` (dos `PasswordField` independientes; pie con `Link`)
- [ ] T067 [P] RED [US6/AC1] [FR-023] [FR-001] Crear `src/ui/features/register/RegisterScreen.test.tsx`: `h1` "Crea tu cuenta", subtítulo "Completa tus datos para comenzar", panel con "Comienza tu camino financiero." y su texto de apoyo, etiquetas y placeholders exactos del diseño (Nombre completo "Ej: Diego Martínez", Correo "tucorreo@ejemplo.com", contraseñas `••••••••`). Ver fallar
- [ ] T068 [P] RED [FR-021] [FR-020] [SC-005] Crear `src/ui/features/register/RegisterForm.a11y.test.tsx`: `expectNoA11yViolations` en los estados vacío, con errores, con alerta de rechazo y con "Próximamente"; el flujo válido **completo** y el flujo con errores corregidos se recorren solo con `user.tab()`, `user.keyboard()` (Enter/Espacio) y sin ratón; el orden de foco coincide con contracts/ui-register.md (§ Teclado). Ver fallar
- [ ] T069 GREEN (T067, T068) Crear `src/ui/features/register/RegisterScreen.tsx` (`AuthScreen` + `BrandPanel` con los textos de registro + `RegisterForm`) y completar `RegisterForm.module.css` con los tokens de `tokens.css`; corregir los hallazgos de axe — si el enlace "términos y condiciones" dentro del `label` falla, renderizarlo como hermano del `label` y asociarlo con `aria-describedby` (research.md R11)
- [ ] T070 REFACTOR Con 4C en verde: comparar `LoginForm.module.css` y `RegisterForm.module.css`; extraer a un módulo compartido solo los estilos idénticos (4.1) sin añadir abstracciones especulativas (4.2); `npm run lint` confirma que `ui/` no importa `@/infrastructure`

### 4D. Integración con `App` y raíz de composición

- [ ] T071 RED [US3/AC2] [US1/AC1] Actualizar `src/ui/features/login/LoginForm.test.tsx`: quitar "Regístrate" de los casos de "Función no disponible" (hoy líneas ~182 y ~221) y verificar que es un `link` con `href="/registro"`; con la prop `successNotice` muestra `role="status"` "¡Registro exitoso! Ya puedes iniciar sesión." y sin ella no lo muestra; las demás pruebas de 001 no cambian. Ver fallar
- [ ] T072 GREEN (T071) Modificar `src/ui/features/login/LoginForm.tsx`: "Regístrate" pasa a `Link` a `/registro` y se añade `successNotice?: boolean`; añadir `REGISTER_SUCCESS` a `messages.ts`
- [ ] T073 RED [US1/AC1] [US1/AC5] [US2/AC8] [US3/AC1] [US3/AC2] [FR-012] [FR-014] [FR-022] En `src/App.test.tsx` agregar pruebas de integración **sin mocks de dominio** (casos de uso reales + adaptadores en memoria con `delayMs: 0` mediante `src/composition.ts`): registrarse en `/registro` → llega a `/login` con el aviso → iniciar sesión con esa cuenta sin recargar (bienvenida con el nombre); entrar directo a `/login` o remontar la app no muestra el aviso; atrás/adelante entre pantallas muestra la pantalla correcta y sin aviso; "Inicia sesión" va a `/login` sin aviso y "Regístrate" a `/registro`; `/` y rutas desconocidas → `/login`; registrar el correo de una cuenta de demostración (también con mayúsculas y espacios) muestra la alerta genérica y no crea otra cuenta; con la configuración de cuentas inválida muestra "Servicio de registro no disponible. Intenta más tarde."; tras registrarse, la URL, `history.state`, `localStorage` y `sessionStorage` no contienen nombre, correo ni contraseña; `axe` sin violaciones en `/login` con aviso. Ver fallar
- [ ] T074 RED [FR-011] [Edge] Crear `src/composition.test.ts`: la fábrica de composición comparte **la misma instancia** del almacén entre login y registro; la espera por defecto es exactamente 1000 ms (temporizadores falsos); sin `VITE_DEMO_USERS` válida el registro responde `unavailable` y el login también. Ver fallar
- [ ] T075 GREEN (T073, T074) Crear `src/composition.ts` (fábrica exportable que cablea almacén, gateways, logger, reloj y casos de uso), modificar `src/App.tsx` (rutas con `useRoute`, `registrationNotice` en memoria que se activa solo al registrar y se limpia en cualquier otra navegación; data-model.md "Estado de aplicación") y `src/main.tsx` (usa la fábrica; sigue siendo la única raíz de composición, 2.5)
- [ ] T076 [P] Actualizar la documentación en el mismo cambio (8.3): `README.md` (rutas `/login` y `/registro`, alcance, fallback SPA para servidores estáticos), `specs/001-login-billetera/spec.md` (FR-016 y US5-1: "Regístrate" ya navega) y el escenario 10 de `specs/001-login-billetera/quickstart.md`

**Checkpoint**: flujo completo registro → `/login` → inicio de sesión funcionando; `npm test` verde.

---

## Phase 5: Verificación integral

**Purpose**: controles obligatorios de la Constitución 9.4 y evidencia de conformidad (9.5).

- [ ] T077 Cobertura (8.1, 9.4): ejecutar `npm run test:coverage`; las 4 métricas ≥ 80 % y **no inferiores a la línea base de T001**; `registration.ts` y `registerUser.ts` sin ramas sin cubrir
- [ ] T078 [P] Análisis estático (8.2, 9.4): `npm run lint`, `npm run format` (si falla, `npm run format:write` y revisar el diff) y `npm run typecheck` sin errores ni advertencias nuevas
- [ ] T079 [P] Seguridad (5.x, 7.x): `npm run scan:secrets`, `npm run audit:deps`, `npm run audit:licenses`; confirmar con `git diff package.json package-lock.json` que **no se añadió ninguna dependencia** (7.4)
- [ ] T080 [P] Auditoría de datos sensibles (5.4, 8.7): buscar con `grep` que no haya `console.` fuera de `ConsoleRegistrationEventLogger.ts`, ni `dangerouslySetInnerHTML`, ni `localStorage`/`sessionStorage`, ni la contraseña en ningún `log`, URL o mensaje; documentar el resultado en el PR
- [ ] T081 Trazabilidad (9.2): comprobar con `grep` que cada criterio US1/AC1–AC5, US2/AC1–AC8, US3/AC1–AC3, US4/AC1–AC2, US5/AC1–AC4 y US6/AC1–AC3, y cada FR-001…FR-025, aparece en al menos un `it('…')`; completar con pruebas lo que falte (US6/AC3 y SC-007 quedan cubiertos por T082)
- [ ] T082 Validación manual con `npm run dev` siguiendo los 18 escenarios de [quickstart.md](./quickstart.md): escritorio ≥ 960 px (dos paneles), móvil de 320 px (solo logo + formulario, sin scroll horizontal) [US6/AC1–AC3, FR-019]; comparar con el frame `04 · Registro` de Figma (nodo `31:2`) [SC-007]; recorrido solo con teclado [SC-005]; consola con un evento `{ type, at }` por intento y sin PII [FR-025]
- [ ] T083 Constitución 9.5/9.1: re-evaluar la matriz de conformidad de [plan.md](./plan.md) con el resultado real y registrar las desviaciones (5.4 contraseñas en memoria sin hash; 8.4/8.6 tokens de contraste; degradado 121.19° frente a 70.73°) para su aprobación **con fecha de vencimiento** antes de integrar
- [ ] T084 Cierre (4.4, 9.3): eliminar código muerto o sin referencias y archivos temporales, confirmar que `LoginScreen` ya no existe, y ejecutar `npm run verify` completo (lint, format, typecheck, test:coverage, build, audit:deps, audit:licenses, scan:secrets) con código de salida 0; abrir el PR con revisor distinto del autor y competencia en seguridad

**Checkpoint final**: `npm run verify` en verde y desviaciones registradas.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** (T001–T009): sin dependencias. T002–T008 son `[P]` entre sí.
- **Phase 2** (T010–T026): depende de T003 y T007. Secuencial: todo en `registration.ts`.
- **Phase 3** (T027–T035): depende de Phase 2, T004–T006 y T008. Secuencial.
- **Phase 4A** (T036–T044): depende de Phase 3 solo para el cableado final; T036–T037 solo
  necesitan los tipos de Phase 1.
- **Phase 4B** (T045–T054): no depende de 2–3 (solo de la línea base); puede avanzar en paralelo
  con 4A.
- **Phase 4C** (T055–T070): depende de Phase 2, Phase 3 (para el tipo `RegisterUser`) y 4B.
- **Phase 4D** (T071–T076): depende de 4A, 4B y 4C.
- **Phase 5** (T077–T084): depende de todo lo anterior; T078–T080 son `[P]` entre sí.

### Dentro de cada funcionalidad

`RED` (ver fallar) → `GREEN` (mínimo código) → `REFACTOR` (en verde). Nunca se escribe código
productivo sin una prueba roja previa que lo exija (1.1).

### Oportunidades de paralelismo

- T002–T008 (archivos distintos).
- En 4A: T038, T039 y T042 (RED) en paralelo; luego T040, T041 y T043 (GREEN) en paralelo.
- En 4B: los pares T045/T046, T047/T048, T049/T050 y T051/T052 son independientes entre sí
  (T048 requiere T046).
- En 4C: T063, T067 y T068 (archivos de prueba distintos).
- T076 (documentación) en paralelo con 4D tras T075.
- T078, T079 y T080.

### Ejemplo de ejecución paralela (4A)

```text
Tarea: "T038 RED authGatewayContract + migración de InMemoryAuthGateway.test.ts"
Tarea: "T039 RED registrationGatewayContract + InMemoryRegistrationGateway.test.ts"
Tarea: "T042 RED registrationEventLoggerContract + ConsoleRegistrationEventLogger.test.ts"
```

---

## Matriz de trazabilidad criterio → tareas (9.2)

| Historia | Criterios | Tareas RED |
|---|---|---|
| US1 Crear cuenta (P1) | AC1 / AC2 / AC3 / AC4 / AC5 | AC1: T020, T024, T029, T057, T071, T073 · AC2: T057 · AC3: T024, T029, T057 · AC4: T057 · AC5: T036, T038, T073 |
| US2 Datos inválidos (P1) | AC1–AC8 | AC1: T010, T012, T014, T016, T018, T020, T027, T055, T059 · AC2: T012, T027, T059 · AC3: T014, T027, T059 · AC4: T016, T027, T059 · AC5: T018, T027, T049, T059 · AC6: T055, T059 · AC7: T049, T059 · AC8: T031, T039, T061, T073 |
| US3 Ir a iniciar sesión (P2) | AC1 / AC2 / AC3 | AC1: T045, T065, T073 · AC2: T045, T071, T073 · AC3: T047 |
| US4 Google/Apple (P3) | AC1 / AC2 | T063 |
| US5 Mostrar contraseña (P3) | AC1–AC4 | T065 |
| US6 Escritorio y móvil (P2) | AC1 / AC2 / AC3 | AC1: T051, T053, T067, T082 · AC2: T053, T082 · AC3: T082 |
| FR-011, FR-014, FR-020/021, FR-022, FR-024, FR-025, SC-005 | — | T039, T074 · T033, T073 · T068 · T031, T061, T073 · T024, T033 · T033, T042 · T068 |

## Implementation Strategy

### MVP (US1 + US2, ambas P1)

Phases 1 → 2 → 3 → 4A → 4B (T045–T054) → 4C hasta T062 → 4D (T071–T075). Con eso un usuario crea
su cuenta, ve errores claros y llega a `/login` con el aviso. Validar con los escenarios 2–11 de
quickstart.md y detenerse a revisar.

### Entrega incremental

1. MVP anterior → demo.
2. + US3 y US6 (T063…T069 parcial: enlaces, layout y responsive) → demo.
3. + US4 y US5 (T063–T066) → demo.
4. Phase 5 completa antes de integrar (9.4).

## Notes

- `src/composition.ts` no figura en el árbol de plan.md: se añade para poder probar el cableado
  real (plan.md, *Estrategia de pruebas*: "fábrica de composición exportable").
- Total: 84 tareas (Phase 1: 9, Phase 2: 17, Phase 3: 9, Phase 4: 41, Phase 5: 8).
- Ninguna tarea añade dependencias; si alguna lo requiriera, DEBE justificarse antes (7.4).
- Commit tras cada par RED→GREEN; nunca integrar con una prueba roja, omitida o dependiente del
  orden (1.4).
