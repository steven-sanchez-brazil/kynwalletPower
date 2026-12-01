# Quickstart: Pantalla de Registro de Usuarios de KynWallet

Guía para ejecutar la demo y validar el registro de punta a punta. Complementa el quickstart de
[001](../001-login-billetera/quickstart.md).

## Prerrequisitos

- Node.js 20 LTS o superior y npm 10 o superior.
- `.env.local` con al menos una cuenta ficticia en `VITE_DEMO_USERS` (ver `.env.example`). Sin
  ella el almacén queda no disponible y el registro responde "Servicio de registro no
  disponible. Intenta más tarde."

## Ejecutar

```bash
npm install
npm run dev        # http://localhost:5173/login  y  http://localhost:5173/registro
npm run build
npm run preview
```

Los servidores de Vite devuelven `index.html` para `/login` y `/registro`. Un servidor estático
propio debe configurar el mismo *fallback* de SPA.

## Verificar calidad (Constitución 9.4)

```bash
npm run verify     # lint, format, typecheck, test:coverage, build, audit:deps, audit:licenses, scan:secrets
```

Resultado esperado: todos los pasos terminan con código 0 y la cobertura es ≥ 80 %.

## Escenarios de validación manual

Contratos: [ui-register.md](./contracts/ui-register.md) y
[registration-gateway.md](./contracts/registration-gateway.md). Entidades:
[data-model.md](./data-model.md). `<demo>` es el correo de una cuenta de `.env.local`.

| # | Acción | Resultado esperado | Spec |
|---|---|---|---|
| 1 | Abrir `/registro` en escritorio (≥ 960 px) | Dos paneles: marca a la izquierda ("Comienza tu camino financiero.") y formulario a la derecha | US6-1, FR-023 |
| 2 | Completar nombre "Diego Martínez", correo nuevo, contraseña y confirmación de 8+ caracteres iguales, marcar términos, "Crear cuenta" | Botón en carga ~1 s; luego `/login` con "¡Registro exitoso! Ya puedes iniciar sesión." | US1-1, US1-2 |
| 3 | En `/login`, iniciar sesión con la cuenta recién creada (sin recargar) | Vista de bienvenida con el nombre registrado | US1-5, FR-013 |
| 4 | Recargar `/login` o abrirlo directamente | Sin aviso de registro exitoso | FR-012 |
| 5 | Enviar el formulario vacío | Errores en los cuatro campos y en la casilla; foco en "Nombre completo" | US2-1 |
| 6 | Correo "usuario@" y salir del campo | "Ingresa un correo electrónico válido" | US2-2 |
| 7 | Contraseña de 7 caracteres | "La contraseña debe tener al menos 8 caracteres" | US2-3 |
| 8 | Confirmación distinta | "Las contraseñas no coinciden" | US2-4 |
| 9 | Sin marcar términos | "Debes aceptar los términos y condiciones" | US2-5 |
| 10 | Nombre "Ana123" o "<b>x</b>" | "Ingresa un nombre válido" | R6, FR-003 |
| 11 | Registrar `<demo>` u otro correo ya registrado | Alerta "No pudimos crear la cuenta. Revisa tus datos o inicia sesión."; ningún campo marcado; datos conservados | US2-8, FR-010 |
| 12 | Presionar Google, Apple o "términos y condiciones" | "Próximamente"; datos conservados | US4-1/2, FR-016 |
| 13 | Activar el ojo de "Contraseña" | Solo ese campo cambia de visibilidad | US5-3 |
| 14 | "Inicia sesión" en el pie | `/login` sin aviso de éxito; "Regístrate" vuelve a `/registro` | US3-1/2 |
| 15 | Atrás y adelante del navegador entre pantallas | Se muestra la pantalla correcta; sin aviso de éxito | Caso borde |
| 16 | Reducir la ventana a 320 px | Solo logo + formulario; sin scroll horizontal | US6-2/3, FR-019 |
| 17 | Recorrer con Tab, Enter y Espacio | Orden de [ui-register.md](./contracts/ui-register.md#teclado); foco visible | FR-020, SC-005 |
| 18 | Abrir la consola del navegador tras cada intento | Un evento `{ "type": …, "at": … }` por intento; ningún nombre, correo ni contraseña | FR-025, FR-014 |

## Pruebas

```bash
npm test                 # una pasada
npm run test:watch       # ciclo Rojo → Verde → Refactorizar
npm run test:coverage    # umbral 80 %
```
