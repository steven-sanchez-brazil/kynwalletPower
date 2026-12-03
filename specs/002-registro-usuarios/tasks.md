# Tareas: Registro de Usuarios de KynWallet

**Entrada**: documentos de diseño en `specs/002-registro-usuarios/`  
**Requisitos previos**: `plan.md`, `spec.md`, `research.md`, `data-model.md` y `contracts/`

**Organización**: tareas agrupadas por historia de usuario para facilitar su implementación y verificación independiente. Cada prueba debe escribirse antes del código correspondiente y comprobarse en rojo antes de implementar.

## Fase 1: Preparación

**Propósito**: dejar documentada la configuración de demostración necesaria para ejecutar el flujo localmente.

- [X] T001 Actualizar `specs/002-registro-usuarios/quickstart.md` con los pasos para copiar `.env.example` a `.env.local`, configurar únicamente cuentas ficticias en `VITE_DEMO_USERS` y arrancar la app con `npm run dev`.

## Fase 2: Fundamentos y bloqueos previos

**Propósito**: resolver las decisiones externas que bloquean la implementación.

- [X] T002 [P] Registrar en `specs/002-registro-usuarios/spec.md`, `specs/002-registro-usuarios/research.md`, `specs/002-registro-usuarios/contracts/ui-registration.md` y `specs/002-registro-usuarios/quickstart.md` la decisión del usuario del 2026-12-02: no incluir una URL ni enlace en esta demostración; mantener obligatoria la aceptación y añadir la URL oficial en una actualización futura.
- [X] T003 [P] Registrar en `specs/002-registro-usuarios/plan.md` la aprobación del usuario del 2026-12-02 para la excepción temporal de la Constitución 8.7 y su vencimiento: antes de autenticación de producción o el 2027-03-02, lo que ocurra primero.

**Punto de control**: T002 y T003 están resueltas y documentadas. La URL oficial no es un bloqueo para esta demostración.

## Fase 3: Historia de usuario 1 — Crear una cuenta con datos válidos (Prioridad: P1) — MVP

**Objetivo**: permitir que un cliente cree una cuenta con datos válidos, vuelva a `/login` y pueda iniciar sesión durante la misma sesión de la SPA.

**Prueba independiente**: configurar una cuenta ficticia de demostración, registrar una cuenta nueva con términos aceptados, confirmar el mensaje de éxito en `/login` e iniciar sesión con la cuenta nueva sin recargar. Verificar también que un correo duplicado se rechaza y que una instancia nueva no conserva la cuenta creada.

### Pruebas de la historia 1 (TDD: escribir primero y comprobar que fallen)

- [X] T004 [P] [US1] Escribir pruebas de validación para campos y límites del registro en `src/domain/registration.test.ts`.
- [X] T005 [P] [US1] Escribir pruebas del caso de uso para validar datos antes de llamar al gateway y manejar creación, correo duplicado y configuración no disponible en `src/application/register.test.ts`.
- [X] T006 [P] [US1] Escribir pruebas del almacén compartido y del contrato del adaptador de registro, incluidos duplicados normalizados y disponibilidad, en `src/infrastructure/InMemoryDemoAccountStore.test.ts` y `src/infrastructure/InMemoryRegistrationGateway.test.ts`.
- [X] T007 [P] [US1] Escribir una prueba de envío exitoso del formulario con términos aceptados y resultados del registro en `src/ui/features/registration/RegistrationForm.test.tsx`.
- [X] T008 [P] [US1] Escribir una prueba de integración de la app para el registro exitoso, la navegación a `/login` y el mensaje de éxito sin exponer contraseñas en `src/App.test.tsx`.

### Implementación de la historia 1

