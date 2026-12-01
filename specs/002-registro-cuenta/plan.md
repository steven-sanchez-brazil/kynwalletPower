# Implementation Plan: Pantalla de Registro de KynWallet

**Branch**: `feature/registro-sandra-huamanlazo` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-cuenta/spec.md`

## Summary

Pantalla de registro solo-cliente en `/registro`, fiel al frame `04 · Registro`
([docs/figma/04-registro.md](../../docs/figma/04-registro.md), sin volver a consultar Figma).
El formulario pide nombre completo, correo, contraseña, confirmación y aceptación de términos;
valida en el cliente con reglas del dominio que comparte con el login; simula la creación de la
cuenta (1 s) y, si sale bien, navega a `/login` con un aviso de éxito de un solo uso y el correo
precargado. La cuenta queda en un almacén en memoria compartido con el login, así que se puede
iniciar sesión con ella hasta recargar la página; un correo ya existente se rechaza con un
mensaje que no confirma su existencia.

Se mantiene el stack y la arquitectura de la feature 001. Las piezas nuevas son:

- **Dominio**: `validateRegistration` (reutiliza las reglas de correo y contraseña) y sus tipos.
- **Aplicación**: el caso de uso `registerAccount` y el puerto `RegistrationGateway`.
- **Infraestructura**: el almacén `InMemoryAccountStore`, que comparten el gateway de
  autenticación (ya existente) y el nuevo de registro.
- **UI**: la pantalla de registro, un router propio de unas 40 líneas sobre la History API (sin
  dependencias nuevas) y ampliaciones puntuales de `Checkbox`, `Button`, `PasswordField`,
  `SocialButton`, `Alert` y `BrandPanel`.

La feature 001 cambia en tres puntos:

- "Regístrate" pasa a ser un enlace a `/registro`.
- El login acepta las cuentas creadas en la sesión.
- El login muestra el aviso de éxito con el correo precargado.

## Technical Context

**Language/Version**: TypeScript 5.9 (`strict`), Node.js ≥ 20 para herramientas

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter`. **Sin dependencias
nuevas** (research R1)

**Storage**: N/A. Las cuentas creadas viven en memoria hasta recargar (FR-014); nada en
`localStorage`, `sessionStorage`, `history.state` ni la URL (FR-015)

**Testing**: Vitest 5, React Testing Library, `user-event`, jsdom, `axe-core` (helper
`src/test/a11y.ts`), `@vitest/coverage-v8` con umbral del 80 %

**Target Platform**: navegadores modernos (las dos últimas versiones de Chrome, Firefox, Safari
y Edge), de 320 px a escritorio

**Project Type**: aplicación web de página única (SPA), solo frontend

**Performance Goals**: resultado del envío en ≤ 2 s (SC-002) con una espera simulada de 1 s

**Constraints**: sin backend; WCAG 2.1 AA en todos los estados; sin credenciales en archivos
versionados; sin scroll horizontal desde 320 px; el servidor de hosting debe devolver
`index.html` para `/login` y `/registro` (research R1)

