# Data Model: Pantalla de Registro de KynWallet

Fase 1 de [plan.md](./plan.md). Complementa
[`specs/001-login-billetera/data-model.md`](../001-login-billetera/data-model.md): `DemoAccount`,
`LoginCredentials` y `AuthResult` no cambian.

## RegistrationData (dominio, valor)

Lo que el usuario ingresa en el formulario. No se persiste.

| Campo | Tipo | Regla (FR) | Mensaje si falla |
|---|---|---|---|
| `fullName` | string | Obligatorio tras recortar los espacios periféricos; ≤ 100 caracteres (FR-004) | "Ingresa tu nombre completo" / "El nombre no puede superar 100 caracteres" |
| `email` | string | Obligatorio, formato válido, ≤ 254 caracteres; se normaliza con `normalizeEmail` (FR-005) | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| `password` | string | 8–128 caracteres, sin recortar (FR-006) | "Ingresa una contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| `confirmPassword` | string | Obligatoria e idéntica a `password`, con distinción de mayúsculas y espacios (FR-007) | "Confirma tu contraseña" / "Las contraseñas no coinciden" |
| `acceptedTerms` | boolean | Debe ser `true` (FR-008) | "Debes aceptar los términos y condiciones" |

`validateRegistration(data): RegistrationErrors` devuelve
`Partial<Record<keyof RegistrationData, string>>`, o `{}` si todo es válido. El orden de
las claves es el orden visual de los campos y lo usa la UI para enfocar el primer error
(FR-010).

Precedencia dentro de un campo: el error de obligatorio va antes que el de formato o longitud.
La regla de coincidencia solo se evalúa si la confirmación no está vacía.

## NewAccount (dominio, valor)

Lo que el caso de uso entrega al gateway, después de normalizar:

| Campo | Origen |
|---|---|
| `fullName` | `RegistrationData.fullName.trim()` |
| `email` | `normalizeEmail(RegistrationData.email)` |
| `password` | `RegistrationData.password`, sin alterar |

`confirmPassword` y `acceptedTerms` no llegan al gateway.

En el almacén, una cuenta registrada se guarda como `DemoAccount`, con
`displayName = fullName`. Así el login de la 001 la autentica sin cambios en `AuthResult`, y la
bienvenida muestra el nombre registrado (US1-6).

## RegistrationResult (dominio, unión discriminada)

```ts
type RegistrationResult =
  | { kind: 'created'; email: string }   // email normalizado, para precargar el login
  | { kind: 'email-unavailable' }        // FR-014a, sin confirmar que el correo existe
  | { kind: 'unavailable' };             // configuración inválida o excepción (FR-016)
```

## Cuenta en el almacén (infraestructura)

`InMemoryAccountStore` guarda `DemoAccount[]`, que son las cuentas de configuración más las
creadas en la sesión.

| Regla | Detalle |
|---|---|
| Unicidad | El `email` normalizado es único entre las cuentas demo y las de la sesión |
| Vida útil | Desde `add` hasta que se recarga la página (FR-014) |
| Disponibilidad | Si la configuración demo es `null`, el almacén no está disponible y no acepta altas |
| Privacidad | Nunca se serializa, se registra ni se expone. La contraseña solo se compara (FR-015) |

## RegistrationNotice (UI, valor efímero)

| Campo | Tipo | Descripción |
|---|---|---|
| `email` | string | Correo normalizado que se precarga en el login |

Vive en el estado de `App`. Se crea con `created`, lo consume `LoginScreen` y se borra cuando la
ruta deja de ser `/login`. No contiene contraseña ni nombre (research R4).

## Route (UI)

`'login' | 'register'`. Se deriva de `location.pathname` con `resolveRoute` (ver
[contracts/routing.md](./contracts/routing.md)).

## RegisterFormState (UI, máquina de estados)

```text
                 submit (con errores)
           ┌─────────────────────────────┐
           ▼                             │
  ┌───────────────┐  submit (válido)  ┌──┴───────────┐
  │    editing    │──────────────────▶│  submitting  │
  └───────────────┘                   └──────┬───────┘
     ▲     ▲                                 │
     │     │       email-unavailable /       │  created
     │     │       unavailable               ▼
     │     └────────────────────────── (vuelve a editing    onRegistered(email)
     │                                  con error y         → App navega a /login
     │                                  contraseñas vacías)
     └── editar un campo limpia submitError y emailTaken
```

| Campo | Tipo | Descripción |
|---|---|---|
| `status` | `'editing' \| 'submitting'` | No hay estado final: con `created` el componente se desmonta al navegar |
| `values` | `{ fullName, email, password, confirmPassword }` | Valores de texto |
| `acceptedTerms` | boolean | Estado de la casilla (FR-023) |
| `touched` | `{ fullName, email, password, confirmPassword, acceptedTerms }` | Elementos visitados (validación al salir, FR-009) |
| `fieldErrors` | `RegistrationErrors` | Errores visibles: los de validación de elementos tocados más `emailTaken` |
| `emailTaken` | boolean | Resultado `email-unavailable`; se limpia al editar el correo |
| `submitError` | `'unavailable' \| null` | Mensaje global "No pudimos crear tu cuenta. Intenta más tarde." |
| `notice` | `string \| null` | Aviso "Próximamente" (FR-019); se limpia en `submit` |

El estado de visibilidad de cada contraseña es local de cada `PasswordField`; son
independientes (US4-3).

**Transiciones clave**:

- **`change`**: actualiza el valor y recalcula los errores visibles de los elementos tocados.
  Si cambia `password` y `confirmPassword` ya fue tocada, se recalcula la coincidencia
  (US2-5).
- **`blur`**: marca el campo como tocado y muestra su error (US2-2, 2-3 y 2-4).
- **`toggleTerms`**: actualiza la casilla, la marca como tocada y quita o pone su error (US2-7).
- **`submit` con errores**: marca todo como tocado y sigue en `editing`. La vista enfoca el
  primer error en orden visual (US2-1).
- **`submit` válido**: pasa a `submitting` e ignora envíos repetidos (US1-2, Edge Cases).
- **`result`**:
  - `created`: la vista llama a `onRegistered(email)`; el reducer no cambia.
  - `email-unavailable`: vuelve a `editing` con `emailTaken = true` y las contraseñas
    vacías; la vista enfoca el correo (US1-8).
  - `unavailable`: vuelve a `editing` con `submitError` y las contraseñas vacías.

## Cambios en LoginFormState (feature 001)

- `initialLoginState` se convierte en `createInitialLoginState(email = '')` para precargar el
  correo (FR-013). Sin argumento, el estado es idéntico al actual.
- `logout` sigue volviendo al estado vacío, sin correo precargado (FR-009a de la 001).
- El aviso de éxito no forma parte del reducer: `LoginForm` lo recibe como prop y lo muestra
  hasta el primer envío. Para eso hay una bandera local, `successVisible`, que pasa a `false`
  en `submit`.
