# Quickstart: validar Registro

## Prerrequisitos

- Node.js 20 o superior.
- Dependencias instaladas: `npm install`.

## Ejecutar

```powershell
npm run dev
```

Abrir `http://localhost:5173/registro`.

## Escenarios funcionales

1. Abrir `/registro`: debe verse el formulario y, en escritorio, el panel de marca.
2. Enviar vacío: deben aparecer los errores inline y no debe haber navegación.
3. Ingresar nombre con espacios: debe aparecer el error de nombre.
4. Probar `usuario@` y `usuario.com`: ambos deben ser inválidos.
5. Probar contraseñas de 7 y 129 caracteres: ambas deben ser inválidas.
6. Probar 8 y 128 caracteres: ambas deben ser aceptadas si coinciden.
7. Cambiar mayúsculas, espacios o un carácter en confirmación: debe fallar.
8. Completar todo y aceptar términos: debe navegar a `/login`.
9. Confirmar el mensaje exacto de éxito y que Login no muestra sesión iniciada.
10. Activar Google o Apple: debe verse `Próximamente`, sin navegación ni autenticación.
11. Activar “¿Ya tienes cuenta? Inicia sesión”: debe ir a `/login` sin iniciar sesión.
12. Pulsar dos veces mientras el envío está activo: debe producir un único resultado.

## Responsive y accesibilidad

- Revisar anchos de 320px y escritorio.
- Confirmar dos paneles desde 960px y solo formulario por debajo.
- Confirmar que no exista desplazamiento horizontal.
- Operar todo el flujo mediante teclado.
- Ejecutar:

```powershell
npm test
npm run test:coverage
npm run lint
npm run typecheck
npm run build
npm run verify
```

## Criterios observables

- Ningún envío válido persiste cuenta o inicia sesión.
- Ninguna contraseña aparece en URL, logs o mensajes.
- Los errores desaparecen o se actualizan al corregir el dato.
- El mensaje exacto de éxito aparece una sola vez.
