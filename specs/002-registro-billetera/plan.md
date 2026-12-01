# Implementation Plan: Pantalla de Registro de KynWallet

**Branch**: `feature/registro-daniel-huaman` (spec: `002-registro-billetera`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-billetera/spec.md`

## Summary

Segunda pantalla de la demo solo-cliente de KynWallet: el **Registro** (Figma `04 · Registro`,
resumido en `figma-registro.md`). Permite ingresar nombre, correo, contraseña y confirmación, aceptar
los términos, validar cada campo, simular la creación de la cuenta (≈ 1 s) y mostrar una vista de
confirmación. Las cuentas registradas viven solo en memoria y **el login las reconoce** mientras no
se recargue la página (FR-014).

Enfoque técnico, sobre la arquitectura de la feature 001 y **sin dependencias nuevas**:

- **Dominio**: reglas de validación del registro (`validateRegistration`, `normalizeName`), reutilizando
  `validateEmail` y `validatePassword` del login (DRY), más los textos nuevos en `MESSAGES`.
- **Aplicación**: caso de uso `register` y puerto `RegistrationGateway`.
- **Infraestructura**: `InMemoryRegistrationGateway`, que escribe en **la misma colección en memoria**
  que lee el `InMemoryAuthGateway` existente. Así el login reconoce las cuentas nuevas sin modificar
  su código (abierto/cerrado).
- **UI**: `RegisterForm` con su reductor y hook (mismo patrón que el login), vista de confirmación,
  navegación por estado en `App` (sin router) y componentes compartidos ajustados:
  `LoginScreen` → `AuthScreen`, `BrandPanel` con props, `Checkbox` con etiqueta enriquecida y error.
- **Cambios en 001**: "Regístrate" navega a Registro; `LoginForm` recibe `onGoToRegister`; se
  actualizan el test US5-1 y el contrato `ui-login.md` (ver [research.md](./research.md) R1 y R7).

## Technical Context

**Language/Version**: TypeScript `^5.9.3` (`strict`, `noUncheckedIndexedAccess`), Node.js ≥ 20 LTS para herramientas

**Primary Dependencies**: React `^19.3.0`, Vite `^8.3.4`, `@fontsource-variable/inter` `^5.3.0`. **Ninguna dependencia nueva** (sin router ni librería de formularios)

**Storage**: N/A. Las cuentas registradas viven en un arreglo en memoria compartido por los dos gateways y se pierden al recargar (FR-015)

**Testing**: Vitest `^5.0.4`, React Testing Library `^16.3.3`, `@testing-library/user-event` `^14.6.8`, jsdom, `axe-core` (helper `src/test/a11y.ts`), `@vitest/coverage-v8` (umbral 80 %)

**Target Platform**: Navegadores modernos (últimas dos versiones de Chrome, Firefox, Safari y Edge), de 320 px a escritorio

**Project Type**: Aplicación web de página única (SPA), solo frontend

**Performance Goals**: resultado del intento en ≤ 2 s (SC-002), con una espera simulada de 1 s

**Constraints**: sin backend ni persistencia; WCAG 2.1 AA; sin credenciales reales en archivos versionados; sin scroll horizontal desde 320 px; el dominio no depende de React ni de otras capas (regla ESLint existente)

**Scale/Scope**: 1 pantalla nueva con 2 vistas (formulario y confirmación) y 1 componente de resultado compartido; ajustes acotados en archivos de la feature 001 (marcados con `~` y `→` en el árbol de abajo)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Orden de trabajo: dominio → caso de uso → gateway → componentes compartidos → reductor → formulario → App. Cada paso empieza con pruebas que fallan, nombradas con el ID del escenario (`US1-1`, `FR-012`…). Los refactors (R7) se hacen con las pruebas de 001 en verde | ✅ |
| II. SOLID | `RegistrationGateway` es un puerto propio y específico (ISP), separado de `AuthGateway`. Se inyecta desde `main.tsx` (DIP). `InMemoryAuthGateway` no se modifica (OCP). `register` y `authenticate` tienen una sola responsabilidad cada uno | ✅ |
| III. Clean Architecture | `domain/registration.ts` sin React. `application/register.ts` depende solo del dominio. Las reglas de ESLint de 001 siguen vigentes (la UI no importa `infrastructure/`) | ✅ |
| IV. DRY/KISS/YAGNI | Una sola fuente para validar correo y contraseña. Sin router (estado en `App`). Sin hash de contraseñas (R4). `ResultView` y `AuthScreen` consolidan duplicación en vez de copiarla | ✅ |
| V. Seguridad | Validación por lista de permitidos en el dominio (nombre, correo, contraseña). Mensaje neutro de correo duplicado. La contraseña nunca se registra, se guarda ni viaja en URL o almacenamiento. Contraseñas se vacían tras un error de envío. Sin secretos nuevos. `secretlint` sigue en `verify` | ✅ con una compensación documentada (R4, R5) |
| VI. BRD/ARD | No existen para esta funcionalidad (supuesto de la spec) | ✅ N/A |
| 7. Dependencias | Sin cambios en `package.json`; `npm run audit:deps` y `audit:licenses` siguen en `verify` | ✅ |
| 8.1 Pruebas | Unitarias (dominio, caso de uso, gateway, reductor), de componente, de integración (`App`) y de contrato (puerto). Cobertura global ≥ 80 % | ✅ |
| 8.2 Convenciones | ESLint + Prettier + `tsc --noEmit` | ✅ |
| 8.3 Documentación | README (arquitectura y alcance), `contracts/` nuevos, y se actualiza `specs/001-login-billetera/contracts/ui-login.md` (fila "Regístrate") en el mismo cambio | ✅ |
| 8.4 Accesibilidad AA | Etiquetas, `aria-invalid`/`aria-describedby` en campos y casilla, `role="alert"`/`status`, foco al encabezado al navegar y al confirmar. Pruebas con `axe-core` en formulario, errores y confirmación | ✅ (contraste: ver Complexity Tracking) |
| 8.5 Reutilización | Se reutilizan `TextField`, `PasswordField`, `Button`, `SocialButton`, `Divider`, `Alert`, `BrandPanel` y los tokens. Los ajustes a `Checkbox`, `BrandPanel` y `LoginScreen` son extensiones, no copias | ✅ |
| 8.6 Sistema de diseño | Tokens existentes. Desviaciones de Figma listadas en Complexity Tracking, pendientes de aprobación del responsable de diseño | ⚠️ pendiente de aprobación |
| 8.7 Observabilidad | Aplicación solo-cliente sin logs (`no-console` es error). No se emite ningún dato sensible | ✅ N/A |
| 9.2 Trazabilidad | Pruebas con ID de escenario o requisito; las tareas citarán FR/US | ✅ |
| 9.3/9.4 Revisión y controles | `npm run verify` ejecuta todos los controles. El repositorio ya es git; los cambios se integran por pull request | ✅ |

**Resultado del gate (previo a la investigación)**: APROBADO. Tres desviaciones registradas en
Complexity Tracking; ninguna sin justificar.

**Re-check post-diseño (Phase 1)**: [data-model.md](./data-model.md), los contratos y el quickstart
mantienen las mismas conclusiones. No se añadieron dependencias, capas ni librerías.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-billetera/
├── plan.md              # Este archivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── register-gateway.md  # Puerto de registro y colección compartida
│   └── ui-register.md       # Contrato observable de la UI (Registro, confirmación y navegación)
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks), no se crea aquí
```

Referencia de diseño: `figma-registro.md` (raíz del repositorio).

### Source Code (repository root)

Los archivos marcados con `*` son nuevos; `~` indica modificación; `→` indica renombre.

```text
src/
├── main.tsx                                # ~ crea `register` con la MISMA colección de cuentas que `authenticate`
├── App.tsx                                 # ~ estado de vista ('login' | 'register') y props `authenticate` + `register`
├── App.test.tsx                            # ~ a11y de Registro y confirmación; integración registro → login → bienvenida
├── domain/
│   ├── auth.ts                             #   sin cambios (`DemoAccount` también representa cuentas de la sesión)
│   ├── messages.ts                         # ~ textos nuevos (nombre, confirmación, términos, duplicado, servicio)
│   ├── validation.ts                       # ~ exporta `validateEmail` y `validatePassword` (hoy privadas)
│   ├── registration.ts                     # * tipos, `normalizeName`, `validateRegistration`
│   └── registration.test.ts                # *
├── application/
│   ├── ports/RegistrationGateway.ts        # * puerto de registro
│   ├── register.ts                         # * caso de uso `createRegister`
│   └── register.test.ts                    # *
├── infrastructure/
│   ├── InMemoryRegistrationGateway.ts      # * escribe en la colección compartida; comprueba duplicados
│   └── InMemoryRegistrationGateway.test.ts # *
├── ui/
│   ├── components/
│   │   ├── Checkbox/                       # ~ `label` acepta contenido enriquecido y `error` opcional
│   │   └── ResultView/                     # * vista de resultado genérica (título con foco, texto, botón)
│   ├── layout/
│   │   ├── AuthScreen/                     # → de `features/login/LoginScreen` (genérica, recibe el contenido del panel de marca)
│   │   └── BrandPanel/                     # ~ recibe `title` y `subtitle` por props
│   └── features/
│       ├── login/                          # ~ `LoginForm` (prop `onGoToRegister`, foco al llegar), `WelcomeView` usa `ResultView`
│       └── register/                       # *
│           ├── RegisterForm.tsx
│           ├── RegisterForm.module.css
│           ├── RegisterForm.test.tsx
│           ├── registerReducer.ts
│           ├── registerReducer.test.ts
│           └── useRegisterForm.ts
└── test/
    ├── registerStub.ts                     # * caso de uso `register` falso controlable (como `authStub.ts`)
    └── fixtures.ts                         # ~ datos ficticios de registro
```

También se actualizan `README.md` (arquitectura, alcance y flujo) y
`specs/001-login-billetera/contracts/ui-login.md` (fila "Regístrate").

**Structure Decision**: se mantiene el proyecto único de frontend y la separación por carpetas de
la feature 001. La navegación vive en `App` (estado local) en lugar de un router: la spec exige que
la app arranque siempre en el login y Registro no tiene dirección propia (FR-016), así que una
dependencia de enrutamiento no aporta nada (KISS/YAGNI, 7.4).

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa más simple rechazada porque |
|---|---|---|
| Colores de texto, botón, enlaces y bordes distintos a los de Figma (`--brand-700`, `--neutral-600`, `--neutral-border`), como en el login | Los tokens originales no alcanzan WCAG AA (ver 001 `research.md` R3); la regla 8.4 es OBLIGATORIA. **Requiere aprobación del responsable de diseño (8.6)** | Reproducir los colores exactos incumple 8.4 y SC-005 |
| Se reutilizan el logo y la tarjeta del login; el divisor es simétrico; el formulario se centra verticalmente como en el login y se omite el desfase de Figma (`figma-registro.md` §7) | Figma 04 dibuja el logo distinto, deja el chip pegado al borde de la tarjeta y asimétrico el divisor: parecen errores de diseño. **Requiere aprobación (8.6)** | Replicarlos fielmente introduce inconsistencias visibles entre pantallas y duplica componentes (8.5) |
| Las contraseñas de las cuentas registradas se guardan en memoria sin hash, igual que las de demostración | No hay almacenamiento ni tránsito (5.4 exige cifrar en reposo y en tránsito); un hash sin sal ni derivación no aporta seguridad real en una app solo-cliente y añade una API asíncrona (R4) | Hash con `crypto.subtle` (falsa sensación de seguridad y más complejidad, IV) |

## Deferred / Notes

- Gestión de foco al navegar: al llegar a Registro (o volver al login desde Registro) el foco va al
  encabezado de la vista; no está en la spec pero evita que el foco se pierda al desmontarse el
  enlace activado (WCAG 2.4.3). Ver R6.
- Los textos nuevos que no están en Figma (spec, Assumptions) se fijan en `MESSAGES` y pueden
  ajustarse sin cambiar la estructura.
