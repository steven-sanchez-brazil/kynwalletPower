# Contract: Registro de usuario

La UI debe depender de un contrato de aplicación, no de una implementación concreta, de acuerdo
con los Principios II y III de la Constitución. Este documento define únicamente la entrada
validada y el resultado exitoso requerido por la spec; no autoriza una API o almacenamiento.

## Input

```ts
export type RegistrationInput = {
  fullName: string;
  email: string;
  password: string;
};
```

La UI valida `confirmPassword` y `termsAccepted` antes de invocar el caso de uso; ninguno se
incluye en `RegistrationInput`.

## Success behavior

- El caso de uso solo recibe los datos después de validar los campos y la aceptación de términos.
- Un resultado exitoso causa la navegación a `/login` y la presentación del mensaje de éxito
  requerido por FR-006.
- La contraseña no se incluye en el resultado, en logs, URL ni mensajes.

## Unspecified behavior

La spec no define persistencia, backend, unicidad de correo ni errores del servicio. No se debe
presentar un adaptador en memoria o remoto como requisito de producto. La forma concreta del
puerto y sus resultados no exitosos requiere una decisión de alcance antes de implementar ese
comportamiento.
