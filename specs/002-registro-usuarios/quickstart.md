# Quickstart: Registro de Usuarios

Requisitos y configuración: ver [README](../../README.md) (`npm ci`, `.env.local` con
`VITE_DEMO_USERS`). Ejecutar `npm run dev` y abrir <http://localhost:5173/registro>.

| # | Pasos | Resultado esperado |
|---|---|---|
| 1 | Presionar "Crear cuenta" sin datos | 5 mensajes de error; foco en "Nombre completo" (US2-1) |
| 2 | Correo `usuario@`, salir del campo | "Ingresa un correo electrónico válido" (US2-2) |
| 3 | Contraseña `Abc12345`, confirmación `Abc12346` | "Las contraseñas no coinciden" (US2-4) |
| 4 | Datos válidos, aceptar términos, "Crear cuenta" | "Creando cuenta…" ~1 s; luego `/login` con "Tu cuenta fue creada. Inicia sesión para continuar." (US1-1, US1-2) |
| 5 | En `/login`, iniciar sesión con la cuenta recién creada | Bienvenida con el nombre registrado (US1-8) |
| 6 | Volver a `/registro` y registrar el mismo correo | "Ya existe una cuenta con este correo" (US1-9) |
| 7 | Google, Apple o "términos y condiciones" | "Próximamente"; la casilla no cambia (US5) |
| 8 | "Inicia sesión" / "Regístrate" / botón Atrás | Navegación entre pantallas (US3) |
| 9 | Recargar `/login` tras registrarse | Sin mensaje de éxito; la cuenta creada ya no existe |
| 10 | Ancho 1440 px, 375 px y 320 px (DevTools) | Dos paneles / solo formulario / sin scroll horizontal (US4) |
| 11 | `npm run verify` | Todos los controles en verde |
