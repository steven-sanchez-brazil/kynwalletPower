# Implementation Plan: Pantalla de Registro de Usuarios de KynWallet

**Branch**: `feature/registro-luis-huarcaya` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuarios/spec.md`

## Summary

Se agrega la pantalla de registro (`/registro`) a la demo solo-cliente de KynWallet, fiel al frame
de Figma `04 · Registro`, y se conecta con el inicio de sesión existente (`/login`). El usuario
ingresa nombre completo, correo, contraseña, confirmación y acepta los términos; el formulario
valida en el cliente con las reglas del dominio (reutilizando las de correo y contraseña del
login), simula la creación de la cuenta con una espera de 1 s y redirige a `/login` con un mensaje
de éxito. Las cuentas creadas se agregan al mismo conjunto en memoria que usa el inicio de sesión,
por lo que pueden iniciar sesión mientras la página siga abierta (FR-012). Se mantiene la Clean
Architecture existente: reglas en `domain/`, caso de uso `register` con el puerto
`RegistrationGateway` en `application/`, adaptador en memoria en `infrastructure/` y la UI
reutilizando los componentes y tokens actuales. La navegación se resuelve con un enrutador mínimo
propio sobre la History API (sin nueva dependencia).

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥ 20 LTS para herramientas

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter` (sin dependencias nuevas)

**Storage**: N/A (cuentas en memoria durante la vida de la página; sin almacenamiento del navegador)

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, `axe-core`
(helper `src/test/a11y.ts`), `@vitest/coverage-v8`

**Target Platform**: Navegadores modernos, de 320 px a escritorio

**Project Type**: Aplicación web de página única (SPA), solo frontend

**Performance Goals**: resultado del registro en ≤ 2 s (SC-002), con espera simulada de 1 s

**Constraints**: sin backend, base de datos ni APIs externas; WCAG 2.1 AA; sin credenciales en
archivos versionados; contraseñas nunca en URL, registros ni almacenamiento del navegador

**Scale/Scope**: 2 rutas (`/login`, `/registro`), 1 formulario nuevo de 5 controles, 1 puerto nuevo

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Cada capa empieza con pruebas que fallan (dominio → caso de uso → adaptador → reducer → formulario → App); pruebas nombradas con el escenario (`US2-4`, `FR-012a`) | ✅ |
| II. SOLID | `RegistrationGateway` separado de `AuthGateway` (ISP); casos de uso reciben el puerto por inyección (DIP); `BrandPanel` y `Checkbox` se extienden por props sin romper al login (OCP) | ✅ |
| III. Clean Architecture | Reglas de registro en `domain/registration.ts`; caso de uso en `application/`; adaptador en `infrastructure/`; la UI no importa infraestructura (regla ESLint vigente) | ✅ |
| IV. DRY/KISS/YAGNI | Se reutilizan `validateEmail`/`validatePassword`, `normalizeEmail`, componentes y tokens; el límite de 80 caracteres pasa a una constante única de dominio; enrutador propio de ~40 líneas en lugar de una librería (R1) | ✅ |
| V. Seguridad | Validación en el límite; contraseñas sin persistir ni registrar; la cuenta creada vive solo en memoria; mensaje de error inesperado sin detalles | ✅ |
| VI. BRD/ARD | No existen (supuesto de la spec) | ✅ N/A |
| 7. Dependencias | Ninguna dependencia nueva | ✅ |
| 8.1 Pruebas | Unitarias (dominio, caso de uso, adaptador, reducer, enrutador) e integración (formulario, App); cobertura ≥ 80 % | ✅ |
| 8.2 Convenciones | ESLint + Prettier + `tsc --noEmit` en `npm run verify` | ✅ |
| 8.3 Documentación | README actualizado (rutas, arquitectura); contratos de este plan | ✅ |
| 8.4 Accesibilidad AA | Etiquetas, errores con `aria-describedby`, avisos `role=status`/`alert`, título de documento por ruta, `axe` en cada vista | ✅ |
| 8.5 Reutilización | `TextField`, `PasswordField`, `Button`, `SocialButton`, `Divider`, `Alert`, `Checkbox`, `BrandPanel`, layout de dos paneles | ✅ |
| 8.6 Sistema de diseño | Mismos tokens del login, incluidos los tokens accesibles ya justificados en 001 (R3 de 001) | ⚠️ hereda la desviación de contraste pendiente de aprobación |
| 9.2 Trazabilidad | Tareas y pruebas referencian FR/US | ✅ |

