# Implementation Plan: Pantalla de Registro de Usuarios de KynWallet

**Branch**: `002-registro-usuarios` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuarios/spec.md`

## Summary

Implementar una pantalla web de registro fiel al frame `04 · Registro` de Figma (`31:2`),
construida con el stack existente React 19 + TypeScript + Vite. El flujo validará todos los campos
del lado del cliente, registrará cuentas de demostración en memoria y navegará a `/login` tras un
registro exitoso. La nueva interfaz reutilizará los componentes compartidos, los tokens de diseño y
la arquitectura por capas existentes; Google y Apple permanecerán como acciones informativas
("Próximamente"). No se añadirán backend, persistencia, OAuth ni dependencias de routing.

## Technical Context

**Language/Version**: TypeScript 5.9 (`strict`), Node.js ≥ 20 LTS

**Primary Dependencies**: React 19, React DOM 19, Vite 8, `@fontsource-variable/inter`

**Storage**: Estado en memoria durante la SPA; sin localStorage, sessionStorage, cookies ni base
de datos

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom,
`axe-core` mediante el helper existente `src/test/a11y.ts`, cobertura V8

**Target Platform**: Navegadores modernos, de 320 px a escritorio

**Project Type**: SPA frontend con navegación por la History API

**Performance Goals**: validar sin bloquear la interfaz y completar el registro simulado en un
máximo aproximado de 2 segundos

**Constraints**: validación exclusivamente cliente; WCAG 2.1 AA; reutilización obligatoria de
componentes existentes; no exponer contraseñas en código, consola, URL, almacenamiento ni errores

**Scale/Scope**: una nueva ruta y una feature de registro, aproximadamente 4 estados UI principales
y 6 componentes reutilizables/directamente relacionados

## Constitution Check

*GATE: Must pass before Phase 0. Re-check after Phase 1.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Las pruebas de dominio, reducer, navegación y UI se escribirán antes del código de producción; los nombres incluirán los IDs US/FR | ✅ |
| II. SOLID | Registro y autenticación tendrán responsabilidades separadas; el estado compartido de cuentas se aislará tras contratos; los campos serán componentes específicos | ✅ |
| III. Clean Architecture | Validaciones y entidades en `domain/`; caso de uso en `application/`; cuentas en memoria en `infrastructure/`; React solo en `ui/` | ✅ |
| IV. DRY/KISS/YAGNI | Se reutilizarán validadores, componentes, estilos y tokens; no se incorporará router ni librería de formularios solo para este flujo | ✅ |
| V. Seguridad | Validación en el límite, contraseñas sin persistencia, duplicados sin revelar detalles técnicos y `secretlint` antes de integrar | ✅ |
| VI. BRD/ARD | No existen BRD ni ARD específicos; no se identifica conflicto con la constitución | ✅ N/A |
| 7. Dependencias | No se requiere una nueva dependencia | ✅ |
| 8.1 Pruebas | Unitarias de validación y registro; integración del formulario; navegación; accesibilidad; cobertura ≥ 80 % | ✅ |
| 8.2 Convenciones | ESLint, Prettier, `tsc --noEmit` y Vitest como verificadores existentes | ✅ |
| 8.3 Documentación | Spec, plan, contrato de UI y guía local se mantendrán actualizados | ✅ |
| 8.4 Accesibilidad | Roles, etiquetas, errores asociados, foco inicial y post-envío, teclado y prueba axe | ✅ |
| 8.5 Reutilización | `TextField`, `PasswordField`, `Checkbox`, `Button`, `Alert`, `SocialButton`, `Divider` y `BrandPanel` | ✅ |
| 8.6 Sistema de diseño | Se reutilizarán tokens existentes; cualquier ajuste de contraste se documentará como desviación visual aprobable | ⚠️ revisión visual necesaria |
| 9.2 Trazabilidad | Pruebas y tareas deberán referenciar US y FR | ✅ |
| 9.3/9.4 Revisión y controles | `npm run verify` seguirá siendo el gate previo a integración | ✅ |

**Resultado del gate**: APROBADO. No se introduce una dependencia nueva ni una capa no justificada.
Las decisiones visuales que deban desviarse de Figma deberán mantener WCAG 2.1 AA.

**Re-check post-diseño (Phase 1)**: el contrato de UI, el modelo de datos y la guía rápida deberán
confirmar la reutilización existente, la navegación SPA y la ausencia de persistencia.

## Contexto visual extraído de Figma

El frame `04 · Registro` muestra:

- fondo dividido en dos paneles;
- panel de marca con fondo degradado coral/naranja, logo KynWallet, titular
  "Comienza tu camino financiero.", texto de apoyo y tarjeta ilustrativa;
- formulario alineado a la derecha con título "Crea tu cuenta" y subtítulo
  "Completa tus datos para comenzar";
- nombre completo, correo electrónico, contraseña y confirmar contraseña;
- checkbox "Acepto los términos y condiciones";
- botón principal "Crear cuenta";
- separador "o regístrate con";
- botones secundarios Google y Apple;
- texto "¿Ya tienes cuenta? Inicia sesión";
- desktop con dos columnas y mobile con solo el formulario.

Se conservarán los tokens existentes de Figma y las variantes accesibles ya adoptadas por el login.
El comportamiento visual no debe transformarse en una pantalla de registro diferente.

## Decisiones técnicas

### 1. Routing ligero sin React Router

El proyecto no usa React Router ni una dependencia de routing. Para cumplir `/register` y `/login`
sin ampliar dependencias, se implementará una navegación mínima en `App.tsx` basada en
`window.location.pathname`, `history.pushState()` y el evento `popstate`.

- `/register` renderiza `RegistrationScreen`.
- `/login` renderiza `LoginScreen`.
- `/` se puede mantener como alias de `/login`.
- rutas desconocidas pueden conservar un comportamiento seguro hacia `/login`.
- enlaces internos usarán navegación SPA, no recargas completas.

En caso de que una implementación futura gestione muchas rutas, se deberá evaluar React Router con
una justificación y una nueva revisión de dependencias.

### 2. Cuenta compartida en memoria

Las cuentas ficticias existentes se cargan desde `VITE_DEMO_USERS`. El login y el registro deben
usar la misma colección de cuentas:

- `DemoAccount` seguirá representando correo normalizado, contraseña y nombre visible.
- El adaptador de infraestructura contendrá una colección mutable solo en memoria.
- El caso de registro añadirá una cuenta nueva si el correo no existe.
- El caso de autenticación buscará primero en esa misma colección.
- Al recargar, la colección volverá a contener únicamente las cuentas configuradas.

No se exponen contraseñas en logs ni en respuestas de UI.

### 3. Puertos y casos de uso

Se añadirá un puerto específico para el registro, por ejemplo `RegistrationGateway`, y un caso de uso
`registerUser`. Este caso no dependerá de React ni de detalles de navegación.

El adaptador in-memory podrá implementar ambos puertos de autenticación y registro, para evitar
duplicar cuentas o abrir dos fuentes de verdad.

También se podrá extender el adaptador existente `InMemoryAuthGateway` si conserva una única
responsabilidad: acceso de cuentas en memoria. Evitará un estado separado que pudiera perder
sincronización.

### 4. Validación cliente

Las reglas estarán centralizadas en `domain/validation.ts` o en funciones específicas de registro,
pero no se duplicarán entre componentes:

- nombre completo obligatorio y 1–80 caracteres;
- correo obligatorio, normalizado con trim y minúsculas, máximo 254 y formato válido;
- contraseña obligatoria de 8–128 caracteres;
- confirmación obligatoria y exactamente igual a la contraseña;
- términos obligatorios.

La validación se ejecutará al salir de cada campo y al enviar. Al enviar se marcan todos los campos
visitados y se mueve el foco al primer error.

### 5. Estado del registro

Se usará un reducer dedicado para el estado del formulario:

- `editing | submitting | success | unavailable`;
- valores de los cuatro campos;
- estado de `touched` por campo;
- errores inline visibles;
- aceptación de términos;
- aviso social;
- resultado global.

El éxito se gestionará como resultado del caso de uso y dispara la navegación mediante una API
probable de `App`; no se añadirá persistencia.

El estado de visibilidad de las contraseñas seguirá siendo local de `PasswordField`.

### 6. Contrato visual y accesible

Se reutilizarán:

- `TextField`;
- `PasswordField`;
- `Checkbox`;
- `Button`;
- `Alert`;
- `SocialButton`;
- `Divider`;
- `BrandPanel`, adaptado mediante props o una variante específica para el contenido del registro.

Los textos exactos serán "Crea tu cuenta", "Completa tus datos para comenzar",
"Crear cuenta", "Acepto los términos y condiciones", "o regístrate con",
"¿Ya tienes cuenta? Inicia sesión" y "Próximamente".

La alerta de éxito será visible en `/login` después del registro:
"Cuenta creada correctamente. Ya puedes iniciar sesión."

### 7. Responsive

- escritorio: 2 columnas;
- hasta 960 px: se oculta el panel de marca;
- desde 320 px: sin overflow horizontal;
- controles con altura y espaciado consistentes;
- foco visible y orden de tabulación lógico.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuarios/
├── plan.md
├── spec.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-register.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── main.tsx
├── App.tsx
├── domain/
│   ├── auth.ts
│   ├── registration.ts
│   ├── validation.ts
│   └── messages.ts
├── application/
│   ├── authenticate.ts
│   ├── registerUser.ts
│   └── ports/
│       ├── AuthGateway.ts
│       └── RegistrationGateway.ts
├── infrastructure/
│   ├── InMemoryAuthGateway.ts
│   ├── InMemoryRegistrationGateway.ts
│   └── loadDemoAccounts.ts
├── ui/
│   ├── components/
│   │   ├── Alert/
│   │   ├── Button/
│   │   ├── Checkbox/
│   │   ├── Divider/
│   │   ├── PasswordField/
│   │   ├── SocialButton/
│   │   └── TextField/
│   ├── layout/
│   │   └── BrandPanel/
│   ├── features/
│   │   ├── login/
│   │   └── register/
│   │       ├── RegisterScreen.tsx
│   │       ├── RegisterForm.tsx
│   │       ├── registerReducer.ts
│   │       ├── useRegisterForm.ts
│   │       └── RegisterForm.module.css
│   └── styles/
│       ├── tokens.css
│       └── global.css
└── test/
```

