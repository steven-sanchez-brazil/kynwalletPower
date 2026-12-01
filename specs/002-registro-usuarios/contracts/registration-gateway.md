# Contract: RegistrationGateway

Puerto en `src/application/ports/RegistrationGateway.ts`.

```ts
interface RegistrationGateway {
  register(account: NewAccount): Promise<RegistrationResult>;
}
```

## Caso de uso `createRegister(gateway)`

- Normaliza `email` (`normalizeEmail`) y `fullName` (`trim`) antes de delegar.
- Nunca rechaza la promesa: cualquier excepción del puerto → `{ kind: 'unavailable' }`.
- No valida el formulario (la UI llama antes a `validateRegistration`, como en el login).

## Adaptador `InMemoryRegistrationGateway(accounts, { delayMs = 1000 })`

`accounts: DemoAccount[] | null` es el mismo arreglo que recibe `InMemoryAuthGateway`.

| # | Entrada | Resultado |
|---|---|---|
| R1 | correo nuevo | `success`; agrega `{ email, password, displayName: fullName }` al arreglo |
| R2 | correo existente (comparado con `normalizeEmail`) | `email-taken`; el arreglo no cambia |
| R3 | `accounts = null` | `unavailable` |
| R4 | excepción interna | `unavailable`, sin rechazar |
| R5 | cualquier resultado | no contiene la contraseña |
| R6 | — | responde tras `delayMs` (FR-010) |
| R7 | tras R1 | `InMemoryAuthGateway` con el mismo arreglo autentica la cuenta (FR-012) |
