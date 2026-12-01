# Data Model: Registro de usuario de KynWallet

El modelo describe los datos que la UI necesita para validar y presentar el registro. No define
persistencia ni un esquema de almacenamiento.

## RegistrationFormValues (UI)

| Campo | Tipo | Reglas |
|---|---|---|
| `fullName` | string | Obligatorio; límite coherente con el modelo actual: 1–80 caracteres |
| `email` | string | Obligatorio; formato válido; máximo de 254 caracteres; usar las reglas existentes del dominio |
| `password` | string | Obligatorio; mínimo 8 y máximo 128 caracteres según el modelo actual |
| `confirmPassword` | string | Obligatorio; debe coincidir con `password` |
| `termsAccepted` | boolean | Debe ser `true` para procesar el envío |

La confirmación y `termsAccepted` son datos del formulario, no atributos de cuenta.

## RegistrationFieldErrors (dominio/UI)

Mapa de errores asociado a los campos del formulario. Debe cubrir:

- `fullName`: valor obligatorio ausente.
- `email`: valor obligatorio ausente o formato inválido, incluyendo los límites existentes.
- `password`: valor obligatorio ausente o longitud menor de 8 caracteres; se conserva el máximo
  de 128 caracteres del modelo actual.
- `confirmPassword`: valor obligatorio ausente o valor distinto de `password`.
- `termsAccepted`: no aceptado; no se prescribe texto específico.

No se fijan copys para los errores, excepto el aviso social definido en la spec. Los textos deben
ser claros, en español, y centralizados según el patrón de `src/domain/messages.ts`.

## RegistrationInput (application)

Datos validados necesarios para solicitar el registro: `fullName`, `email` y `password`.
`confirmPassword` y `termsAccepted` se validan en el límite de la UI/dominio y no se envían como
atributos del usuario.

## RegistrationResult

La especificación define el resultado exitoso y su efecto observable: navegación a `/login` con
mensaje de éxito. No define variantes de error del servicio ni almacenamiento. Esos contratos no
deben ampliarse sin requisitos aprobados.

## RegistrationFormState (UI)

Estado mínimo necesario para controlar valores, errores inline, aceptación de términos y el
resultado/aviso del formulario. El shape concreto queda a la implementación y debe evitar
duplicar reglas de validación.

### Transiciones observables

- Edición de valores: actualiza los valores del formulario.
- Validación con errores: presenta los errores asociados y no procesa el registro.
- Aceptación de términos ausente: no procesa el registro.
- Envío válido con resultado exitoso: navega a `/login` y presenta el mensaje de éxito.
- Activación de Google o Apple: presenta "Próximamente".

No se define una transición de error de servicio porque la especificación no describe el
comportamiento de servicios ni sus errores.
