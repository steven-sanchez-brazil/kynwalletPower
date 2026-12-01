# Quickstart: Registro de usuario de KynWallet

Guía de verificación del flujo de registro una vez implementado. Usa el stack y los comandos
existentes en el repositorio.

## Prerrequisitos

- Node.js 20 LTS o superior y npm 10 o superior.
- Dependencias instaladas con `npm install`.

## Ejecutar y verificar

```bash
npm run dev
npm test
npm run verify
```

## Escenarios manuales

| # | Acción | Resultado esperado | Spec |
|---|---|---|---|
| 1 | Abrir la pantalla de registro en escritorio | Se muestran dos paneles | US4-1 |
| 2 | Abrir la pantalla en vista móvil | Solo se muestra el formulario | US4-2 |
| 3 | Enviar el formulario vacío | Se muestran errores inline; no se procesa el registro | US2-1 |
| 4 | Ingresar un correo con formato inválido y enviar | Error inline en el correo; no se procesa | US2-2 |
| 5 | Ingresar una contraseña menor de 8 caracteres y enviar | Error inline en contraseña; no se procesa | US2-3 |
| 6 | Ingresar contraseñas diferentes y enviar | Error inline en confirmación; no se procesa | US2-4 |
| 7 | Completar datos válidos sin aceptar términos y enviar | No se procesa el registro | FR-003 |
| 8 | Completar los campos válidos, aceptar los términos y completar un registro exitoso | Se navega a `/login` y aparece un mensaje de éxito | US1-1 |
| 9 | Activar Google y Apple | Cada botón muestra "Próximamente" | US3-1 |
| 10 | Activar "¿Ya tienes cuenta? Inicia sesión" | Se navega a `/login` | US3-2 |
| 11 | Usar teclado y lector de pantalla en errores y avisos | Campos y mensajes tienen asociaciones/anuncios accesibles | FR-010 |
| 12 | Revisar el DOM, URL y logs durante el flujo | La contraseña y otros datos personales no quedan expuestos | FR-011 |

La spec no prescribe un proveedor de registro ni almacenamiento; los escenarios exitosos se
verifican con el resultado controlado definido para las pruebas, sin afirmar persistencia real.