Las pruebas permanecerán junto al código, siguiendo el patrón existente (`*.test.ts` y
`*.test.tsx`). No se crea un directorio global `tests/`.

## Estrategia TDD

El desarrollo seguirá rojo → verde → refactorizar:

1. Pruebas de reglas puras para nombre, correo, contraseñas, confirmación y términos.
2. Pruebas del caso de uso de registro: éxito, correo duplicado y error inesperado.
3. Pruebas del adaptador compartido de cuentas: registro y autenticación posterior.
4. Pruebas del reducer: transición, toque de campos, carga y errores.
5. Pruebas RTL del formulario: roles, textos, foco, navegación y alertas.
6. Prueba de accesibilidad axe sobre `/register`.
7. Prueba visual/manual o automatizada mínima en 1440 px y 320 px.
8. Refactorización sin cambios de comportamiento.

Cada caso deberá referenciar US o FR, por ejemplo `US1-1`, `US2-4`, `FR-023`.

## Contractos esperados

Se documentará el contrato observable de la UI:

| Elemento | Comportamiento |
|---|---|
| `/register` | Renderiza el layout de registro |
| Nombre completo | `textbox` asociado a su etiqueta y error |
| Correo electrónico | `textbox` con `type=email` y `autocomplete=email` |
| Contraseña | campo oculto con `PasswordField` |
| Confirmar contraseña | campo oculto con `PasswordField` |
| Términos | `checkbox` "Acepto los términos y condiciones" |
| Crear cuenta | carga mientras registra; deshabilitado para envíos adicionales |
| Google/Apple | muestran `status` con "Próximamente" |
| Ir al login | navegación SPA exacta a `/login` |
| Registro válido | navegación a `/login` y aviso de éxito |