- [X] T009 [P] [US1] Implementar tipos y validación de registro en `src/domain/registration.ts`, siguiendo las reglas canónicas de `specs/002-registro-usuarios/data-model.md`: `Registration input.fullName`, `Registration input.email`, `Registration input.password`, `Registration input.confirmPassword` y `Registration input.acceptedTerms`; reutilizar la normalización y validaciones de correo y contraseña que ya existen.
- [X] T010 [US1] Crear el puerto `RegistrationGateway` en `src/application/ports/RegistrationGateway.ts` y el caso de uso en `src/application/register.ts`; validar antes de delegar y devolver resultados explícitos sin incluir credenciales.
- [X] T011 [P] [US1] Implementar `InMemoryDemoAccountStore` en `src/infrastructure/InMemoryDemoAccountStore.ts` para compartir las cuentas iniciales y las registradas, distinguir configuración no disponible y añadir cuentas sin reemplazar correos normalizados existentes.
- [X] T012 [US1] Implementar `InMemoryRegistrationGateway` en `src/infrastructure/InMemoryRegistrationGateway.ts` sobre el almacén compartido y devolver los resultados `created`, `email-already-registered` o `unavailable` del contrato `specs/002-registro-usuarios/contracts/registration-gateway.md`.
- [X] T013 [US1] Adaptar `src/infrastructure/InMemoryAuthGateway.ts` para autenticar desde `InMemoryDemoAccountStore` y actualizar `src/infrastructure/InMemoryAuthGateway.test.ts` para conservar los contratos de login existentes y permitir iniciar sesión con una cuenta recién creada.
- [X] T014 [US1] Actualizar `src/main.tsx` para crear una sola instancia de `InMemoryDemoAccountStore` desde `loadDemoAccounts` e inyectarla tanto en el adaptador de autenticación como en el de registro.
- [X] T015 [US1] Crear `src/ui/features/registration/RegistrationForm.tsx`, `src/ui/features/registration/RegistrationForm.module.css` y `src/ui/features/registration/RegistrationScreen.tsx` con los campos y acciones del diseño; impedir el registro si los datos no son válidos, mostrar el texto de términos sin enlace y presentar resultados de éxito, duplicado, indisponibilidad o fallo inesperado sin revelar detalles internos.
- [X] T016 [P] [US1] Extender `src/ui/layout/BrandPanel/BrandPanel.tsx` para aceptar el texto específico de registro sin alterar los textos predeterminados que usa el login.
- [X] T017 [US1] Actualizar `src/App.tsx` para renderizar `/register` y `/login`, navegar a `/login` después del registro exitoso y pasar un aviso de éxito a `src/ui/features/login/LoginForm.tsx`; mantener la cuenta compartida durante la navegación SPA.

**Punto de control**: la historia debe permitir registrar una cuenta, verla en el login durante la sesión actual y rechazar un duplicado sin modificar la cuenta existente.

## Fase 4: Historia de usuario 2 — Corregir datos inválidos (Prioridad: P1)

**Objetivo**: mostrar errores inline comprensibles, asociarlos a sus controles y facilitar que el usuario los corrija.

**Prueba independiente**: enviar el formulario vacío y después probar cada regla inválida; verificar mensajes junto a cada campo, su eliminación al corregirlo, el foco en el primer campo inválido y el anuncio accesible de los errores.

### Pruebas de la historia 2

- [X] T018 [P] [US2] Agregar pruebas de errores inline para campos vacíos, nombre de una palabra, correo inválido, contraseña fuera de límites, confirmación distinta, términos no aceptados, limpieza del error y foco en el primer campo inválido en `src/ui/features/registration/RegistrationForm.test.tsx`.
- [X] T019 [P] [US2] Agregar pruebas para el error accesible y el mensaje de aceptación de términos del componente `Checkbox` en `src/ui/components/Checkbox/Checkbox.test.tsx`.

### Implementación de la historia 2

- [X] T020 [US2] Completar `src/ui/features/registration/RegistrationForm.tsx` para mostrar y limpiar errores por campo, validar al enviar y al salir del campo, mover el foco al primer error y asociar cada mensaje con su control.
- [X] T021 [US2] Extender `src/ui/components/Checkbox/Checkbox.tsx` y `src/ui/components/Checkbox/Checkbox.module.css` para mostrar el error de aceptación inline y exponer su estado y descripción a tecnologías de asistencia; conservar la etiqueta de texto sin enlace y el uso actual del componente en login.

