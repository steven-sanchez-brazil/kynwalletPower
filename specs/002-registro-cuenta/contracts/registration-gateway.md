# Contract: RegistrationGateway y almacén de cuentas compartido

Interfaz entre la capa de aplicación y la infraestructura (Constitución 2.4, 2.5, 3.4). La UI
recibe el caso de uso `RegisterAccount` por inyección desde `src/main.tsx` y nunca conoce el
almacén.

```ts
// src/domain/registration.ts
export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};
export type NewAccount = { fullName: string; email: string; password: string };
export type RegistrationResult =
  | { kind: 'created'; email: string }
  | { kind: 'email-unavailable' }
  | { kind: 'unavailable' };

// src/application/ports/RegistrationGateway.ts
export interface RegistrationGateway {
  register(account: NewAccount): Promise<RegistrationResult>;
}

// src/application/registerAccount.ts
export type RegisterAccount = (data: RegistrationData) => Promise<RegistrationResult>;
export function createRegisterAccount(gateway: RegistrationGateway): RegisterAccount;
```

## Caso de uso `registerAccount`

| # | Dado | Resultado |
|---|---|---|
| U1 | Datos que no pasan `validateRegistration` (defensa en el límite, Constitución 5.1) | `unavailable`, sin llamar al gateway. La UI nunca llega aquí, porque valida antes |
| U2 | Datos válidos | Llama a `gateway.register` con `{ fullName: trim, email: normalizeEmail, password }` y devuelve su resultado |
| U3 | El gateway lanza una excepción o rechaza la promesa | `unavailable`; la promesa del caso de uso NO DEBE rechazarse |
| U4 | Cualquier caso | `confirmPassword` y `acceptedTerms` no se envían al gateway; nada se registra en la consola |

## Comportamiento obligatorio de toda implementación de `RegistrationGateway`

| # | Dado | Resultado |
|---|---|---|
| R1 | Correo nuevo (normalizado) y almacén disponible | Agrega la cuenta (`displayName = fullName`) y devuelve `created` con el correo normalizado |
| R2 | Correo de una cuenta demo, sin distinguir mayúsculas | `email-unavailable`; no modifica el almacén |
| R3 | Correo de una cuenta creada antes en la sesión | `email-unavailable` (igual que R2) |
| R4 | Almacén no disponible (configuración demo inválida) | `unavailable` |
| R5 | Excepción interna | `unavailable`; la promesa NO DEBE rechazarse |
| R6 | R1, R2 y R3 | Misma espera simulada (`delayMs`, 1000 por defecto) antes de responder, para no revelar si el correo existe |
| R7 | Cualquier caso | NO DEBE registrar la contraseña ni incluirla en el resultado |

## `InMemoryAccountStore` (infraestructura)

```ts
new InMemoryAccountStore(initial: readonly DemoAccount[] | null)

isAvailable(): boolean                          // false si initial === null
findByEmail(email: string): DemoAccount | undefined // compara con normalizeEmail
add(account: DemoAccount): void                 // lanza un error si no está disponible o si el correo ya existe
```

- Copia `initial` al construirse; mutar el arreglo original no afecta al almacén.
- `add` normaliza el correo antes de guardar.
- Lo crea una única vez `main.tsx` y lo comparten los dos gateways:

```ts
const store = new InMemoryAccountStore(loadDemoAccounts(import.meta.env.VITE_DEMO_USERS));
const authenticate = createAuthenticate(new InMemoryAuthGateway(store));
const registerAccount = createRegisterAccount(new InMemoryRegistrationGateway(store));
```

## Cambio en `InMemoryAuthGateway` (feature 001)

- **Antes**: `new InMemoryAuthGateway(accounts: DemoAccount[] | null, options?)`.
- **Después**: `new InMemoryAuthGateway(store: InMemoryAccountStore, options?)`.
- **Contrato C1–C6 de la 001** ([auth-gateway.md](../../001-login-billetera/contracts/auth-gateway.md)):
  no cambia. C4 ("configuración ausente o inválida") pasa a ser "`store.isAvailable()` es
  `false`".
- **Nuevo C7**: una cuenta agregada al almacén por el registro se autentica igual que una cuenta
  demo (US1-6).
