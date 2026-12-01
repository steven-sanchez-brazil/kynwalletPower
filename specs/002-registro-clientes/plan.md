# Implementation Plan: Registro de clientes de KynWallet

**Branch**: `feature/registro-yasmin-herrera` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Nota de rama**: la especificación declara la rama funcional `002-registro-clientes`, mientras que el repositorio se encuentra actualmente en `feature/registro-yasmin-herrera`. El plan usa la rama real del repositorio y conserva el identificador funcional `002-registro-clientes`.

## Summary

Implementar `/registro` como una SPA React/TypeScript demostrativa, fiel al frame `04 · Registro` proporcionado en la referencia adjunta. La pantalla reutilizará el diseño de dos paneles existente, adaptará el contenido del panel de marca al registro, reutilizará los controles compartidos y conservará intacto el comportamiento de Login.

El registro validará nombre, correo, contraseña, confirmación y términos en el dominio/aplicación. No habrá backend, persistencia de cuentas ni autenticación social. Un envío válido seguirá un estado temporal de demostración y navegará a `/login` con un estado de navegación que hace visible el mensaje exacto de éxito sin indicar inicio de sesión.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥ 20 LTS

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter`

**Storage**: Ninguno para cuentas. Estado React transitorio. Estado mínimo de navegación para transportar el mensaje de éxito.

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, axe-core, helpers accesibles existentes

**Target Platform**: Navegadores modernos; responsive desde 320px hasta escritorio

**Project Type**: Aplicación web SPA, solo frontend

**Performance Goals**: Validación inmediata y navegación de éxito sin esperar una operación externa; bloqueo visible mientras el estado de envío esté activo

**Constraints**: Sin backend, base de datos, APIs, persistencia de cuentas ni autenticación real; WCAG 2.1 AA; no exponer contraseña en estado, mensajes, logs, URLs ni diagnósticos; sin scroll horizontal desde 320px

**Scale/Scope**: Una ruta nueva, una nueva feature de UI, validación de dominio, ajuste mínimo de routing/Login y ampliación de pruebas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Pruebas rojas de dominio, aplicación, integración, Login y accesibilidad antes de producción | ✅ |
| II. SOLID | `RegistrationAttempt` y validadores con una responsabilidad; caso de uso independiente de React; componentes existentes reutilizables por props | ✅ |
| III. Clean Architecture | Dominio sin React ni Vite; aplicación depende de dominio; UI adapta navegación y estado; sin infraestructura persistente | ✅ |
| IV. DRY/KISS/YAGNI | Se reutilizan TextField, PasswordField, Button, Checkbox, SocialButton, Alert, BrandPanel y tokens; sin router ni librería de formularios nueva | ✅ |
| V. Seguridad | Entradas validadas por longitud/formato; contraseña nunca en logs, URLs ni persistencia; errores genéricos ante fallos | ✅ |
| VI. BRD/ARD | No se encontraron BRD ni ARD dentro del repositorio; la spec aprobada es la fuente funcional | ✅ N/A |
| 7. Dependencias | No se requieren nuevas dependencias; herramientas existentes mantienen licencia/verificación aprobadas | ✅ |
| 8.1 Pruebas | Unitarias, integración funcional, contrato de UI, accesibilidad y responsive manual/automatizable | ✅ |
| 8.2 Convenciones | ESLint, Prettier, `tsc --noEmit` y Vitest existentes | ✅ |
| 8.3 Documentación | Plan, modelo, contratos, quickstart y trazabilidad FR/US | ✅ |
| 8.4 Accesibilidad AA | Labels asociadas, errores `aria-describedby`, foco al primer error, teclado, alertas y contraste existente | ✅ |
| 8.6 Sistema de diseño | Frame adjunto aplicado sobre BrandPanel, tokens y componentes existentes; desviaciones de contraste se mantienen en el set accesible aprobado ya usado por Login | ✅ |
| 9.2 Trazabilidad | Requisitos, datos, contratos y pruebas se referenciarán por FR/US/SC | ✅ |
| 9.3/9.4 Revisión y controles | Se conservará `npm run verify`; no se introducen cambios que eludan los controles | ✅ |

**Resultado del gate inicial**: APROBADO.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-clientes/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── registration-result.md
│   └── ui-registration.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── App.tsx                         # selección mínima de ruta Login/Registro
├── domain/
│   ├── registration.ts             # entidad, mensajes y reglas puras
│   └── registration.test.ts
├── application/
│   ├── completeRegistration.ts     # caso de uso de demostración
│   └── completeRegistration.test.ts
├── infrastructure/
│   └── InMemory...                 # no aplica para persistencia de Registro
├── ui/
│   ├── layout/
│   │   └── BrandPanel/             # reutilizado y variante configurable
│   ├── components/                 # reutilizados sin cambios funcionales
│   └── features/
│       ├── login/                  # ajuste mínimo para el mensaje de éxito
│       └── registration/
│           ├── RegistrationScreen.tsx
│           ├── RegistrationForm.tsx
│           ├── registrationReducer.ts
│           ├── useRegistrationForm.ts
│           └── *.test.tsx
└── test/
    └── a11y.ts
```

