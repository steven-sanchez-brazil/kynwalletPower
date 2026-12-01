# Data Model: Pantalla de Registro de KynWallet

**Feature**: `002-registro-billetera` | **Date**: 2026-12-01

No hay persistencia: todo vive en memoria durante la sesión del navegador y se pierde al recargar
(FR-015). Las reglas heredadas de 001 están en
[001 `data-model.md`](../001-login-billetera/data-model.md).

## RegistrationInput (dominio, valor)

Datos ingresados en el formulario.

| Campo | Tipo | Reglas de validación | Mensaje |
|---|---|---|---|
| `fullName` | string | Vacío tras normalizar | "Ingresa tu nombre completo" |
| | | < 2 caracteres | "El nombre debe tener al menos 2 caracteres" |
| | | > 80 caracteres | "El nombre no puede superar 80 caracteres" |
| | | No cumple `^[\p{L}\p{M}][\p{L}\p{M}'’ .-]*$` | "El nombre solo puede incluir letras, espacios, apóstrofes, guiones y puntos" |
| `email` | string | Las mismas de 001: vacío, formato, > 254 | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| `password` | string | Las mismas de 001: vacía, < 8, > 128 (sin recortar) | "Ingresa tu contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| `confirmPassword` | string | Vacía | "Confirma tu contraseña" |
| | | Distinta de `password` (comparación exacta) | "Las contraseñas no coinciden" |
| `acceptedTerms` | boolean | `false` | "Debes aceptar los términos y condiciones" |

- `normalizeName(name)` recorta y colapsa los espacios internos; la validación del nombre usa el
  valor normalizado (research R3).
- `validateRegistration(input) → RegistrationErrors` es una función pura; `{}` significa válido.
  Reutiliza `validateEmail` y `validatePassword` de `domain/validation.ts`.
- Orden de las claves de `RegistrationErrors` y del foco: `fullName`, `email`, `password`,
  `confirmPassword`, `acceptedTerms`.

## RegistrationResult (dominio, unión discriminada)

| Variante | Datos | Origen |
|---|---|---|
| `success` | `displayName` | Cuenta creada |
| `email-taken` | — | El correo normalizado ya existe en la colección (demostración o sesión) |
| `unavailable` | — | Configuración de demostración ausente o inválida, o error inesperado (FR-023) |

## Cuenta registrada (dominio)

Se representa con el tipo existente `DemoAccount` (`email`, `password`, `displayName`): misma forma y
mismas invariantes que una cuenta de demostración.

| Campo | Regla |
|---|---|
| `email` | Normalizado (trim + minúsculas); único en la colección completa |
| `password` | 8–128 caracteres; en memoria y sin hash (research R4); no se registra ni se muestra |
| `displayName` | Nombre normalizado (2–80 caracteres) |

**Colección compartida**: un único arreglo mutable en memoria, creado en `main.tsx` por
`loadDemoAccounts`, que contiene primero las cuentas de demostración y después las registradas en la
sesión. `InMemoryAuthGateway` lo lee y `InMemoryRegistrationGateway` lo amplía
([contrato](./contracts/register-gateway.md)). Si `loadDemoAccounts` devuelve `null`, no hay colección
y ambos gateways responden `unavailable`.

## RegisterFormState (UI, máquina de estados)

```text
                 submit (con errores)
          ┌───────────────────────────────┐
          ▼                               │
 ┌──────────────┐  submit (válido)   ┌────┴─────────┐
 │   editing    │───────────────────▶│  submitting  │
 └──────────────┘                    └──────┬───────┘
   ▲   ▲                       success      │  email-taken / unavailable
   │   │          ┌─────────────┐◀──────────┤
   │   │          │ registered  │           ▼
   │   │          └──────┬──────┘     ┌──────────────┐
   │   │                 │            │ submitError  │
   │   └─ edición de un campo/casilla ┤  (mensaje)   │
   │                     │            └──────────────┘
   └───── onGoToLogin ───┘ (la vista se desmonta)
```

| Campo | Tipo | Descripción |
|---|---|---|
| `status` | `'editing' \| 'submitting' \| 'submitError' \| 'registered'` | Estado actual |
| `values` | `{ fullName, email, password, confirmPassword }` | Valores de los campos |
| `acceptedTerms` | boolean | Estado de la casilla |
| `touched` | `{ fullName, email, password, confirmPassword, acceptedTerms }` | Campo visitado (validación al salir, FR-008) |
| `fieldErrors` | `RegistrationErrors` | Errores visibles (solo de campos tocados) |
| `submitError` | `'email-taken' \| 'unavailable' \| null` | Mensaje global (rol de alerta) |
| `registeredName` | `string \| null` | Nombre normalizado en `registered` |
| `notice` | `string \| null` | Aviso "Función no disponible en esta demostración" (FR-017) |

**Transiciones clave**:

- `change` → recalcula los errores visibles de los campos tocados; si cambia `password`, la
  confirmación se reevalúa (FR-006); limpia `submitError`; en `submitError` vuelve a `editing`.
- `blur` / marcar la casilla → marca el campo como tocado y muestra su error si lo hay.
- `submit` con errores → sigue en `editing`, todo queda tocado y el foco va al primer campo con
  error (FR-009).
- `submit` válido → `submitting`; los envíos adicionales se ignoran (FR-010). Se limpia `notice`.
- `email-taken` → `submitError`; conserva `fullName` y `email`, vacía las dos contraseñas y el foco
  va al correo (FR-013).
- `unavailable` → `submitError`; conserva `fullName` y `email` y vacía las contraseñas (FR-023).
- `success` → `registered` con el nombre normalizado; el foco va al mensaje de confirmación (FR-011).

## AppView (UI)

`'login' | 'register'`, estado local de `App`. Valor inicial `'login'` (recarga → login, FR-016).
`login → register` cuando se activa "Regístrate"; `register → login` con "Inicia sesión" o "Ir a
iniciar sesión". No se conservan datos entre vistas (los formularios se desmontan).