**Punto de control**: todos los errores requeridos deben ser visibles y anunciables; corregir un campo debe quitar su error.

## Fase 5: Historia de usuario 3 — Utilizar las opciones sociales disponibles (Prioridad: P2)

**Objetivo**: mostrar Google y Apple como opciones visuales no integradas y conservar los datos ingresados.

**Prueba independiente**: activar cada opción por separado y comprobar que muestra «Próximamente», no inicia una integración y conserva los valores del formulario.

- [X] T022 [US3] Agregar pruebas de Google y Apple, aviso «Próximamente» y conservación de los datos ingresados en `src/ui/features/registration/RegistrationForm.test.tsx`.
- [X] T023 [US3] Implementar las acciones de Google y Apple en `src/ui/features/registration/RegistrationForm.tsx` usando los componentes `SocialButton` y `Alert` existentes, sin borrar ni modificar el estado del formulario.

**Punto de control**: ninguna acción social debe iniciar una autenticación real ni reiniciar el formulario.

## Fase 6: Historia de usuario 4 — Navegar a iniciar sesión (Prioridad: P2)

**Objetivo**: permitir llegar a `/login` desde el registro y abrir el registro desde la acción existente en el login.

**Prueba independiente**: activar el enlace de inicio de sesión desde registro y la acción «Regístrate» desde login; verificar las rutas y la navegación atrás/adelante del navegador.

- [X] T024 [US4] Agregar pruebas de navegación entre login y registro, incluido el enlace «¿Ya tienes cuenta? Inicia sesión» y los eventos `popstate`, en `src/App.test.tsx`.
- [X] T025 [US4] Conectar «¿Ya tienes cuenta? Inicia sesión» en `src/ui/features/registration/RegistrationForm.tsx` y «Regístrate» en `src/ui/features/login/LoginForm.tsx` con la navegación de `src/App.tsx`, conservando operación por teclado y foco visible.

**Punto de control**: ambas pantallas deben poder alcanzarse mediante las acciones de interfaz y los controles atrás/adelante del navegador.

## Fase 7: Historia de usuario 5 — Usar el registro en dispositivos móviles (Prioridad: P2)

**Objetivo**: mantener el flujo utilizable desde 320 px de ancho hasta escritorio, sin desplazamiento horizontal y con disposición acorde al frame.

**Prueba independiente**: revisar manualmente el registro a 320 px, en un ancho móvil y en escritorio; confirmar que móvil muestra el formulario sin panel de marca y que escritorio muestra los dos paneles.

- [X] T026 [US5] Implementar el diseño adaptable en `src/ui/features/registration/RegistrationScreen.module.css` y `src/ui/features/registration/RegistrationForm.module.css`, con formulario sin panel de marca en pantallas estrechas y distribución de dos paneles en escritorio.
- [X] T027 [US5] Ejecutar la revisión visual y de teclado a 320 px y escritorio según `specs/002-registro-usuarios/quickstart.md`; corregir desbordamientos o pérdida de acciones en `src/ui/features/registration/RegistrationScreen.module.css` y registrar el resultado en `specs/002-registro-usuarios/quickstart.md`.

**Punto de control**: todas las acciones deben seguir disponibles, el teclado debe conservar un orden lógico y no debe existir desplazamiento horizontal desde 320 px.

## Fase 8: Pulido y controles transversales

**Propósito**: actualizar documentación del proyecto y ejecutar los controles de calidad antes de integrar.

- [X] T028 [P] Actualizar `README.md` para incluir el registro de demostración, la configuración ficticia `VITE_DEMO_USERS`, las rutas y la limitación de que las cuentas creadas se pierden al recargar.
- [ ] T029 Ejecutar `npm run verify` según los scripts de `package.json` y completar los escenarios automatizados y manuales de `specs/002-registro-usuarios/quickstart.md`; resolver cualquier fallo antes de integrar. (Pendiente: la verificación se detiene por archivos `.github/skills/*.md` preexistentes que no cumplen Prettier; la auditoría de dependencias informa vulnerabilidades preexistentes.)