## Modelado de datos

### RegistrationData

```text
name: string
email: string
password: string
confirmPassword: string
acceptedTerms: boolean
```

### RegistrationResult

Variantes esperadas:

- `success` con `displayName`;
- `duplicate-email`;
- `unavailable`.

### RegisterState

```text
status: editing | submitting | unavailable
values: nombre, correo, contraseña y confirmación
touched: nombre, correo, contraseña y confirmación
fieldErrors: errores visibles
acceptedTerms: boolean
notice: string | null
```

El estado no incluye la contraseña en logs ni persistencia. La confirmación no forma parte de
`DemoAccount`.

## Integration Points

- `main.tsx` seguirá siendo la raíz de composición.
- `InMemoryAuthGateway` y el registro compartido deberán inicializarse una sola vez para que una
  cuenta creada pueda usarse inmediatamente en el login.
- `App.tsx` resolverá `/`, `/login` y `/register`.
- `LoginForm` deberá recibir opcionalmente el aviso de éxito y limpiarlo al modificar credenciales.
- `BrandPanel` debe aceptar contenido configurable o utilizar una variante reutilizable para mostrar
  el texto y título del frame 04 sin duplicar estructura.

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa rechazada |
|---|---|---|
| Routing mínimo manual en vez de React Router | Rutas simples y ausencia de dependencia existente | Añadir React Router es KISS para pocas rutas; un router ligero evitaría una dependencia nueva |
| Ajustes de contraste derivados de Figma | Los textos, botones y bordes originales pueden no alcanzar WCAG AA | Reproducir exactamente los colores en textos pequeños incumple Constitución 8.4 |
| Cuentas creadas en memoria | FR-014 exige disponibilidad durante la SPA | localStorage o cookies comprometerían la ausencia de persistencia |

## Verification Plan

Antes de integrar:

- `npm run lint`;
- `npm run format`;
- `npm run typecheck`;
- `npm test`;
- `npm run test:coverage`;
- `npm run build`;
- `npm run audit:deps`;
- `npm run audit:licenses`;
- `npm run scan:secrets`;
- revisión manual en 1440 px y 320 px;
- prueba visual frente al frame `04 · Registro`;
- prueba de navegación directa y navegación de retorno;
- prueba de accesibilidad con axe.

El script `npm run verify` será el control final.
