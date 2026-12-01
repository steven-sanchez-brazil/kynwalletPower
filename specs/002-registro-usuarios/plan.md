# Implementation Plan: Registro de Usuarios de KynWallet

**Branch**: `feature/registro-junior-querol` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuarios/spec.md`

## Summary

Agregar la pantalla de registro (`/registro`) al demo solo-cliente de KynWallet, fiel al frame
`04 · Registro` de Figma (nodo `31:2`, leído con el MCP de Figma). Las reglas de validación viven
en el dominio y reutilizan las de correo y contraseña del login; un nuevo caso de uso
`registerAccount` usa un nuevo puerto `RegistrationGateway`, implementado por el
`InMemoryAuthGateway` existente para que la cuenta creada pueda iniciar sesión en la misma
sesión. Un enrutador mínimo propio (sin dependencias) agrega `/login` y `/registro`; tras el
registro, `App` navega a `/login` con un mensaje de éxito de un solo uso. La UI reutiliza
`TextField`, `PasswordField`, `Checkbox`, `Button`, `SocialButton`, `Divider`, `Alert` y el layout
de dos paneles, extendidos con props opcionales donde el diseño de registro difiere del login.

## Technical Context

**Language/Version**: TypeScript 5.9 (modo estricto), React 19.3

**Primary Dependencies**: React, React DOM, `@fontsource-variable/inter` (existentes). Sin
dependencias nuevas (research.md R1, R4).

**Storage**: memoria del navegador (lista de cuentas en `InMemoryAuthGateway`); sin persistencia.

**Testing**: Vitest 5 + Testing Library (React, user-event, jest-dom) + axe-core, entorno jsdom;
cobertura v8 con umbral 80 %.

**Target Platform**: navegadores modernos de escritorio y móvil; servidor de desarrollo Vite 8.

**Project Type**: aplicación web de una sola página, solo cliente.

**Performance Goals**: validación en línea < 1 s (SC-004, inmediata en la práctica); registro
simulado de 1 s.

**Constraints**: WCAG 2.1 AA; sin scroll horizontal desde 320 px; sin secretos en el código
(cuentas en `.env.local`); reglas de capas verificadas por ESLint.

**Scale/Scope**: 2 pantallas (login existente, registro nuevo), 5 campos de formulario.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Verificación en este plan | Estado |
|---|---|---|
| I. TDD (1.1–1.4) | `tasks.md` ordena cada prueba antes de su código; casos nombrados por escenario (research R10) | ✅ |
| II. SOLID (2.1–2.5) | Puerto `RegistrationGateway` separado de `AuthGateway` (2.4); caso de uso inyectado desde `main.tsx` (2.5); componentes extendidos con props opcionales sin cambiar su comportamiento por defecto (2.2) | ✅ |
| III. Clean Architecture (3.1–3.5) | Reglas en `src/domain/registration.ts`; caso de uso en `src/application`; adaptador en `src/infrastructure`; UI sin importar infraestructura; ESLint existente verifica las capas | ✅ |
| IV. DRY/KISS/YAGNI (4.1–4.4) | Reutiliza `validateEmail`/`validatePassword`, mensajes y `FULL_NAME_MAX_LENGTH` únicos; enrutador de ~40 líneas en lugar de librería; sin tono "success" nuevo | ✅ |
| V. Seguridad (5.1–5.6) | Validación por lista de permitidos (nombre Unicode, longitudes); errores sin detalles internos; contraseñas nunca en URL, logs ni mensajes; `secretlint` en `verify` | ✅ |
| VI. BRD/ARD (6.1–6.5) | No existen BRD ni ARD; se documenta en la spec | ✅ (N/A documentado) |
| 7. Dependencias | Ninguna nueva | ✅ |
| 8.1 Pruebas/cobertura | Unitarias, de integración (App) y de contrato (gateway C1–C6); umbral 80 % | ✅ |
| 8.2 Convenciones | ESLint + Prettier + `tsc` en `npm run verify` | ✅ |
| 8.3 Documentación | README actualizado (rutas, registro, alcance) en el mismo cambio | ✅ |
| 8.4 Accesibilidad | axe en cada estado; roles y nombres en contracts/ui-registro.md | ✅ |
| 8.5 Reutilización | Componentes existentes reutilizados/extendidos (research R5, R7, R8) | ✅ |
| 8.6 Sistema de diseño | Tokens existentes + `--brand-gradient-register`; desviaciones de contraste heredadas y la del icono del ojo registradas (R6) | ⚠️ Desviación documentada |
| 8.7 Observabilidad | Sin logs, igual que el feature 001 (R9) | ⚠️ Desviación documentada |
| 9.2 Trazabilidad | Commits por artefacto; pruebas con ID de escenario/requisito | ✅ |

**Resultado del gate**: PASA. Las dos desviaciones (8.6, 8.7) son heredadas del feature 001 y
están justificadas en Complexity Tracking.

**Re-evaluación post-diseño (Fase 1)**: PASA sin cambios. El diseño no introduce capas,
dependencias ni patrones nuevos además del puerto de registro y el enrutador mínimo.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuarios/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── registration-gateway.md
│   └── ui-registro.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── auth.ts                      # (sin cambios)
│   ├── messages.ts                  # + mensajes del registro, éxito y "Próximamente"
│   ├── validation.ts                # exporta validateEmail / validatePassword
│   └── registration.ts              # NUEVO: tipos y validateRegistration + FULL_NAME_*
├── application/
│   ├── ports/RegistrationGateway.ts # NUEVO
│   └── registerAccount.ts           # NUEVO: createRegisterAccount
├── infrastructure/
│   ├── InMemoryAuthGateway.ts       # + register(); lista interna mutable
│   └── loadDemoAccounts.ts          # usa FULL_NAME_MAX_LENGTH
├── ui/
│   ├── assets/                      # + logo-dot.svg, logo-dot-2.svg, eye-filled.svg, social-dot.svg (Figma 31:4, 31:5, 31:28, 31:42)
│   ├── routing/
│   │   ├── routes.ts                # NUEVO: resolveRoute, ROUTES
│   │   └── useRoute.ts              # NUEVO: useRoute, navigate
│   ├── components/
│   │   ├── Checkbox/                # + label ReactNode, error, ref
│   │   ├── PasswordField/           # + toggleIcon opcional
│   │   └── SocialButton/            # + icon opcional
│   ├── layout/
│   │   ├── AuthLayout/              # MOVIDO desde features/login/LoginScreen (layout de dos paneles)
│   │   └── BrandPanel/              # + title, description, variant ('login' | 'register')
│   └── features/
│       ├── login/                   # LoginForm: onGoToRegister, successMessage
│       └── register/                # NUEVO: RegisterForm, registerReducer, useRegisterForm
├── App.tsx                          # enrutamiento + mensaje flash
└── main.tsx                         # una instancia del gateway para ambos casos de uso
```

**Structure Decision**: se mantiene la estructura de Clean Architecture ligera existente (proyecto
único). El layout de dos paneles pasa de `features/login/LoginScreen` a `layout/AuthLayout` porque
ahora lo comparten dos features; el feature de registro sigue el patrón del login (formulario +
reductor + hook).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 8.6: colores de contraste derivados e icono del ojo de Figma con contraste < 3:1 | WCAG AA (8.4) prevalece; el icono se mantiene por fidelidad, el estado se comunica por `aria-pressed` | Usar colores exactos de Figma incumple 8.4; cambiar el icono incumple fidelidad sin aprobación de diseño |
| 8.7: sin logs estructurados | Demo solo-cliente sin destino de logs; `no-console` activo | Agregar un logger sin consumidor contradice 4.3 (YAGNI) |
