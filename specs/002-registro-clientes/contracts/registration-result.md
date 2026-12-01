# Contract: Registration Result

El caso de uso de Registro recibe un `RegistrationAttempt` y devuelve un resultado de demostración.

```ts
interface RegistrationAttempt {
  fullName: string;
  email: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
}

type RegistrationResult =
  | { status: 'valid' }
  | { status: 'invalid'; errors: RegistrationErrors };
```

## Comportamiento

- Si algún dato es inválido, devuelve `status: 'invalid'` con el subconjunto de errores aplicable.
- Si todo es válido, devuelve `status: 'valid'`.
- Nunca crea, guarda o autentica una cuenta.
- No incluye contraseña ni confirmación en el resultado.
- Ante una excepción inesperada, la UI muestra un mensaje genérico y permite reintentar.

