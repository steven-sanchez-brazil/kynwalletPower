# Contract: Puertos de registro (RegistrationGateway y RegistrationEventLogger)

Interfaces entre la capa de aplicación y la infraestructura (Constitución 2.5, 3.4). La UI recibe
el caso de uso `registerUser` por inyección desde la raíz de composición (`src/main.tsx`) y nunca
conoce los adaptadores.

```ts
// src/domain/account.ts
export type UserRole = 'Cliente';
export type Account = { email: string; password: string; displayName: string; role: UserRole };

// src/domain/registration.ts
export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};
export type RegistrationErrors = Partial<Record<keyof RegistrationData, string>>;

// src/application/ports/RegistrationGateway.ts
export type RegistrationOutcome =
  | { kind: 'created' }
  | { kind: 'email-taken' }
  | { kind: 'unavailable' };
export interface RegistrationGateway {
  register(account: Account): Promise<RegistrationOutcome>;
}

// src/application/ports/RegistrationEventLogger.ts
export type RegistrationEvent = {
  type: 'account-created' | 'validation-failed' | 'account-exists' | 'service-unavailable';
  at: string; // ISO-8601
};
export interface RegistrationEventLogger {
  log(event: RegistrationEvent): void;
}

// src/application/registerUser.ts
export type RegisterResult =
  | { kind: 'success' }
  | { kind: 'invalid'; errors: RegistrationErrors }
  | { kind: 'rejected' }
  | { kind: 'unavailable' };
export type RegisterUser = (data: RegistrationData) => Promise<RegisterResult>;
export function createRegisterUser(deps: {
  gateway: RegistrationGateway;
  logger: RegistrationEventLogger;
  now: () => Date;
}): RegisterUser;
```

## Comportamiento obligatorio de `registerUser` (caso de uso)

| # | Dado | Resultado | Evento registrado |
|---|---|---|---|
| U1 | Datos con cualquier error de validación | `invalid` con `errors`; **no** se llama al gateway | `validation-failed` |
| U2 | Datos válidos y gateway `created` | `success` | `account-created` |
| U3 | Datos válidos y gateway `email-taken` | `rejected` (sin causa ni campo) | `account-exists` |
| U4 | Datos válidos y gateway `unavailable` | `unavailable` | `service-unavailable` |
| U5 | El gateway lanza o rechaza la promesa | `unavailable`; la promesa NO DEBE rechazarse | `service-unavailable` |
| U6 | Objeto de entrada con propiedades extra (p. ej., `role: 'admin'`) | La cuenta enviada al gateway tiene `role: 'Cliente'` y ninguna propiedad extra | según U2–U4 |
| U7 | Correo con mayúsculas o espacios periféricos | El gateway recibe el correo normalizado | según U2–U4 |
| U8 | Cualquier caso | Ningún evento ni resultado contiene nombre, correo ni contraseña; un solo evento por intento | — |

## Comportamiento obligatorio de todo `RegistrationGateway`

| # | Dado | Resultado |
|---|---|---|
| G1 | Correo no existente (comparación normalizada) | `created`; la cuenta queda disponible para `AuthGateway` |
| G2 | Correo ya existente (cuenta de demostración o registrada) | `email-taken`; el almacén no cambia |
| G3 | Almacén no disponible (configuración inválida) | `unavailable` |
| G4 | Cualquier excepción interna | `unavailable`; la promesa NO DEBE rechazarse |
| G5 | Cualquier caso | NO DEBE registrar ni devolver la contraseña |
| G6 | G1, G2 y G3 | Misma espera simulada (`delayMs`, 1000 por defecto) |

## Comportamiento obligatorio de todo `RegistrationEventLogger`

| # | Regla |
|---|---|
| L1 | `log` NO DEBE lanzar excepciones (captura sus errores internos) |
| L2 | Emite un registro estructurado de una línea (JSON) con exactamente `type` y `at` |
| L3 | NO DEBE añadir campos con valores ingresados por el usuario |

## Implementaciones de la demostración

```ts
// src/infrastructure/InMemoryAccountStore.ts
new InMemoryAccountStore(accounts: readonly DemoAccount[] | null)
// src/infrastructure/InMemoryAuthGateway.ts   (refactor: recibe el almacén)
new InMemoryAuthGateway(store: InMemoryAccountStore, options?: { delayMs?: number })
// src/infrastructure/InMemoryRegistrationGateway.ts
new InMemoryRegistrationGateway(store: InMemoryAccountStore, options?: { delayMs?: number })
// src/infrastructure/ConsoleRegistrationEventLogger.ts
new ConsoleRegistrationEventLogger()
```

Las pruebas usan `delayMs: 0` o temporizadores falsos; una prueba de composición verifica que la
espera por defecto sea exactamente 1000 ms (FR-011, aclaración 5).

## Prueba de contrato compartida

Una suite parametrizable (`registrationGatewayContract(factory)`) ejecuta G1–G6 sobre
`InMemoryRegistrationGateway` y sobre cualquier implementación futura. Otra suite análoga ejecuta
C1–C6 de [001 · auth-gateway](../../001-login-billetera/contracts/auth-gateway.md) sobre
`InMemoryAuthGateway` tras el refactor, más el caso "cuenta registrada puede autenticarse"
(FR-013).
