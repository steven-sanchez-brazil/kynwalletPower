# Data Model: Registro de Usuarios

Todas las entidades viven en memoria del navegador. No hay persistencia (spec, Fuera de alcance).

## RegistrationForm (dominio · `src/domain/registration.ts`)

Valores tal como los escribe el usuario.

| Campo | Tipo | Regla (spec) | Mensaje de error |
|---|---|---|---|
| `fullName` | string | Obligatorio tras `trim` (FR-003) | `FULL_NAME_REQUIRED` "Ingresa tu nombre completo" |
| | | 2–80 caracteres tras `trim`; patrón `^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$` | `FULL_NAME_INVALID` "Ingresa un nombre válido" |
| `email` | string | Obligatorio tras `trim` (FR-004) | `EMAIL_REQUIRED` (existente) |
| | | Formato y ≤ 254 (regla existente `isValidEmail`) | `EMAIL_INVALID` (existente) |
| `password` | string | Obligatoria, sin `trim` (FR-005) | `PASSWORD_REQUIRED` (existente) |
| | | ≥ 8 | `PASSWORD_TOO_SHORT` (existente) |
| | | ≤ 128 | `PASSWORD_TOO_LONG` (existente) |
| `confirmPassword` | string | Obligatoria (FR-006) | `CONFIRM_PASSWORD_REQUIRED` "Confirma tu contraseña" |
| | | Idéntica a `password` | `PASSWORDS_MISMATCH` "Las contraseñas no coinciden" |
| `acceptedTerms` | boolean | `true` (FR-002, FR-007) | `TERMS_REQUIRED` "Debes aceptar los términos y condiciones" |

`validateRegistration(form): RegistrationErrors` devuelve `{}` si todo es válido; como máximo un
mensaje por campo, en el orden de las filas.

`FULL_NAME_MAX_LENGTH = 80` y `FULL_NAME_MIN_LENGTH = 2` son la fuente única; `loadDemoAccounts`
reutiliza el máximo para `displayName`.

## RegistrationRequest (dominio)

Lo que se envía al caso de uso. `confirmPassword` no forma parte (spec, Key Entities).

| Campo | Normalización (aplicación) |
|---|---|
| `fullName` | `trim` |
| `email` | `normalizeEmail` (`trim` + minúsculas) |
| `password` | Sin cambios |

## RegistrationResult (dominio)

```ts
type RegistrationResult = { kind: 'success' } | { kind: 'email-taken' } | { kind: 'unavailable' };
```

## Account (existente: `DemoAccount`)

`{ email, password, displayName }`. Una cuenta registrada se guarda con `displayName = fullName`
normalizado. El correo es único (comparado normalizado).

## RegisterFormState (UI · `src/ui/features/register/registerReducer.ts`)

| Campo | Tipo | Descripción |
|---|---|---|
| `status` | `'editing' \| 'submitting'` | `submitting` bloquea envíos duplicados (FR-010) |
| `values` | `{ fullName, email, password, confirmPassword }` | Texto de los campos |
| `acceptedTerms` | boolean | Estado de la casilla |
| `touched` | Record por campo + `acceptedTerms` | Un error solo es visible si el campo fue tocado (FR-008) |
| `fieldErrors` | `RegistrationErrors` | Errores visibles; incluye `email = EMAIL_TAKEN` tras FR-012 |
| `emailTaken` | boolean | Se limpia al editar el correo |
| `submitError` | `'unavailable' \| null` | Mensaje global (FR-013) |
| `notice` | string \| null | "Próximamente" (FR-015) |

### Transiciones

```text
editing --change/blur/toggleTerms--> editing          (recalcula errores visibles)
editing --submit con errores-------> editing          (toca todo; foco al primer error, FR-009)
editing --submit válido------------> submitting
submitting --result success--------> (la vista llama onRegistered; App navega a /login)
submitting --result email-taken----> editing          (error en correo; vacía contraseñas y las marca no tocadas, FR-014)
submitting --result unavailable----> editing          (submitError; vacía contraseñas, FR-014)
```

## AppState (UI · `src/App.tsx`)

| Campo | Descripción |
|---|---|
| `route` | `'login' \| 'register'`, derivado de la URL (`useRoute`) |
| `flash` | Mensaje de éxito pendiente para el login; se limpia en la siguiente navegación (R2) |
