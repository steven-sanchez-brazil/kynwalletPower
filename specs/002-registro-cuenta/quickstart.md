# Quickstart: Pantalla de Registro de KynWallet

Guía para ejecutar la demo y validar el registro de punta a punta. La instalación y la
configuración de `VITE_DEMO_USERS` son las de la feature 001
([quickstart](../001-login-billetera/quickstart.md#configuración)). No hay dependencias ni
variables nuevas.

## Ejecutar

```bash
npm run dev        # http://localhost:5173/registro y http://localhost:5173/login
npm run preview    # sirve el build; también resuelve /login y /registro
```

> En producción, el hosting estático debe reescribir `/login` y `/registro` a `index.html`
> ([contracts/routing.md](./contracts/routing.md#hosting)).

## Verificar calidad (Constitución 9.4)

```bash
npm run verify     # lint, format, typecheck, test:coverage (≥ 80 %), build, audits, secretlint
```

Resultado esperado: todos los pasos terminan con código 0, incluidas las pruebas actualizadas de
la feature 001.

## Escenarios de validación manual

Supuestos:

- `<demo>` es el correo de una cuenta de `.env.local`.
- `<nuevo>` es un correo que no está en esa configuración, por ejemplo
  `ana.prueba@example.test`.

| # | Acción | Resultado esperado | Spec |
|---|---|---|---|
| 1 | Abrir `/` | La URL pasa a `/login` | routing N2 |
| 2 | En el login, activar "Regístrate" | URL `/registro`, título de pestaña "KynWallet · Crear cuenta", foco en "Crea tu cuenta" | US3-2, FR-018 |
| 3 | Presionar "Crear cuenta" con todo vacío | Cinco mensajes bajo sus elementos; foco en "Nombre completo" | US2-1 |
| 4 | Escribir "usuario@" en el correo y salir del campo | "Ingresa un correo electrónico válido" | US2-2 |
| 5 | Contraseña "1234567" y salir del campo | "La contraseña debe tener al menos 8 caracteres" | US2-3 |
| 6 | Contraseña "secreto-123", confirmación "secreto-124" y salir | "Las contraseñas no coinciden"; al corregir cualquiera de las dos, desaparece | US2-4, US2-5 |
| 7 | Todo válido, sin marcar la casilla, y enviar | Solo "Debes aceptar los términos y condiciones"; al marcarla desaparece | US2-6, US2-7 |
| 8 | Activar "términos y condiciones" | "Próximamente"; la casilla no cambia | US5-2 |
| 9 | Activar Google o Apple | "Próximamente"; los datos se conservan | US5-1 |
| 10 | Activar cada icono de visibilidad | Cada uno muestra u oculta solo su campo | US4 |
| 11 | Con `<nuevo>` y datos válidos, marcar la casilla y presionar Enter | Carga de ~1 s con "Creando cuenta…" y el formulario deshabilitado; luego `/login` con "Tu cuenta se creó correctamente…" y el correo precargado | US1-1, US1-2, US1-3 |
| 12 | En ese login, ingresar la contraseña registrada | Bienvenida con el nombre registrado | US1-6 |
| 13 | Recargar la página en `/login` | Sin aviso de éxito. Al iniciar sesión con `<nuevo>`: "Correo o contraseña incorrectos" | US1-5, US1-7 |
| 14 | Registrar `<demo>` en mayúsculas | "No pudimos crear tu cuenta con este correo" bajo el correo; contraseñas vacías; foco en el correo | US1-8, FR-014a |
| 15 | Desde `/registro`, activar "Inicia sesión"; luego "atrás" del navegador | Va a `/login` sin aviso; "atrás" vuelve a `/registro` | US3-1, US3-3 |
| 16 | Ventana de 320 px en `/registro` | Solo el formulario; sin scroll horizontal; Google y Apple sin texto cortado | FR-028, SC-007 |
| 17 | Ventana de 1440 px | Panel de marca "Comienza tu camino financiero." y formulario | FR-028 |
| 18 | Recorrer solo con Tab, Espacio y Enter | Orden según [contracts/ui-register.md](./contracts/ui-register.md#teclado); foco visible en todo | FR-026 |
| 19 | Borrar `VITE_DEMO_USERS`, reiniciar e intentar registrarse | "No pudimos crear tu cuenta. Intenta más tarde." | FR-016 |
| 20 | Herramientas de desarrollo → Application y Network durante el flujo 11 | Nada en `localStorage` ni `sessionStorage`; la URL nunca contiene el correo ni la contraseña | FR-015, SC-008 |
| 21 | Ventana de 1440 px en `/registro`: comparar el panel con `docs/figma/04-registro.png` y medir el contraste del titular con un verificador de color | Degradado idéntico al frame (claro abajo a la izquierda, intenso arriba a la derecha). Contraste ≈ 2.3:1: desviación cubierta por la excepción EXC-001 (plan.md), vigente hasta el 2027-03-01 | FR-001, SC-006 |
