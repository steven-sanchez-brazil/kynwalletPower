# Quickstart: validar el Registro de Usuarios

## Requisitos

- Node.js 20 LTS o superior y npm 10 o superior.
- `.env.local` con al menos una cuenta ficticia en `VITE_DEMO_USERS` (ver `README.md`).

## Controles automáticos

```bash
npm install
npm run verify   # lint, formato, tipos, pruebas con cobertura ≥ 80 %, build, auditorías, secretos
```

Los casos de prueba se nombran con el escenario que verifican (`US1-1`, `FR-012`, …).

## Validación manual

```bash
npm run dev   # http://localhost:5173/registro
```

| # | Pasos | Resultado esperado | Referencia |
|---|---|---|---|
| 1 | Abrir `/registro` | Pantalla "Crea tu cuenta" | FR-017 |
| 2 | Presionar "Crear cuenta" con todo vacío | Mensajes en los 4 campos y en la casilla; foco en "Nombre completo" | US2-1 |
| 3 | Correo `usuario@`, salir del campo | "Ingresa un correo electrónico válido" | US2-2 |
| 4 | Contraseña `1234567`, salir | "La contraseña debe tener al menos 8 caracteres" | US2-3 |
| 5 | Confirmación distinta, salir | "Las contraseñas no coinciden" | US2-4 |
| 6 | Datos válidos sin marcar términos y enviar | "Debes aceptar los términos y condiciones" | US2-5 |
| 7 | Correo de una cuenta de `VITE_DEMO_USERS` y enviar | "Este correo ya está registrado"; contraseñas vacías | FR-012, FR-014 |
| 8 | Datos válidos nuevos, términos marcados, enviar | Botón "Creando cuenta…"; luego `/login` con el mensaje de éxito | US1-1, US1-2 |
| 9 | Iniciar sesión con la cuenta recién creada | "¡Bienvenido, <nombre>!" | US1-6 |
| 10 | Recargar `/login` | Sin mensaje de éxito; la cuenta nueva ya no existe | US1-5 |
| 11 | "Google", "Apple", "términos y condiciones" | Aviso "Próximamente"; la casilla no cambia | US4 |
| 12 | "Inicia sesión" / "Regístrate" / atrás y adelante del navegador | Cambia de pantalla y de dirección | US3 |
| 13 | DevTools a 375 px y a 1440 px | Móvil: barra con logo + formulario, sin scroll horizontal; escritorio: dos paneles | US5 |
| 14 | Comparar a 1440 px con el frame `04 · Registro` de Figma | Textos, colores, tipografía y orden iguales salvo R5/R6 de research.md | SC-007 |