**Structure Decision**: SPA frontend única con las capas existentes. El Registro se implementará como feature sibling de Login, sin introducir router ni backend. El enrutamiento mínimo será por `window.location.pathname`; Login mantiene su implementación y recibe únicamente el estado visual de éxito de navegación.

## Implementation Design

### 1. Navegación y composición

- `/registro` renderiza `RegistrationScreen`.
- `/login` conserva `LoginScreen` y `LoginForm`.
- Cualquier otra ruta puede seguir resolviendo a Login para no alterar su comportamiento actual.
- Al completar Registro, el UI usa `history.pushState` con una marca interna no sensible y navega a `/login`.
- Login lee y consume esa marca una sola vez, sin transformar el estado de autenticación ni crear una sesión.

### 2. Formulario y estado

- `RegistrationAttempt` contiene `fullName`, `email`, `password`, `confirmation`, `termsAccepted`.
- El reducer expone valores, errores inline, estado de envío y mensaje global.
- `validateRegistrationAttempt` es la única fuente de reglas.
- El envío bloquea nuevas operaciones mediante `status === 'submitting'`.
- Corrección y blur actualizan o eliminan el error del campo.
- El foco se mueve al primer campo inválido después de enviar.

### 3. Render y reutilización visual

- Reutilizar `TextField`, `PasswordField`, `Checkbox`, `Button`, `Divider`, `SocialButton` y `Alert`.
- Reutilizar `BrandPanel`, con contenido configurable para mostrar el titular del frame Registro.
- Desktop: panel de marca izquierdo y formulario derecho.
- Móvil: solo logo del BrandPanel/formulario; ocultar titular, tarjeta y panel adicional.
- Mantener proporción, espaciado y tokens existentes; ajustar solo la variante textual y de layout necesaria para Registro.

### 4. Resultado demostrativo

- El caso de uso devuelve éxito solo si todas las validaciones pasan.
- No crea ni persiste entidades.
- No registra contraseñas ni aceptación en logs.
- Registro navega al mensaje exacto especificado por FR-011.
- Google y Apple muestran una alerta con rol `status` y texto exacto “Próximamente”.

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa rechazada |
|---|---|---|
| Ninguna en la arquitectura propuesta | Reutiliza la estructura y dependencias existentes sin nuevas capas persistentes ni dependencias | Agregar router/librería de formularios/estado global sería YAGNI |

## Re-check post-diseño

| Principio / Regla | Resultado del diseño completado |
|---|---|
| I. TDD | Investigación y quickstart mantienen pruebas de aceptación antes de producción; no se implementó código |
| II. SOLID | El modelo separa datos, validación, caso de uso y UI |
| III. Clean Architecture | Sin dependencias externas ni infraestructura; la UI consume el resultado del caso de uso |
| IV. DRY/KISS/YAGNI | Sin router, backend, librería nueva ni persistencia |
| V. Seguridad | Contraseñas excluidas del resultado, navegación y diagnósticos |
| VI. BRD/ARD | Sin documentos encontrados; spec usada como única fuente aprobada |
| 8.1–8.6 | Cobertura, accesibilidad, responsive y reutilización reflejados en contratos y quickstart |
| 9.2–9.4 | Trazabilidad FR/US/SC preservada; controles existentes suficientes |

**Resultado post-diseño**: APROBADO. No quedan decisiones técnicas pendientes distintas de la ejecución posterior en `/speckit-tasks`.