**Resultado del gate**: APROBADO. Única desviación heredada: colores accesibles (001, Complexity
Tracking). El MCP de Figma no tuvo acceso al archivo; el diseño se toma de la imagen del frame
incluida en el laboratorio (R3).

**Re-check post-diseño (Phase 1)**: data-model y contratos no agregan capas ni dependencias; se
mantiene APROBADO.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuarios/
├── plan.md                        # Este archivo
├── research.md                    # Phase 0
├── data-model.md                  # Phase 1
├── quickstart.md                  # Phase 1
├── contracts/
│   ├── registration-gateway.md    # Puerto de registro y adaptador en memoria
│   └── ui-register.md             # Contrato observable de la UI y de la navegación
├── checklists/
│   └── requirements.md
└── tasks.md                       # Phase 2
```

### Source Code (repository root)

```text
src/
├── main.tsx                      # MODIFICA: un único arreglo de cuentas para login y registro
├── App.tsx                       # MODIFICA: rutas /login y /registro, mensaje de éxito en memoria
├── domain/
│   ├── auth.ts                   # sin cambios
│   ├── validation.ts             # MODIFICA: exporta validateEmail/validatePassword, NAME_MAX_LENGTH
│   ├── registration.ts           # NUEVO: tipos y validateRegistration
│   └── messages.ts               # MODIFICA: textos de registro
├── application/
│   ├── ports/RegistrationGateway.ts  # NUEVO
│   └── register.ts               # NUEVO: caso de uso
├── infrastructure/
│   ├── InMemoryRegistrationGateway.ts  # NUEVO: agrega al arreglo compartido
│   └── loadDemoAccounts.ts       # MODIFICA: usa NAME_MAX_LENGTH del dominio
├── ui/
│   ├── routing/router.ts         # NUEVO: usePath, navigate (History API)
│   ├── components/Checkbox/      # MODIFICA: label como ReactNode, error accesible, ref
│   ├── layout/BrandPanel/        # MODIFICA: textos por props y opción de ocultarse en móvil
│   ├── layout/AuthLayout/        # NUEVO (antes features/login/LoginScreen): layout de dos paneles
│   ├── features/login/LoginForm.tsx  # MODIFICA: "Regístrate" navega; muestra mensaje de éxito
│   └── features/register/        # NUEVO: RegisterForm, registerReducer, useRegisterForm
└── test/registerStub.ts          # NUEVO: caso de uso de registro falso
```

**Structure Decision**: se conserva el proyecto único de frontend y la organización por capas de
001. `LoginScreen` se mueve a `ui/layout/AuthLayout` porque pasa a ser compartido por dos
features (evita duplicar el layout, Principio IV).

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa más simple rechazada porque |
|---|---|---|
| Enrutador propio (`ui/routing/router.ts`) | La spec exige direcciones propias, acceso directo y botón Atrás (FR-016) | `react-router` agrega una dependencia y API muy superiores a 2 rutas (7.4, YAGNI) |
| Arreglo de cuentas mutable compartido entre `InMemoryAuthGateway` e `InMemoryRegistrationGateway` | FR-012: la cuenta creada debe poder iniciar sesión | Un almacén genérico con su propio puerto agrega una abstracción sin otro consumidor; el acoplamiento queda confinado a `infrastructure/` y a `main.tsx` |