**Scale/Scope**: 2 rutas, 1 pantalla nueva y 3 archivos nuevos de lógica (dominio, caso de uso
y almacén); unos 7 componentes existentes ampliados

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Cada historia empieza con pruebas que fallan, en este orden: dominio (`validateRegistration`) → caso de uso → almacén y gateways → reducer → componentes → `App` (rutas). Los cambios a la 001 empiezan modificando sus pruebas (por ejemplo, la de "Regístrate") | ✅ |
| II. SOLID | Puertos separados por cliente: `AuthGateway` y `RegistrationGateway` (ISP). El almacén, el gateway de autenticación y el de registro son clases distintas (SRP). Los componentes se amplían con props opcionales sin romper a sus usuarios (OCP). Todo se inyecta desde `main.tsx` (DIP) | ✅ |
| III. Clean Architecture | Reglas de registro en `domain/`; caso de uso en `application/`; almacén en `infrastructure/`; router y pantalla en `ui/`. Las reglas ESLint `no-restricted-imports` existentes cubren los archivos nuevos sin cambios | ✅ |
| IV. DRY/KISS/YAGNI | Correo y contraseña reutilizan las mismas funciones del login (FR-011); el layout de dos paneles se extrae y lo comparten ambas pantallas; router propio en vez de una librería (R1); sin librería de formularios ni estado global | ✅ |
| V. Seguridad | Validación en el límite (dominio y gateway); el correo duplicado da un mensaje no confirmatorio (FR-014a); las contraseñas nunca van a la URL, a los registros, a `history.state` ni al almacenamiento; el aviso de éxito solo lleva el correo y vive en memoria (R4) | ✅ |
| VI. BRD/ARD | No existen (supuesto de la spec) | ✅ N/A |
| 7. Dependencias | Ninguna nueva | ✅ |
| 8.1 Pruebas | Unitarias (dominio, caso de uso, almacén, gateways, reducer y router) e integración (formulario y `App` con navegación); cobertura ≥ 80 % | ✅ |
| 8.4 Accesibilidad AA | Formulario: contrato de UI con roles, etiquetas, foco tras navegar, estados anunciados y auditoría axe por estado (SC-005). Panel de marca (registro y login): texto blanco por debajo de AA sobre el degradado del frame, cubierto por la excepción temporal EXC-001 | ⚠️ excepción EXC-001 (9.1) |
| 8.5 Reutilización | Se reutilizan los 8 componentes pedidos; solo se amplían donde hace falta (R6) | ✅ |
| 8.6 Sistema de diseño | Tokens de la 001 más las mismas sustituciones accesibles. El degradado del panel es el exacto del frame, con el token nuevo `--brand-gradient-register` (research R12). `BrandPanel` gana las props `gradient` y `mobile` (ver Complexity Tracking) | ✅ fiel al frame |
| 9.2 Trazabilidad | Pruebas con el ID del escenario o requisito (`US2-4`, `FR-014a`, `C3`) | ✅ |

