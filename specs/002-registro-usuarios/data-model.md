# Data Model: Registro de Usuarios

**Feature**: `002-registro-usuarios` | **Date**: 2026-12-01

Todos los tipos viven en el dominio (`src/domain/`) salvo los estados de UI. No hay
persistencia: las cuentas existen solo en memoria durante la sesión de uso.

## Entidades de dominio

### Account (nuevo, `domain/account.ts`)

| Campo | Tipo | Regla |
|---|---|---|
| `email` | `string` | Normalizado (`trim` + minúsculas); identificador único; formato válido; ≤ 254 |
| `password` | `string` | 8–128 caracteres, sin recortar; nunca se registra ni se muestra |
| `displayName` | `string` | Nombre completo con `trim`; 2–100; lista de permitidos (R6 de research) |
| `role` | `'Cliente'` | Fijado por el sistema (FR-024); no proviene del formulario |

Relación con `DemoAccount` (existente, `domain/auth.ts`): `DemoAccount` es la forma de la
configuración externa (`VITE_DEMO_USERS`, sin rol). El almacén convierte cada `DemoAccount` en
`Account` con `role: 'Cliente'`.

### RegistrationData (nuevo, `domain/registration.ts`)

Entrada cruda del formulario (antes de normalizar). No contiene rol.

| Campo | Tipo | Validación | Mensaje de error |
|---|---|---|---|
| `fullName` | `string` | obligatorio (tras `trim`); 2–100; `^[\p{L}\p{M}' .-]+$` | vacío: "Ingresa tu nombre completo"; resto: "Ingresa un nombre válido" |
| `email` | `string` | obligatorio; formato; ≤ 254 | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| `password` | `string` | obligatoria; 8–128 | "Ingresa tu contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| `confirmPassword` | `string` | obligatoria; igual a `password` | "Confirma tu contraseña" / "Las contraseñas no coinciden" |
| `acceptedTerms` | `boolean` | debe ser `true` | "Debes aceptar los términos y condiciones" |

`RegistrationErrors = Partial<Record<keyof RegistrationData, string>>`.

### Funciones de dominio

| Función | Descripción |
|---|---|
| `validateRegistration(data): RegistrationErrors` | Reglas anteriores; `{}` si es válido. Reutiliza `isValidEmail`, `normalizeEmail`, `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` |
| `createCustomerAccount(data): Account` | Precondición: datos válidos. Devuelve una cuenta con `email` normalizado, `displayName` recortado, `role: 'Cliente'`; copia solo propiedades conocidas (ignora un `role` u otras propiedades extra) |

## Resultados (contratos entre capas)

| Tipo | Capa | Valores |
|---|---|---|
| `RegistrationOutcome` (gateway) | aplicación (puerto) | `{ kind: 'created' }` \| `{ kind: 'email-taken' }` \| `{ kind: 'unavailable' }` |
| `RegisterResult` (caso de uso → UI) | aplicación | `{ kind: 'success' }` \| `{ kind: 'invalid'; errors: RegistrationErrors }` \| `{ kind: 'rejected' }` \| `{ kind: 'unavailable' }` |
| `RegistrationEvent` | aplicación (puerto de log) | `{ type: 'account-created' \| 'validation-failed' \| 'account-exists' \| 'service-unavailable'; at: string }` |

Correspondencia (caso de uso):

| Resultado interno | Evento | `RegisterResult` hacia la UI |
|---|---|---|
| validación fallida | `validation-failed` | `invalid` con errores |
| `created` | `account-created` | `success` |
| `email-taken` | `account-exists` | `rejected` (sin causa) |
| `unavailable` o excepción | `service-unavailable` | `unavailable` |

El tipo `RegistrationEvent` no tiene campos para nombre, correo ni contraseña: es imposible
incluirlos por construcción (FR-025).

## Infraestructura

### InMemoryAccountStore (nuevo)

- Estado: `accounts: Account[] | null` (`null` = configuración de demostración inválida →
  servicio no disponible).
- Operaciones: `isAvailable()`, `findByEmail(email)` (compara con `normalizeEmail`),
  `add(account)` (devuelve `false` si el correo ya existe).
- Ciclo de vida: se crea una vez en `main.tsx` con `loadDemoAccounts(...)`; se pierde al recargar.

## Estado de UI

### RegisterFormState (`ui/features/register/registerReducer.ts`)

| Campo | Tipo |
|---|---|
| `status` | `'editing' \| 'submitting'` |
| `values` | `{ fullName; email; password; confirmPassword: string; acceptedTerms: boolean }` |
| `touched` | por campo, `Record<Field, boolean>` |
| `fieldErrors` | `RegistrationErrors` visibles (solo campos tocados o tras enviar) |
| `formError` | `'rejected' \| 'unavailable' \| null` |
| `notice` | `string \| null` ("Próximamente") |

Transiciones:

```text
editing --change/blur--------> editing (recalcula errores visibles; limpia formError)
editing --submit (con errores)-> editing (touched=todos; fieldErrors; foco al primero)
editing --submit (válido)-----> submitting
submitting --result.success---> (la pantalla invoca onRegistered → navegación a /login)
submitting --result.rejected--> editing, formError='rejected' (valores conservados)
submitting --result.unavailable> editing, formError='unavailable' (valores conservados)
submitting --submit-----------> submitting (ignorado: un solo intento en curso)
```

### Estado de aplicación (`App.tsx`)

| Campo | Tipo | Regla |
|---|---|---|
| `route` | `'/login' \| '/registro'` | derivado de `location.pathname` por `useRoute()` |
| `registrationNotice` | `boolean` | `true` solo tras un registro exitoso; se limpia en cualquier otra navegación o recarga |
