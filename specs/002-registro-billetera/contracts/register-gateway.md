# Contract: RegistrationGateway (puerto de registro)

Interfaz entre la capa de aplicación y la infraestructura (Constitución 2.4, 2.5, 3.4). Es un puerto
propio, separado de `AuthGateway` (contrato en
[001](../../001-login-billetera/contracts/auth-gateway.md)), para que cada consumidor dependa solo de
lo que usa. La UI recibe el caso de uso `register` por inyección desde la raíz de composición
(`src/main.tsx`).

```ts
// src/application/ports/RegistrationGateway.ts
export interface RegistrationGateway {
  register(account: DemoAccount): Promise<RegistrationResult>;
}

// src/domain/registration.ts
export type RegistrationResult =
  | { kind: 'success'; displayName: string }
  | { kind: 'email-taken' }
  | { kind: 'unavailable' };

// src/application/register.ts
export type RegistrationRequest = { fullName: string; email: string; password: string };
export type Register = (request: RegistrationRequest) => Promise<RegistrationResult>;
export function createRegister(gateway: RegistrationGateway): Register;
```

`DemoAccount` (`{ email, password, displayName }`, de `src/domain/auth.ts`) también representa las
cuentas registradas en la sesión.

## Caso de uso `createRegister`

| # | Dado | Resultado |
|---|---|---|
| U1 | `fullName` y `email` con espacios o mayúsculas | Delega en el gateway con `email = normalizeEmail(email)` y `displayName = normalizeName(fullName)`; la contraseña se pasa sin modificar |
| U2 | El gateway devuelve cualquier resultado | Lo devuelve sin alterarlo |
| U3 | El gateway lanza o rechaza | Devuelve `{ kind: 'unavailable' }`; la promesa NO DEBE rechazarse |
| U4 | Cualquier caso | NO DEBE registrar la contraseña ni incluirla en el resultado |

El caso de uso no vuelve a validar los datos: el formulario valida con `validateRegistration`
(research R5).

## Comportamiento obligatorio de toda implementación de `RegistrationGateway`

| # | Dado | Resultado |
|---|---|---|
| R1 | Correo no existente | Añade la cuenta y devuelve `success` con el `displayName` recibido. Un `AuthGateway` que lea la misma colección autentica después esa cuenta (FR-014) |
| R2 | Correo existente (demostración o sesión) | Devuelve `email-taken` y NO añade nada |
| R3 | Correo existente con otra capitalización o espacios periféricos | Igual que R2 (la comparación usa `normalizeEmail`) |
| R4 | Configuración de cuentas ausente o inválida (`accounts === null`) | `unavailable`; NO crea la cuenta (clarificación Q3) |
| R5 | Cualquier excepción interna | `unavailable`; la promesa NO DEBE rechazarse |
| R6 | Cualquier caso | NO DEBE registrar la contraseña, devolverla en el resultado ni guardarla fuera de la colección en memoria |

## Implementación de la demostración: `InMemoryRegistrationGateway`

```ts
new InMemoryRegistrationGateway(accounts: DemoAccount[] | null, options?: { delayMs?: number })
```

- `delayMs` vale 1000 por defecto (FR-010); las pruebas usan 0 o temporizadores falsos.
- La comprobación de duplicados y la inserción ocurren **después** de la espera y de forma síncrona,
  para que dos envíos casi simultáneos no puedan crear el mismo correo dos veces.
- `accounts === null` representa configuración inválida y produce R4.

## Colección compartida (acoplamiento intencional)

`main.tsx` crea la colección una vez y la inyecta en ambos gateways:

```ts
const accounts = loadDemoAccounts(import.meta.env.VITE_DEMO_USERS); // DemoAccount[] | null
const authenticate = createAuthenticate(new InMemoryAuthGateway(accounts));
const register = createRegister(new InMemoryRegistrationGateway(accounts));
```

- `InMemoryAuthGateway` no se modifica: busca en el mismo arreglo, así que ve las cuentas nuevas.
- Cualquier cambio que sustituya el arreglo por una copia rompe R1 y FR-014. Lo protege la prueba de
  integración de `App.test.tsx` (registro → login → bienvenida, SC-002a).
- No se persiste nada: al recargar la página la colección vuelve a contener solo las cuentas de
  demostración (FR-015).