**Resultado del gate**: APROBADO CON EXCEPCIÓN. El degradado exacto del frame deja el texto
blanco del panel de marca por debajo del contraste AA (8.4; research R12). La desviación queda
cubierta por la excepción temporal EXC-001 (ver [Excepciones](#excepciones-constitución-91)), que
también incluye el panel del login. El formulario cumple AA sin excepciones.

**Re-check post-diseño (Phase 1)**: el data-model, los contratos y el quickstart no agregan
capas ni dependencias. Se confirma la ampliación del almacén, que obliga a cambiar el
constructor de `InMemoryAuthGateway` (contrato C1–C6 intacto). Sigue APROBADO.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-cuenta/
├── plan.md                       # Este archivo
├── research.md                   # Phase 0
├── data-model.md                 # Phase 1
├── quickstart.md                 # Phase 1
├── contracts/
│   ├── registration-gateway.md   # Puerto de registro y almacén compartido
│   ├── routing.md                # Rutas, navegación y aviso de éxito
│   └── ui-register.md            # Contrato observable de la UI (y cambios en ui-login)
├── checklists/
│   └── requirements.md
└── tasks.md                      # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── main.tsx                         # MOD: crea InMemoryAccountStore y ambos casos de uso
├── App.tsx                          # MOD: elige pantalla por ruta, guarda el aviso de éxito
├── domain/
│   ├── auth.ts                      # sin cambios (DemoAccount sigue siendo la forma de cuenta)
│   ├── registration.ts              # NUEVO: RegistrationData, NewAccount, RegistrationResult
│   ├── validation.ts                # MOD: exporta validateEmail/validatePassword, agrega
│   │                                #      validateFullName, FULL_NAME_MAX_LENGTH
│   ├── registrationValidation.ts    # NUEVO: validateRegistration
│   └── messages.ts                  # MOD: mensajes de registro, COMING_SOON, REGISTER_SUCCESS
├── application/
│   ├── ports/AuthGateway.ts         # sin cambios
│   ├── ports/RegistrationGateway.ts # NUEVO
│   ├── authenticate.ts              # sin cambios
│   └── registerAccount.ts           # NUEVO: caso de uso
├── infrastructure/
│   ├── InMemoryAccountStore.ts      # NUEVO: cuentas demo + cuentas de la sesión
│   ├── InMemoryAuthGateway.ts       # MOD: lee del almacén en lugar de un arreglo
│   ├── InMemoryRegistrationGateway.ts # NUEVO
│   └── loadDemoAccounts.ts          # MOD: usa FULL_NAME_MAX_LENGTH del dominio (DRY)
├── ui/
│   ├── routing/                     # NUEVO (research R1)
│   │   ├── router.ts                # ROUTES, resolveRoute, navigate, useRoute
│   │   └── Link.tsx                 # <a href> que navega sin recargar
│   ├── styles/tokens.css            # MOD: --brand-gradient-register, --success-600, --success-50
│   ├── components/
│   │   ├── Alert/                   # MOD: tono 'success'
│   │   ├── Button/                  # MOD: indicador de carga animado
│   │   ├── Checkbox/                # MOD: label ReactNode, error, ref, disabled
│   │   ├── PasswordField/           # MOD: desactiva su control si el campo está deshabilitado
│   │   ├── SocialButton/            # MOD: acepta disabled
│   │   ├── TextField/               # MOD (solo CSS): estado deshabilitado
│   │   └── Divider/                 # sin cambios
│   ├── layout/
│   │   ├── AuthLayout/              # NUEVO: extraído de LoginScreen (dos paneles)
│   │   └── BrandPanel/              # MOD: props title, subtitle, gradient ('login' | 'register')
│   │                                #      y mobile ('logo' | 'hidden')
│   ├── features/login/
│   │   ├── LoginScreen.tsx          # MOD: usa AuthLayout; recibe el aviso de éxito
│   │   ├── LoginForm.tsx            # MOD: initialEmail, successMessage, Link "Regístrate"
│   │   └── loginReducer.ts          # MOD: estado inicial con correo precargado
│   └── features/register/           # NUEVO
│       ├── RegisterScreen.tsx
│       ├── RegisterForm.tsx
│       ├── registerReducer.ts
│       └── useRegisterForm.ts
└── test/
    ├── registerStub.ts              # NUEVO: caso de uso de registro falso
    └── fixtures.ts                  # MOD: datos de registro válidos de ejemplo
```

**Structure Decision**: se mantiene el proyecto único de frontend con capas por carpeta y las
pruebas junto al código (`*.test.ts(x)`), igual que en la 001. Las carpetas nuevas son
`ui/routing/`, `ui/features/register/` y `ui/layout/AuthLayout/`.

## Cambios en la feature 001

| Cambio | Archivos | Pruebas de la 001 afectadas |
|---|---|---|
| "Regístrate" pasa a ser un enlace a `/registro` (FR-018). Para ese elemento se quita el aviso "Función no disponible…" | `LoginForm.tsx`, `contracts/ui-login.md` | `LoginForm.test.tsx`: se quita 'Regístrate' del `it.each` de avisos y se agrega la prueba del enlace |
| El login autentica también las cuentas creadas en la sesión (FR-014) | `InMemoryAuthGateway.ts`, `main.tsx`, `contracts/auth-gateway.md` | `InMemoryAuthGateway.test.ts`: se construye con un `InMemoryAccountStore`; los casos C1–C6 no cambian |
| Aviso de éxito y correo precargado (FR-013) | `LoginScreen.tsx`, `LoginForm.tsx`, `loginReducer.ts` | Pruebas nuevas; el estado inicial sin props no cambia |
| Layout extraído a `AuthLayout` y `BrandPanel` parametrizado | `LoginScreen.tsx`, `BrandPanel.tsx` | `App.test.tsx`: siguen siendo válidas |
| El botón principal muestra un indicador animado en carga (FR-022) | `Button.tsx` | `Button.test.tsx`: se agrega un caso; el texto de carga no cambia |

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa más simple rechazada porque |
|---|---|---|
| Router propio (`ui/routing/`, unas 40 líneas) en lugar de una librería | El usuario pidió rutas reales (`/login` y `/registro`) sin dependencias nuevas si es posible. Dos rutas sin parámetros ni anidamiento no justifican una dependencia (Constitución 4.2, 7.4) | `react-router` agrega una dependencia y una API mucho mayor de lo necesario. El enrutado por hash (`#/login`) no da las rutas `/login` y `/registro` que pide la spec. Un `useState` sin URL no permite "atrás" (US3-3) ni enlazar la ruta |
| Segundo token de degradado, `--brand-gradient-register: linear-gradient(70.73deg, #ff8a65 31.698%, #ef5226 83.455%)`, y la prop `gradient` en `BrandPanel` | La fidelidad al frame es criterio de evaluación (decisión del usuario, 2026-12-01). El frame de registro usa un ángulo y paradas distintos a los del login | Unificar con `--brand-gradient` deja un solo token, pero no reproduce el frame |
| Texto blanco del panel de marca con contraste < AA sobre el degradado exacto: unos 2.3:1 sobre `#FF8A65`, que es donde caen el titular y el texto de apoyo (research R12). El login tiene el mismo problema | Fidelidad total al frame, que es criterio de evaluación. Cubierto por la excepción temporal **EXC-001** (ver abajo) | Oscurecer las paradas o poner una capa oscura cumple AA, pero se aparta del frame. Queda preparado como ajuste listo para aplicar cuando diseño lo apruebe |
| `BrandPanel` gana la prop `mobile: 'logo' \| 'hidden'` | La spec pide que en móvil el registro muestre solo el formulario, mientras que el login conserva la cabecera con el logo (001, R10) | Ocultar el logo también en el login cambiaría una decisión aprobada de la 001 |

## Excepciones (Constitución 9.1)

### EXC-001 · Contraste del texto del panel de marca sobre el degradado de Figma

| Campo | Valor |
|---|---|
| Regla exceptuada | 8.4 (WCAG 2.1 AA), criterio 1.4.3 "Contraste mínimo" |
| Alcance | Solo el texto blanco del panel de marca: logo "KynWallet", titular, texto de apoyo y textos de la tarjeta, **en el registro (`/registro`) y en el login (`/login`)**. No cubre el formulario, los mensajes, los controles ni el foco |
| Medición | Registro (`--brand-gradient-register`, sobre `#FF8A65`): titular blanco ≈ 2.31:1 (requiere 3:1, texto grande); texto de apoyo al 85 % ≈ 2.04:1 (requiere 4.5:1). Login (`--brand-gradient`, mezcla en la zona del titular): ≈ 2.7:1. Tarjeta sobre `#EF5226`: ≈ 3.56:1 |
| Justificación | La fidelidad al diseño de Figma es criterio de evaluación de la entrega. Reproducir exactamente el degradado del frame es incompatible con el contraste AA del texto blanco que va encima |
| Impacto | Personas con baja visión pueden tener dificultad para leer el titular y el texto de apoyo. Son textos de marca, no información necesaria para registrarse ni iniciar sesión: el formulario no depende de ellos |
| Estado | Vigente desde el 2026-12-01, aplicada por decisión del responsable de la feature. **Pendiente de ratificación del responsable de diseño (8.6)** |
| Vencimiento | **2027-03-01**, o antes si diseño aprueba el ajuste. Al vencer sin ratificación se aplica el ajuste A |
| Verificación | Manual (quickstart, escenario 21), porque axe marca el contraste sobre degradados como "incompleto" y SC-005 no lo detecta. Las pruebas automatizadas del formulario siguen exigiendo cero violaciones |
| Trazabilidad | research R12; nota en [`specs/001-login-billetera/plan.md`](../001-login-billetera/plan.md#complexity-tracking) |

**Ajuste listo para aplicar** (cualquiera de los dos cumple AA; contraste verificado):

| Opción | Cambio | Contraste resultante |
|---|---|---|
| A · Oscurecer las paradas (recomendada) | `--brand-gradient-register: linear-gradient(70.73deg, #c9441e 31.698%, #a33a1a 83.455%)`. El texto de apoyo pasa de `--on-brand-muted` (85 %) a `--neutral-0` | Titular y apoyo ≈ 4.85:1 sobre `#C9441E`; ≈ 6.6:1 sobre `#A33A1A` |
| B · Capa oscura bajo el texto | Se superpone `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35))` al degradado, como una capa más de `background` del panel. El texto de apoyo pasa a `--neutral-0` | ≈ 5.05:1 en la zona más clara |

Conserva el ángulo, las paradas y el sentido del degradado del frame. Para el login se aplica el
mismo criterio a `--brand-gradient`. En ambas opciones solo cambian tokens: no cambian
componentes ni pruebas.