## Dependencias y orden de ejecución

### Dependencias entre fases

- **Preparación (Fase 1)**: no depende de otras fases.
- **Fundamentos (Fase 2)**: depende de la preparación; T002 y T003 ya documentan las decisiones de términos y observabilidad y no quedan bloqueos de producto pendientes.
- **Historias de usuario**: dependen de la Fase 2 y se ejecutan en orden de prioridad.
- **Pulido (Fase 8)**: depende de la finalización de las historias incluidas en la entrega.

### Dependencias entre historias

- **US1 (P1)**: no depende de otras historias; entrega la creación de cuenta y el acceso al login.
- **US2 (P1)**: se apoya en el formulario creado en US1 para completar la corrección accesible de errores.
- **US3 (P2)**: se apoya en el formulario de US1 y su estado; no necesita integración real de autenticación.
- **US4 (P2)**: se apoya en las rutas y la pantalla creadas en US1.
- **US5 (P2)**: se apoya en la pantalla y el formulario de US1.

### Dependencias dentro de US1

- Las pruebas T004–T008 se escriben primero y pueden prepararse en paralelo porque usan archivos distintos.
- T009 (dominio) y T011 (almacén) pueden implementarse en paralelo después de que fallen sus pruebas.
- T010 depende de T009; T012 y T013 dependen de T011 y pueden trabajarse en paralelo; T014 depende de T012 y T013.
- T015 depende de T010 y T002; T016 puede implementarse en paralelo con T015; T017 integra el flujo y depende de T014–T016.

### Oportunidades de paralelismo por historia

**US1** — primero pueden escribirse en paralelo las pruebas con archivos distintos:

```text
T004 src/domain/registration.test.ts
T005 src/application/register.test.ts
T006 src/infrastructure/InMemoryDemoAccountStore.test.ts y src/infrastructure/InMemoryRegistrationGateway.test.ts
T007 src/ui/features/registration/RegistrationForm.test.tsx
T008 src/App.test.tsx
```

Después de comprobarlas en rojo, T009 y T011 pueden implementarse en paralelo; tras T011, T012 y T013 también pueden avanzar en paralelo.

**US2** — las pruebas del formulario y del checkbox son independientes:

```text
T018 src/ui/features/registration/RegistrationForm.test.tsx
T019 src/ui/components/Checkbox/Checkbox.test.tsx
```

Después de comprobarlas en rojo, T020 y T021 pueden implementarse en paralelo en archivos diferentes.

**US3** — sin paralelismo seguro: prueba e implementación modifican el mismo flujo de formulario y deben seguir TDD, T022 antes de T023.

**US4** — sin paralelismo seguro: la prueba de rutas debe fallar antes de modificar los enlaces y callbacks, T024 antes de T025.

**US5** — sin paralelismo seguro: la revisión manual depende del CSS adaptable, T026 antes de T027.

## Estrategia de implementación

### MVP

El MVP debe incluir **US1 y US2**, ambas con prioridad P1. US1 por sí sola no es un incremento aceptable: el registro necesita bloquear datos inválidos y mostrar errores inline para cumplir la especificación.

1. Completar las fases de preparación y fundamentos.
2. Implementar US1 siguiendo TDD y verificar la creación, duplicados y login durante la sesión.
3. Implementar US2 y verificar corrección de errores y accesibilidad.
4. Detenerse y validar ambas historias de forma independiente antes de continuar.

### Entrega incremental

1. Preparación y fundamentos → resolver bloqueos y dejar lista la configuración.
2. US1 + US2 → MVP funcional de registro.
3. US3 → avisos sociales de demostración.
4. US4 → navegación de ida y vuelta entre registro y login.
5. US5 → revisión y ajuste adaptable.
6. Pulido → documentación y controles completos.
