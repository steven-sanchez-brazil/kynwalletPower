# Data Model: Registro de clientes

## RegistrationAttempt

Entidad transitoria creada por el formulario; no se persiste.

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---:|---|
| `fullName` | string | Sí | Tras eliminar espacios periféricos, no puede estar vacío |
| `email` | string | Sí | 1–254 caracteres normalizados; formato `nombre@dominio.tld` |
| `password` | string | Sí | 8–128 caracteres; no se aplica composición adicional |
| `confirmation` | string | Sí | Debe coincidir exactamente con `password` |
| `termsAccepted` | boolean | Sí | Debe ser `true` |

## RegistrationErrors

Errores inline parciales asociados a campos:

```ts
type RegistrationErrors = Partial<
  Record<'fullName' | 'email' | 'password' | 'confirmation' | 'termsAccepted', string>
>;
```

## RegistrationResult

Resultado demostrativo producido por el caso de uso:

```ts
type RegistrationResult =
  | { status: 'valid' }
  | { status: 'invalid'; errors: RegistrationErrors };
```

`status: 'valid'` significa que el intento cumple las reglas. No representa una cuenta real ni una sesión.

## Estado de UI

```ts
type RegistrationStatus = 'editing' | 'submitting';
```

- `editing`: permite cambios y envío.
- `submitting`: bloquea envíos concurrentes y deshabilita Crear cuenta.

No existe estado persistente de cuenta. La marca `registrationSuccess` se usa solamente en el estado interno de navegación hacia Login y se consume al mostrar el mensaje.

