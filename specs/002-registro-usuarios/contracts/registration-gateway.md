# Contract: RegistrationGateway (puerto de registro)

Interfaz entre la capa de aplicación y la infraestructura (Constitución 2.4, 2.5, 3.4).

```ts
// src/application/ports/RegistrationGateway.ts
export interface RegistrationGateway {
  register(request: RegistrationRequest): Promise<RegistrationResult>;
}

// src/application/registerAccount.ts
export type RegisterAccount = (request: RegistrationRequest) => Promise<RegistrationResult>;
export function createRegisterAccount(gateway: RegistrationGateway): RegisterAccount;
```

`createRegisterAccount` normaliza la solicitud (ver [data-model.md](../data-model.md)) y convierte
cualquier rechazo del puerto en `{ kind: 'unavailable' }`.

## Comportamiento obligatorio de toda implementación

| # | Dado | Resultado |
|---|---|---|
| C1 | Correo no registrado | `success`; la cuenta queda disponible para `authenticate` con la misma contraseña y `displayName = fullName` |
| C2 | Correo igual a una cuenta existente (sin distinguir mayúsculas ni espacios periféricos) | `email-taken`; no se crea ni modifica ninguna cuenta |
| C3 | Correo igual a una cuenta registrada antes en la misma instancia | `email-taken` |
| C4 | Configuración de cuentas ausente o inválida | `unavailable` |
| C5 | Cualquier excepción interna | `unavailable`; la promesa NO DEBE rechazarse |
| C6 | Cualquier caso | NO DEBE registrar la contraseña ni incluirla en el resultado |

## Implementación de la demostración: `InMemoryAuthGateway`

La clase existente implementa `AuthGateway` y `RegistrationGateway` sobre la misma lista de cuentas
(research.md R3). Mantiene el retardo simulado `delayMs` (1000 ms por defecto) en ambas
operaciones. Las cuentas iniciales se copian; la lista recibida no se modifica.
