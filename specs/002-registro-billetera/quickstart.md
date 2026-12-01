# Quickstart: Pantalla de Registro de KynWallet

Guía para ejecutar la demo localmente y validar el registro de punta a punta. La configuración base
es la de la feature 001 ([quickstart](../001-login-billetera/quickstart.md)).

## Prerrequisitos

- Node.js 20 LTS o superior y npm 10 o superior.
- `.env.local` con al menos una cuenta **ficticia** en `VITE_DEMO_USERS` (formato en
  [001 contracts/auth-gateway.md](../001-login-billetera/contracts/auth-gateway.md#configuración-vite_demo_users)).
  Sin esa configuración, tanto el login como el registro muestran que el servicio no está disponible.

## Ejecutar

```bash
npm install
npm run dev        # http://localhost:5173 (arranca en el login)
```

## Verificar calidad (Constitución 9.4)

```bash
npm run verify     # lint, formato, tipos, tests con cobertura, build, auditorías y secretos
```

Resultado esperado: todos los pasos terminan con código 0 y la cobertura global es ≥ 80 %.

## Escenarios de validación manual

`<demo>` es una cuenta definida en `.env.local`. Los datos de ejemplo del registro son ficticios.

| # | Acción | Resultado esperado | Spec |
|---|---|---|---|
| 1 | En el login, activar "Regístrate" | Aparece Registro (sin aviso); el foco va al título | US4-1 |
| 2 | Completar nombre, correo nuevo, contraseña, confirmación igual, marcar términos y "Crear cuenta" | Botón en carga ≈ 1 s; luego "¡Cuenta creada, {nombre}!" y "Ir a iniciar sesión" | US1-1, US1-2 |
| 3 | Repetir con el correo en mayúsculas y con espacios | Se crea igualmente | US1-3 |
| 4 | Pulsar Enter en un campo con todo válido | Se envía el formulario | US1-4 |
| 5 | En la confirmación, "Ir a iniciar sesión" | Login con los campos vacíos | US1-5 |
| 6 | Iniciar sesión con la cuenta recién creada | Bienvenida con el nombre registrado | US1-7 |
| 7 | Iniciar sesión con ese correo y otra contraseña | "Correo o contraseña incorrectos" | US1-8 |
| 8 | Recargar la página y probar de nuevo esa cuenta | "Correo o contraseña incorrectos" (la cuenta ya no existe) | US1-9 |
| 9 | Enviar Registro vacío | Errores en los campos y en la casilla; foco en el nombre; sin envío | US2-1 |
| 10 | Nombre "A", "Ana1" o "<b>x</b>" y salir del campo | El mensaje de nombre que corresponda | US2-2 |
| 11 | Escribir "usuario@" en el correo y salir del campo | "Ingresa un correo electrónico válido" | US2-3 |
| 12 | Contraseña de 7 caracteres | "La contraseña debe tener al menos 8 caracteres" | US2-4 |
| 13 | Confirmación distinta; luego editar la contraseña hasta igualarla | "Las contraseñas no coinciden" aparece y desaparece | US2-5, US2-6 |
| 14 | Enviar sin marcar los términos; luego marcarlos | "Debes aceptar los términos y condiciones" aparece y desaparece | US2-7 |
| 15 | Registrar el correo de `<demo>` (o uno ya registrado en la sesión) | "No fue posible crear la cuenta con ese correo. Intenta con otro o inicia sesión."; nombre y correo conservados, contraseñas vacías, foco en el correo | US3-1 a US3-4 |
| 16 | En Registro, "Inicia sesión"; volver con "Regístrate" | Login vacío; luego Registro vacío | US4-2, US4-3 |
| 17 | Recargar estando en Registro | Aparece el login | US4-5 |
| 18 | Activar el icono de visibilidad de la contraseña | Solo cambia ese campo; el otro conserva su estado | US5 |
| 19 | Activar Google, Apple o "términos y condiciones" | "Función no disponible en esta demostración"; datos y casilla intactos | US6 |
| 20 | Borrar `VITE_DEMO_USERS`, reiniciar `npm run dev` y completar el registro | "Servicio de registro no disponible. Intenta más tarde."; no se crea la cuenta | FR-023 |
| 21 | Reducir la ventana a 320 px | Sin scroll horizontal; logo visible; formulario usable | FR-022 |
| 22 | Recorrer la pantalla solo con Tab y Enter | Orden según [contracts/ui-register.md](./contracts/ui-register.md#teclado); foco visible | FR-020 |

## Comprobaciones automáticas clave

```bash
npm run test:watch -- src/domain/registration.test.ts
npm run test:watch -- src/ui/features/register
npm run test:watch -- src/App.test.tsx   # incluye la integración registro → login → bienvenida
```
