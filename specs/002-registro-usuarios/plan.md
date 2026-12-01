# Implementation Plan: Pantalla de Registro de Usuarios de KynWallet

**Branch**: `002-registro-usuarios` (rama de trabajo `feature/register-customers`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuarios/spec.md` (clarificada el
2026-12-01, 5 aclaraciones)

## Summary

Pantalla de registro de KynWallet, solo cliente, fiel al diseño de Figma `04 · Registro` (nodo
`31:2`). Permite crear una cuenta con nombre completo, correo, contraseña, confirmación y
aceptación de términos; valida en el límite (dominio) con mensajes junto a cada campo; ante un
correo ya registrado muestra un mensaje genérico que no revela su existencia; asigna el rol fijo
"Cliente"; registra un evento estructurado sin datos personales por intento; y redirige a
`/login` con un aviso de registro exitoso, donde la cuenta recién creada ya puede iniciar sesión.
Se añade un enrutamiento mínimo (`/login`, `/registro`) sin dependencias nuevas.

Enfoque técnico: se extiende la Clean Architecture ya existente. Dominio puro (`Account`,
`RegistrationData`, validación, creación de la cuenta), un caso de uso `registerUser` con dos
puertos nuevos (`RegistrationGateway`, `RegistrationEventLogger`), adaptadores en memoria
(almacén compartido con el login) y una capa de UI que reutiliza los componentes existentes.
Todo se desarrolla con TDD (Rojo → Verde → Refactorizar) y pruebas unitarias, de integración y
de contrato.

## Technical Context

Los valores provienen del repositorio (ver [research.md](./research.md) R1): el pedido dejó
`[indica tu stack…]` y `[menciona módulos…]` sin completar, y no existe ARD.

**Language/Version**: TypeScript 5.9.3 (`strict`); Node.js ≥ 20 (`engines`; desarrollo con 26.14.0)

**Primary Dependencies** (sin cambios; versiones bloqueadas en `package-lock.json`): React 19.3.0,
React DOM 19.3.0, Vite 8.3.4, `@vitejs/plugin-react` 6.1.2, `@fontsource-variable/inter` 5.3.0.
**No se añade ninguna dependencia** (Constitución 7.4; ver R2 de research).

**Storage**: N/A. Cuentas en memoria durante la sesión (sin persistencia, sin `localStorage`)

**Testing**: Vitest 5.0.4, React Testing Library 16.3.3, `@testing-library/user-event` 14.6.8,
jsdom 30.1.2, `axe-core` 4.14.0 (helper `src/test/a11y.ts`), `@vitest/coverage-v8`; umbral de
cobertura 80 % (líneas, ramas, funciones, sentencias)

**Calidad**: ESLint 9.39.5 (`typescript-eslint` strict, `jsx-a11y`, `react-hooks`, reglas
`no-restricted-imports` por capa, `no-console`), Prettier 3.9.10, secretlint 13.0.7

**Target Platform**: navegadores modernos (dos últimas versiones de Chrome, Firefox, Safari y
Edge), de 320 px a escritorio

**Project Type**: SPA solo frontend (mismo proyecto que 001; sin backend)

**Performance Goals**: registro con datos válidos visible en `/login` en ≤ 2 s (SC-002) con una
espera simulada de exactamente 1000 ms (FR-011)

**Constraints**: sin backend ni APIs externas; WCAG 2.1 AA; sin secretos versionados; sin
scroll horizontal desde 320 px; ninguna contraseña en logs, URL ni almacenamiento del navegador

**Scale/Scope**: 1 pantalla nueva + 2 rutas; 1 caso de uso, 2 puertos nuevos, 4 adaptadores
(1 nuevo almacén, 1 nuevo gateway, 1 logger, 1 refactor del gateway de login)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Matriz de verificación de conformidad (Cláusula 9.5)

Estados: ✅ cumple · ⚠️ cumple con desviación justificada (ver *Complexity Tracking*) · N/A no aplica.

| Cláusula | Exigencia | Cumplimiento en el diseño | Evidencia / verificación | Estado |
|---|---|---|---|---|
| **1.1** | Prueba que falla antes del código | Fases ordenadas Rojo → Verde por capa (ver *Estrategia de pruebas*); cada tarea abre con su prueba | Historial de commits (prueba antes que código) y revisión 9.3 | ✅ |
| **1.2** | Ciclo Rojo-Verde-Refactor; refactor sin cambiar comportamiento | El refactor de `InMemoryAuthGateway`, `Checkbox`, `BrandPanel` y `LoginScreen` se hace en verde con sus pruebas existentes sin modificar expectativas | `npm test` verde antes y después de cada refactor | ✅ |
| **1.3** | Defecto corregido ⇒ prueba que lo reproduce | Aplica a defectos futuros; este plan no corrige defectos | — | N/A |
| **1.4** | Sin código con pruebas fallidas, deshabilitadas u orden-dependientes | Pruebas independientes (estado reiniciado por prueba, almacén nuevo por prueba); sin `skip`/`only` | `verify` + revisión | ✅ |
| **2.1** | Una responsabilidad por módulo | Validación, creación de cuenta, caso de uso, almacén, gateway, logger, enrutador y reducer son módulos distintos | Estructura del código | ✅ |
| **2.2** | Abierto/cerrado | Nuevos puertos y adaptadores añadidos sin modificar el caso de uso `authenticate`; `Checkbox` y `BrandPanel` se extienden por props opcionales | Pruebas de 001 sin cambios | ✅ |
| **2.3** | Sustituibilidad (Liskov) | Cualquier `RegistrationGateway` pasa la suite de contrato G1–G6 | Prueba de contrato compartida | ✅ |
| **2.4** | Interfaces específicas | `AuthGateway` y `RegistrationGateway` separados; `RegistrationEventLogger` de un solo método | Contratos | ✅ |
| **2.5** | Dependencias inyectadas | `createRegisterUser({ gateway, logger, now })`; el único lugar que instancia adaptadores es `main.tsx` | Revisión + regla ESLint de capas | ✅ |
| **3.1** | Capas dominio / aplicación / adaptadores / infraestructura | Mismas carpetas que 001: `domain`, `application`, `infrastructure`, `ui` | Estructura | ✅ |
| **3.2** | Dependencias hacia el dominio; dominio sin frameworks | `domain/registration.ts` y `domain/account.ts` sin imports externos; la regla del nombre usa solo `RegExp` nativo | ESLint `no-restricted-imports` | ✅ |
| **3.3** | Reglas de negocio fuera de presentación | Reglas de validación y rol en dominio; la UI solo las invoca | Pruebas de dominio; sin reglas en componentes | ✅ |
| **3.4** | Contratos explícitos entre capas | Puertos y DTO en [contracts/registration-gateway.md](./contracts/registration-gateway.md) | Contratos + pruebas de contrato | ✅ |
| **3.5** | Verificación automatizada de dependencias | Se mantiene la regla `no-restricted-imports` por capa; se añade la excepción acotada de `no-console` al logger | `npm run lint` | ✅ |
| **4.1** | Única fuente por regla | Reglas en `domain/registration.ts` reutilizando `validation.ts`; textos en `messages.ts`; tokens en `tokens.css` | Revisión DRY | ✅ |
| **4.2** | Solución más simple; complejidad justificada | Enrutador propio de ~40 líneas en vez de librería; sin estado global ni librería de formularios | R2 de research | ✅ |
| **4.3** | Nada sin requisito aprobado | El rol es solo un atributo (sin autorización); sin hash, sin recuperación, sin OAuth | Spec + aclaraciones | ✅ |
| **4.4** | Sin código muerto | Se elimina `LoginScreen` tras migrar al layout común; sin código comentado | Revisión + `eslint` | ✅ |
| **5.1** | Validación de entradas en el límite, listas de permitidos, salida codificada | `validateRegistration` (tipo, formato, longitud, rango; lista de permitidos del nombre), repetida en `registerUser`; React codifica la salida; el rol no es una entrada | Pruebas U1, U6 y de dominio | ✅ |
| **5.2** | Autenticación estándar y mínimo privilegio | Rol fijo "Cliente" asignado por el sistema; el formulario no puede definir privilegios (FR-024) | Prueba U6 | ✅ |
| **5.3** | Sin secretos en el código ni en archivos versionados | Sin credenciales nuevas; `VITE_DEMO_USERS` sigue en `.env.local`; las cuentas registradas no se escriben en disco | `secretlint` | ✅ |
| **5.4** | Datos sensibles cifrados, minimizados y no expuestos | Minimización: solo nombre, correo y contraseña en memoria; ninguno en logs, URL ni mensajes. Sin cifrado ni hash porque no hay reposo ni tránsito | Pruebas U8, L2–L3 | ⚠️ (R10) |
| **5.5** | Errores explícitos; sin detalles internos; eventos de seguridad estructurados | `registerUser` nunca rechaza; mensajes genéricos; `rejected` sin causa; evento estructurado por intento (FR-025) | Pruebas U3–U5, U8, L1–L3 | ✅ |
| **5.6** | Análisis de secretos y estático antes de integrar | `scan:secrets` y `lint` forman parte de `verify` | `npm run verify` | ✅ |
| **6.1–6.5** | Conformidad con BRD y ARD | No existen BRD ni ARD para esta funcionalidad (supuesto de la spec); el plan referencia la spec y la Constitución. Si aparecen, se revisa el plan | Spec, *Assumptions* | N/A |
| **7.1** | Licencia compatible, mantenimiento activo, sin vulnerabilidades altas | Sin dependencias nuevas; las existentes ya pasan `audit:deps` y `audit:licenses` | `npm run audit:deps`, `audit:licenses` | ✅ |
| **7.2** | Versiones fijadas o acotadas con archivo de bloqueo | `package.json` acota con `^` y `package-lock.json` bloquea; sin cambios | Lockfile versionado | ✅ |
| **7.3** | Análisis automático de vulnerabilidades y licencias | Scripts `audit:*` dentro de `verify` | `npm run verify` | ✅ |
| **7.4** | Nueva dependencia justificada frente a alternativas | Ninguna dependencia nueva; `react-router` evaluado y rechazado (R2) | research.md R2 | ✅ |
| **7.5** | Sin dependencias sin uso u obsoletas | Sin cambios en dependencias | `npm ls` | ✅ |
| **8.1** | Pruebas unitarias, de integración y de contrato; cobertura ≥ umbral sin disminuir la global | Ver *Estrategia de pruebas*; umbral 80 % en `vite.config.ts` | `npm run test:coverage` | ✅ |
| **8.2** | Guías de estilo, formateadores y análisis estático sin errores | ESLint + Prettier + `tsc --noEmit` | `npm run lint`, `format`, `typecheck` | ✅ |
| **8.3** | Documentación actualizada en el mismo cambio | README (ruta `/registro`, ejecución), contratos, quickstart; se actualiza 001/spec.md (FR-016 y US5: "Regístrate" ya navega) | Revisión de PR | ✅ |
| **8.4** | Accesibilidad WCAG 2.1 AA verificada | `axe-core` en todos los estados de la pantalla; etiquetas, `aria-describedby`, `role="alert"/"status"`, foco al primer error; contraste por tokens | Pruebas a11y + SC-006 | ⚠️ (R12) |
| **8.5** | Reutilizar componentes antes de crear | Se reutilizan 7 componentes y el layout (R11); solo se crea `Link` | research.md R11 | ✅ |
| **8.6** | Sistema de diseño y tokens corporativos | Tokens de `tokens.css` (variables de Figma + derivados de contraste); el degradado del frame (70.73°) se sustituye por `--brand-gradient` | R12 | ⚠️ pendiente de aprobación del responsable de diseño |
| **8.7** | Logs estructurados sin datos sensibles | `RegistrationEventLogger` con evento `{ type, at }` | Pruebas L1–L3 | ✅ |
| **9.1** | Excepciones temporales, aprobadas y con vencimiento | Las desviaciones de *Complexity Tracking* requieren aprobación y fecha de revisión antes de integrar | Complexity Tracking | ⚠️ |
| **9.2** | Trazabilidad requisito ↔ arquitectura ↔ implementación ↔ pruebas | Pruebas nombradas con el ID del escenario o requisito (`US2-3`, `FR-010`, `U3`, `G2`); la matriz FR → prueba de este plan; cada tarea referencia FR/US | Matriz de trazabilidad | ✅ |
| **9.3** | Revisión de código por un revisor distinto | PR desde `feature/register-customers`; revisor con competencia en seguridad por 5.x | PR | ✅ (proceso) |
| **9.4** | Controles automatizados que bloquean la integración | `npm run verify` (lint, formato, tipos, pruebas con cobertura, build, auditoría de dependencias y licencias, secretos) | CI/`verify` | ✅ |
| **9.5** | Verificación explícita en el plan | Esta matriz | Este documento | ✅ |
| **9.6–9.8** | Enmiendas, versionado y revisión periódica de la constitución | Sin enmiendas propuestas por esta funcionalidad | — | N/A |

**Resultado del gate (pre-Phase 0)**: APROBADO. Hay cuatro desviaciones justificadas, ninguna
bloqueante, y ninguna violación sin justificar. **Re-check post-diseño (Phase 1)**: data-model,
contratos y quickstart confirman las mismas conclusiones; no se introdujeron dependencias, capas
ni dependencias entre capas fuera de la regla.

## Estrategia de pruebas (TDD)

Cada fase empieza con pruebas que fallan (Rojo), se implementa lo mínimo (Verde) y se refactoriza
sin cambiar el comportamiento. Las pruebas viven junto al código (`*.test.ts(x)`) y su nombre
empieza con el ID de trazabilidad.

| Nivel | Qué verifica | Herramientas | Archivos principales |
|---|---|---|---|
| **Unitarias** | Reglas puras y piezas aisladas: `validateRegistration` (cada regla y mensaje, límites 2/100/254/8/128, lista de permitidos del nombre, coincidencia), `createCustomerAccount` (rol fijo, normalización, propiedades extra ignoradas), `registerUser` con gateway y logger falsos (U1–U8), `InMemoryAccountStore`, `ConsoleRegistrationEventLogger`, `registerReducer`, `useRoute`/`navigate` | Vitest, temporizadores falsos | `domain/*.test.ts`, `application/registerUser.test.ts`, `infrastructure/*.test.ts`, `ui/features/register/registerReducer.test.ts`, `ui/routing/*.test.ts` |
| **Contrato** | Cualquier adaptador cumple el puerto: suite `registrationGatewayContract` (G1–G6) sobre `InMemoryRegistrationGateway`; suite C1–C6 de 001 sobre `InMemoryAuthGateway` refactorizado (+ FR-013); contrato del logger (L1–L3); contrato de la UI de [ui-register.md](./contracts/ui-register.md) (roles, mensajes, orden de foco) | Vitest | `src/test/contracts/*.ts` compartidas por los tests de infraestructura |
| **Integración** | Componentes + caso de uso real + adaptadores en memoria, sin mocks de dominio: `RegisterForm`/`RegisterScreen` (US1–US6), `App` con enrutamiento (registro → `/login` con aviso → iniciar sesión con la cuenta nueva; atrás/adelante; recarga; entrada directa a `/login`), accesibilidad con `axe-core`, SC-005 (flujo completo solo con teclado), responsive por clase (panel de marca) | Testing Library, `user-event`, `axe-core`, jsdom con `history` real | `ui/features/register/*.test.tsx`, `App.test.tsx` |

Reglas de las pruebas:

- Sin dependencia de orden: cada prueba crea su almacén, gateway y reloj; `history` y temporizadores
  se restauran en `afterEach`.
- La espera de 1000 ms se prueba con temporizadores falsos (FR-011) y se inyecta como `delayMs: 0`
  en el resto.
- Una prueba de composición recorre `main.tsx`-equivalente (fábrica de composición exportable) para
  verificar el cableado real: misma instancia del almacén en login y registro.
- Las pruebas de seguridad verifican por propiedad que ningún evento/log/mensaje contiene los
  valores de nombre, correo o contraseña ingresados (U8, L3, FR-014).

### Orden TDD de implementación

| Fase | Rojo (pruebas primero) | Verde / refactor |
|---|---|---|
| 0 | Contrato C1–C6 sobre el gateway con el almacén (fallan por constructor) | `InMemoryAccountStore` + refactor de `InMemoryAuthGateway`; pruebas 001 verdes sin cambiar expectativas |
| 1 | `validateRegistration`, `createCustomerAccount` | `domain/account.ts`, `domain/registration.ts`, mensajes |
| 2 | `registerUser` (U1–U8) con fakes | `application/registerUser.ts`, puertos |
| 3 | Contrato G1–G6, L1–L3 | `InMemoryRegistrationGateway`, `ConsoleRegistrationEventLogger` |
| 4 | `useRoute`, `navigate`, `Link` | `ui/routing/` |
| 5 | `Checkbox` (`error`, `ref`, `ReactNode`), `BrandPanel` (props), `AuthScreen`, `Link` | Refactor del layout; `LoginScreen` migra al layout común |
| 6 | `registerReducer`, `RegisterForm`, `RegisterScreen` (US1–US6, SC-005, axe) | `ui/features/register/*` |
| 7 | `App` (rutas, aviso, atrás/adelante) y `LoginForm` ("Regístrate" navega; aviso de éxito) | `App.tsx`, `LoginForm.tsx` |
| 8 | Prueba de composición | `main.tsx`, README, `verify` completo |

### Matriz de trazabilidad requisito → prueba (resumen)

| Requisito | Verificado por |
|---|---|
| FR-001, FR-023, SC-007 | `RegisterScreen` (textos del panel y del formulario), `BrandPanel` con props |
| FR-002–FR-007 | `registration.test.ts` (reglas), `RegisterForm.test.tsx` (US2-1…US2-7) |
| FR-008, FR-009 | `registerReducer.test.ts`, `RegisterForm.test.tsx` (visibilidad y foco) |
| FR-010 | U3, G2, US2-8 (mensaje genérico, sin campo marcado, sin revelar) |
| FR-011 | Contrato G6 + prueba con temporizadores falsos, estado de carga (US1-2) |
| FR-012, FR-017, FR-018 | `App.test.tsx` (flujo, aviso, enlaces, atrás/adelante, recarga) |
| FR-013 | Contrato C1 + prueba de integración "registrarse e iniciar sesión" (US1-5) |
| FR-014, FR-025 | U8, L2–L3, pruebas de propiedad sobre URL, historial y almacenamiento |
| FR-015, FR-020, FR-021 | `PasswordField` (existente), SC-005, `axe` |
| FR-016 | US4-1/US4-2 |
| FR-019, SC-007 | Clases responsivas del layout + revisión visual manual (quickstart) |
| FR-022 | U5, G4, caso "servicio no disponible" (valores conservados) |
| FR-024 | U6 |

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuarios/
├── plan.md              # Este archivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── registration-gateway.md  # Puertos, caso de uso y suites de contrato
│   └── ui-register.md           # Rutas y contrato observable de la UI
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks) — no se crea aquí
```

### Source Code (repository root)

```text
src/
├── main.tsx                         # (mod) compone store, gateways, logger y casos de uso
├── App.tsx                          # (mod) rutas /login y /registro; aviso de registro
├── domain/
│   ├── account.ts                   # (nuevo) UserRole, Account
│   ├── registration.ts              # (nuevo) RegistrationData, validateRegistration, createCustomerAccount
│   ├── messages.ts                  # (mod) textos de registro
│   ├── auth.ts, validation.ts       # (sin cambios; validation.ts se reutiliza)
├── application/
│   ├── ports/
│   │   ├── AuthGateway.ts           # (sin cambios)
│   │   ├── RegistrationGateway.ts   # (nuevo)
│   │   └── RegistrationEventLogger.ts # (nuevo)
│   ├── authenticate.ts              # (sin cambios)
│   └── registerUser.ts              # (nuevo) caso de uso
├── infrastructure/
│   ├── InMemoryAccountStore.ts      # (nuevo)
│   ├── InMemoryAuthGateway.ts       # (mod) recibe el almacén
│   ├── InMemoryRegistrationGateway.ts # (nuevo)
│   ├── ConsoleRegistrationEventLogger.ts # (nuevo)
│   └── loadDemoAccounts.ts          # (sin cambios)
├── ui/
│   ├── routing/                     # (nuevo) useRoute, navigate, Link, rutas
│   ├── components/
│   │   ├── Checkbox/                # (mod, retrocompatible) label ReactNode, error, ref
│   │   ├── Link/                    # (nuevo) <a> con estilos del botón "link"
│   │   └── …                        # TextField, PasswordField, Button, SocialButton, Divider, Alert: sin cambios
│   ├── layout/
│   │   ├── AuthScreen/              # (nuevo; sustituye a features/login/LoginScreen) panel de marca + formulario
│   │   └── BrandPanel/              # (mod) title y subtitle por props
│   └── features/
│       ├── login/                   # (mod) LoginForm: enlace "Regístrate" y aviso de éxito
│       └── register/                # (nuevo)
│           ├── RegisterScreen.tsx
│           ├── RegisterForm.tsx
│           ├── registerReducer.ts
│           └── useRegisterForm.ts
└── test/
    ├── contracts/                   # (nuevo) registrationGatewayContract, authGatewayContract, loggerContract
    ├── registerStub.ts              # (nuevo) caso de uso falso controlable
    └── …                            # setup, a11y, fixtures, authStub: sin cambios
eslint.config.js                     # (mod) excepción acotada de no-console al logger
README.md                            # (mod) ruta /registro y alcance
```

**Structure Decision**: se mantiene el proyecto único de 001 con la misma separación por carpetas.
No se crean paquetes ni carpetas de nivel superior (KISS). Las pruebas siguen junto al código;
las suites de contrato compartidas viven en `src/test/contracts/`.

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa más simple rechazada porque |
|---|---|---|
| **5.4**: contraseñas de cuentas registradas en memoria, sin hash ni cifrado | No hay persistencia ni transporte; el hash asíncrono sin backend sería teatro de seguridad y complejidad (4.2). Las contraseñas de demostración ya son texto plano por configuración. **Requiere aprobación (9.1) con fecha de revisión: al incorporar un backend** | Hash con `crypto.subtle` (PBKDF2): más código, pruebas asíncronas y falsa garantía sin un servidor que lo verifique |
| **8.4/8.6**: uso de tokens derivados (`--brand-700`, `--neutral-600`, `--neutral-border`) en lugar de los colores exactos de Figma para botón, enlaces, placeholder y bordes | WCAG AA es obligatorio (8.4) y los colores del frame no alcanzan 4.5:1 / 3:1. Heredado de 001, **pendiente de aprobación del responsable de diseño** | Reproducir `#FF6B3D`/`#EF5226`/`#A9ABC2` exactos incumple 8.4 |
| **8.6**: degradado del panel de marca con el token `--brand-gradient` (121.19°) en lugar de 70.73° del frame de registro | Coherencia entre las pantallas de login y registro con un único token; diferencia visual menor. **Confirmar con diseño** | Un segundo degradado duplicaría la fuente (4.1) |
| **Refactor** de `InMemoryAuthGateway` (constructor) y de `LoginScreen` → `AuthScreen` | Sin almacén compartido la cuenta nueva no podría iniciar sesión (FR-013); sin layout común se duplicaría la composición de dos paneles (4.1, 8.5) | Duplicar el gateway o el layout |
| **Evento `account-exists` distingue la causa** internamente mientras la UI no la ve | FR-025 exige registrar el rechazo por cuenta existente; la aclaración 1 prohíbe mostrarlo al usuario | Registrar solo "rechazado" pierde la trazabilidad exigida por la spec |

## Implementation Notes

- El pedido pidió una matriz de conformidad y contratos explícitos: están en este plan y en
  [contracts/](./contracts/). El pedido pidió reutilizar "módulos corporativos": el repositorio no
  contiene módulos corporativos externos, por lo que se reutilizan los de `src/` (R11).
- Un `Link` (`<a>`) sustituye al botón con estilo de enlace para navegar; los botones `link`
  existentes se conservan para acciones que no navegan.
- Servidores estáticos reales deben devolver `index.html` para `/login` y `/registro` (R2); Vite
  ya lo hace en `dev` y `preview`.
- 001: tras esta funcionalidad, "Regístrate" deja de mostrar "Función no disponible…" (FR-018 de
  esta spec). Actualizar `001-login-billetera/spec.md` (FR-016, US5-1) y la prueba
  correspondiente de `LoginForm`.

## Deferred from Clarification

- Valor exacto del punto de corte móvil: se hereda el de `LoginScreen` (960 px / 480 px); es una
  decisión de implementación, no un requisito.
- Formato del registro estructurado (campos adicionales como `level`): fuera de alcance; la spec
  exige solo `type` y marca de tiempo.
