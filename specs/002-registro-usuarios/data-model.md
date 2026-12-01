# Data Model: Registro de Usuarios

## Dominio (`src/domain/registration.ts`)

### RegistrationForm

Datos ingresados en el formulario. No se persiste.

| Campo | Tipo | Regla (mensaje) |
|---|---|---|
| `fullName` | string | Obligatorio tras recortar ("Ingresa tu nombre completo"); ≤ 80 ("El nombre no puede superar 80 caracteres") |
| `email` | string | Reglas de 001: obligatorio, formato, ≤ 254 |
| `password` | string | Reglas de 001: obligatoria, 8–128, sin recortar |
| `confirmPassword` | string | Obligatoria ("Confirma tu contraseña"); igual a `password` ("Las contraseñas no coinciden") |
| `acceptedTerms` | boolean | `true` ("Debes aceptar los términos y condiciones") |

`validateRegistration(form): RegistrationErrors` → `Partial<Record<keyof RegistrationForm, string>>`.

### NewAccount

`{ fullName: string; email: string; password: string }` — lo que se envía al puerto. El caso de
uso normaliza: `email` con `normalizeEmail`, `fullName` con `trim()`.

### RegistrationResult

```ts
type RegistrationResult = { kind: 'success' } | { kind: 'email-taken' } | { kind: 'unavailable' };
```

### Cuenta de cliente

Se guarda como `DemoAccount` (`email`, `password`, `displayName = fullName`), en el mismo arreglo
que las cuentas de demostración.

## UI (`src/ui/features/register/registerReducer.ts`)

### RegisterFormState

| Campo | Descripción |
|---|---|
| `status` | `'editing' \| 'submitting'` |
| `values` | `RegistrationForm` |
| `touched` | por campo; los errores solo se muestran en campos tocados (FR-008) |
| `fieldErrors` | errores visibles (validación + `email-taken`) |
| `emailTaken` | `true` tras `email-taken`; se limpia al cambiar el correo |
| `formError` | `'unavailable' \| null` (FR-022) |
| `notice` | texto de aviso ("Próximamente") o `null` |

### Transiciones

| Acción | Efecto |
|---|---|
| `change(field, value)` | actualiza valor, recalcula errores visibles; limpia `formError`; si `field = email` limpia `emailTaken` |
| `blur(field)` | marca tocado, recalcula errores visibles |
| `toggleTerms(checked)` | actualiza `acceptedTerms`, recalcula errores visibles |
| `submit` | marca todo tocado; con errores → `editing`; sin errores → `submitting` (ignorado si ya está en `submitting`) |
| `result success` | sin cambio de estado (la vista navega a `/login`) |
| `result email-taken` | `editing`, `emailTaken = true`, vacía contraseña y confirmación y las marca no tocadas |
| `result unavailable` | `editing`, `formError = 'unavailable'`, vacía contraseña y confirmación y las marca no tocadas |
| `showNotice(msg)` | `notice = msg` |

## Navegación (`src/App.tsx`)

| Estado | Descripción |
|---|---|
| `path` | ruta actual (`usePath`) |
| `flash` | mensaje de éxito pendiente de mostrar en `/login`, o `null`; se limpia al cambiar de ruta por Atrás/Adelante |
