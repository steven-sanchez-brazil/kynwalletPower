# Tasks: Registro de clientes de KynWallet

**Input**: Design documents from `/specs/002-registro-clientes/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Las historias incluyen pruebas TDD obligatorias por la Constitución y la solicitud.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: La tarea puede ejecutarse en paralelo con otras porque modifica archivos independientes.
- **[Story]**: Historia o sección a la que corresponde la tarea.
- Las rutas son relativas a la raíz del repositorio.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparar la estructura compartida sin modificar el comportamiento de Login.

- [X] T001 Crear los directorios de la feature `src/ui/features/registration/` y `src/domain/registration/` según `specs/002-registro-clientes/plan.md`
- [X] T002 [P] Revisar los contratos existentes de componentes en `src/ui/components/` y confirmar los contratos necesarios para reutilizar `TextField`, `PasswordField`, `Checkbox`, `Button`, `SocialButton` y `Alert`
- [X] T003 [P] Revisar el contrato visual compartido de `src/ui/layout/BrandPanel/BrandPanel.tsx` y los tokens de `src/ui/styles/tokens.css` antes de configurar la variante de Registro

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Crear las reglas puras y el estado mínimo compartido que TODAS las historias necesitan.

**⚠️ CRITICAL**: No iniciar historias hasta completar esta fase.

- [X] T004 Escribir las pruebas rojas de dominio para `src/domain/registration.test.ts`, cubriendo `RegistrationAttempt.fullName`, `RegistrationAttempt.email`, `RegistrationAttempt.password`, `RegistrationAttempt.confirmation` y `RegistrationAttempt.termsAccepted` según `specs/002-registro-clientes/data-model.md`
- [X] T005 Implementar los tipos y validadores puros de `RegistrationAttempt.fullName`, `RegistrationAttempt.email`, `RegistrationAttempt.password`, `RegistrationAttempt.confirmation` y `RegistrationAttempt.termsAccepted` en `src/domain/registration.ts` usando `specs/002-registro-clientes/data-model.md`
- [X] T006 [P] Añadir los textos únicos de Registro a `src/domain/messages.ts`, sin incluir contraseñas ni datos personales
- [X] T007 Escribir las pruebas rojas del caso de uso en `src/application/completeRegistration.test.ts` para éxito, error, no persistencia y excepción genérica según `specs/002-registro-clientes/contracts/registration-result.md`
- [X] T008 Implementar el caso de uso demostrativo en `src/application/completeRegistration.ts`, sin crear entidades persistentes ni iniciar autenticación
- [X] T009 Escribir el estado/reducer rojo de Registro en `src/ui/features/registration/registrationReducer.test.ts`, incluyendo estados `editing` y `submitting`
- [X] T010 Implementar `src/ui/features/registration/registrationReducer.ts` para valores, errores inline, bloqueo de envíos concurrentes y mensajes generales
- [X] T011 [P] Añadir una prueba compartida de navegación mínima para que `/registro` seleccione Registro y `/login` conserve Login en `src/App.test.tsx`
- [X] T012 Implementar la selección mínima de ruta sin dependencias nuevas en `src/App.tsx`, conservando la composición actual de Login

**Checkpoint**: Fundamentos listos; las historias pueden implementarse sobre reglas y navegación compartidas.

---

## Phase 3: User Story 1 - Completar el registro simulado (Priority: P1) 🎯 MVP

**Goal**: Permitir completar los datos, validar el envío, redirigir a Login y mostrar el mensaje exacto sin persistencia ni sesión.

**Independent Test**: Completar campos válidos y términos, pulsar “Crear cuenta”, comprobar `/login`, el mensaje exacto y ausencia de cuenta/sesión.

### Tests for User Story 1

- [X] T013 [P] [US1] Escribir la prueba funcional roja de éxito en `src/ui/features/registration/RegistrationForm.test.tsx`, verificando FR-010/FR-011/SC-002
- [X] T014 [P] [US1] Escribir la prueba roja de doble envío en `src/ui/features/registration/RegistrationForm.test.tsx`, verificando que no haya envíos simultáneos ni éxitos duplicados
- [X] T015 [P] [US1] Escribir la prueba de contrato UI de éxito en `src/ui/features/registration/RegistrationForm.test.tsx` contra `specs/002-registro-clientes/contracts/ui-registration.md`

### Implementation for User Story 1

- [X] T016 [P] [US1] Crear `src/ui/features/registration/useRegistrationForm.ts` para inicializar `RegistrationAttempt.fullName`, `RegistrationAttempt.email`, `RegistrationAttempt.password`, `RegistrationAttempt.confirmation` y `RegistrationAttempt.termsAccepted` desde `specs/002-registro-clientes/data-model.md`
- [X] T017 [US1] Crear `src/ui/features/registration/RegistrationForm.tsx` con los campos obligatorios de FR-002/FR-003 y el botón “Crear cuenta” de FR-004
- [X] T018 [US1] Integrar `completeRegistration` en `src/ui/features/registration/useRegistrationForm.ts` y bloquear el estado `submitting` durante el procesamiento
- [X] T019 [US1] Implementar la navegación exitosa a `/login` mediante `history.pushState` sin datos sensibles en la URL según `specs/002-registro-clientes/research.md`
- [X] T020 [US1] Añadir el ajuste mínimo de Login en `src/ui/features/login/LoginForm.tsx` para leer una sola vez el estado de éxito de Registro sin alterar autenticación ni diseño
- [X] T021 [US1] Mostrar el mensaje exacto de FR-011 con `Alert` reutilizado en `src/ui/features/login/LoginForm.tsx`
- [X] T022 [US1] Proteger contra errores inesperados en `src/ui/features/registration/RegistrationForm.tsx` con un mensaje reutilizable y sin detalles internos según FR-018

**Checkpoint**: US1 completa y demostrable de forma independiente.

---

## Phase 4: User Story 2 - Corregir errores del formulario (Priority: P1)

**Goal**: Mostrar validaciones inline precisas, asociadas a cada campo y actualizadas al corregir.

**Independent Test**: Enviar vacío e introducir correo inválido, contraseña fuera de rango, confirmación distinta y términos desmarcados; verificar que no haya navegación ni éxito.

### Tests for User Story 2

- [X] T023 [P] [US2] Escribir pruebas rojas de validación vacía, correo, contraseña y confirmación en `src/domain/registration.test.ts` y `src/ui/features/registration/RegistrationForm.test.tsx`
- [X] T024 [P] [US2] Escribir pruebas rojas de actualización dinámica de errores y foco al primer campo inválido en `src/ui/features/registration/RegistrationForm.test.tsx`
- [X] T025 [P] [US2] Añadir pruebas de límites de `RegistrationAttempt.password` (7, 8, 128 y 129 caracteres), `RegistrationAttempt.email` (254/255) y `RegistrationAttempt.fullName` (solo espacios) según `specs/002-registro-clientes/data-model.md`

### Implementation for User Story 2

- [X] T026 [US2] Conectar los errores de `RegistrationAttempt.fullName`, `RegistrationAttempt.email`, `RegistrationAttempt.password`, `RegistrationAttempt.confirmation` y `RegistrationAttempt.termsAccepted` en `src/ui/features/registration/registrationReducer.ts`
- [X] T027 [US2] Mostrar cada error junto a su control reutilizando `TextField`, `PasswordField` y `Checkbox` en `src/ui/features/registration/RegistrationForm.tsx`
- [X] T028 [US2] Actualizar o eliminar errores en cambio/blur sin recalcular mediante duplicación de reglas en `src/ui/features/registration/useRegistrationForm.ts`
- [X] T029 [US2] Asociar errores mediante `aria-invalid` y `aria-describedby`, y mover el foco al primer campo inválido desde `src/ui/features/registration/RegistrationForm.tsx`
- [X] T030 [US2] Verificar que ningún intento inválido navegue, muestre éxito ni conserve datos de `RegistrationAttempt.password` o `RegistrationAttempt.confirmation` según FR-009/FR-015

**Checkpoint**: US2 completa y demuestra rechazo inline sin activar US1.

---

## Phase 5: User Story 3 - Ir a Registro o volver a Login (Priority: P1)

**Goal**: Permitir acceso directo a `/registro`, retorno a `/login` y preservación de autenticación existente.

**Independent Test**: Abrir `/registro`, activar “¿Ya tienes cuenta? Inicia sesión” y comprobar navegación a `/login` sin autenticación.

### Tests for User Story 3

- [X] T031 [P] [US3] Escribir la prueba roja de acceso directo en `src/App.test.tsx`, verificando que `/registro` muestre el formulario
- [X] T032 [P] [US3] Escribir la prueba roja del enlace de retorno en `src/ui/features/registration/RegistrationForm.test.tsx`
- [X] T033 [P] [US3] Añadir una prueba de regresión de Login en `src/ui/features/login/LoginForm.test.tsx` y `src/App.test.tsx` para asegurar que la autenticación no cambie

### Implementation for User Story 3

- [X] T034 [US3] Crear `src/ui/features/registration/RegistrationScreen.tsx` reutilizando el layout de dos paneles y `src/ui/layout/BrandPanel/BrandPanel.tsx`
- [X] T035 [US3] Agregar el enlace “¿Ya tienes cuenta? Inicia sesión” con `Button variant="link"` y navegación a `/login` en `src/ui/features/registration/RegistrationForm.tsx`
- [X] T036 [US3] Integrar el estado mínimo de éxito sin modificar campos, validaciones ni llamadas de autenticación existentes en `src/ui/features/login/LoginForm.tsx`
- [X] T037 [US3] Verificar el contrato de navegación de `specs/002-registro-clientes/contracts/ui-registration.md` desde la redirección exitosa y el enlace de retorno

**Checkpoint**: US3 completa con navegación independiente y Login sin cambios funcionales.

---

## Phase 6: User Story 4 - Usar Registro en escritorio y móvil (Priority: P1)

**Goal**: Presentar dos paneles en escritorio y solo el formulario en móvil sin pérdida de controles ni overflow.

**Independent Test**: Revisar 320px y escritorio; comprobar distribución, controles disponibles y ausencia de desplazamiento horizontal.

### Tests for User Story 4

- [X] T038 [P] [US4] Escribir pruebas de integración de la variante responsive en `src/ui/features/registration/RegistrationScreen.test.tsx`
- [X] T039 [P] [US4] Escribir pruebas de accesibilidad del formulario completo con axe-core en `src/ui/features/registration/RegistrationForm.test.tsx`

### Implementation for User Story 4

- [X] T040 [P] [US4] Crear `src/ui/features/registration/RegistrationScreen.module.css` con dos paneles desde el breakpoint existente de 960px
- [X] T041 [P] [US4] Crear `src/ui/features/registration/RegistrationForm.module.css` con la distribución del frame adjunto y ancho máximo sin overflow desde 320px
- [X] T042 [US4] Hacer configurable `src/ui/layout/BrandPanel/BrandPanel.tsx` y `src/ui/layout/BrandPanel/BrandPanel.module.css` para el título/subtítulo de Registro sin alterar Login
- [X] T043 [US4] Ocultar el panel/elementos adicionales en móvil manteniendo el formulario completo según FR-017
- [X] T044 [US4] Ajustar los tokens visuales necesarios en `src/ui/styles/tokens.css` sin alterar los valores compartidos incompatibles con WCAG AA

**Checkpoint**: US4 completa y comprobable en móvil y escritorio.

---

## Phase 7: User Story 5 - Consultar opciones de registro social (Priority: P2)

**Goal**: Informar Google/Apple como “Próximamente” sin autenticación, creación de cuenta ni redirección.

**Independent Test**: Activar por separado Google y Apple y comprobar la alerta exacta y ausencia de efectos.

### Tests for User Story 5

- [X] T045 [P] [US5] Escribir pruebas rojas separadas para Google y Apple en `src/ui/features/registration/RegistrationForm.test.tsx`
- [X] T046 [P] [US5] Añadir una prueba de que cualquier activación social repetida no cambie el estado de envío ni cree éxito

### Implementation for User Story 5

- [X] T047 [US5] Integrar `SocialButton` reutilizado en `src/ui/features/registration/RegistrationForm.tsx` para Google y Apple
- [X] T048 [US5] Mostrar el texto exacto “Próximamente” mediante `Alert tone="info"` sin iniciar autenticación ni navegación
- [X] T049 [US5] Verificar que las activaciones sociales no modifiquen `RegistrationAttempt` ni produzcan `RegistrationResult.status: 'valid'`

**Checkpoint**: US5 completa; todas las historias pueden integrarse sin ampliar el alcance.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Completar trazabilidad, accesibilidad, seguridad, documentación y verificaciones globales.

- [X] T050 [P] Ejecutar una revisión de trazabilidad FR/US/SC contra las pruebas en `src/**/*.test.ts` y `src/**/*.test.tsx`
- [X] T051 [P] Ejecutar pruebas de teclado y revisar etiquetas, foco, `role=alert`, `role=status`, contraste y navegación en `src/ui/features/registration/`
- [X] T052 [P] Revisar que ninguna contraseña o confirmación aparezca en URLs, `console`, logs, DOM de error o mensajes visibles
- [X] T053 Actualizar `README.md` con acceso a `/registro` y distinguir que la funcionalidad es simulada
- [X] T054 [P] Ejecutar `npm test`, `npm run test:coverage`, `npm run lint`, `npm run format`, `npm run typecheck` y `npm run build`
- [X] T055 [P] Ejecutar `npm run audit:deps`, `npm run audit:licenses` y `npm run scan:secrets`
- [X] T056 Ejecutar `npm run verify` y detener la integración si cualquier control falla
- [X] T057 Ejecutar el recorrido completo de `specs/002-registro-clientes/quickstart.md` con desktop, móvil y teclado
- [X] T058 [P] Confirmar que Login conserva sus escenarios de autenticación existentes y solo añade la presentación del mensaje de éxito
- [X] T059 Registrar en el plan de revisión que no hubo persistencia, backend ni modificación de autenticación de Login

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias; puede iniciar inmediatamente.
- **Foundational (Phase 2)**: Depende de Setup y BLOQUEA todas las historias.
- **User Stories (Phase 3+)**: Dependen de Foundational. Después pueden ejecutarse en paralelo.
- **Polish (Phase N)**: Depende de todas las historias deseadas.

### User Story Dependencies

- **US1**: Independiente después de Foundational; define el recorrido MVP.
- **US2**: Independiente de US1, pero comparte el mismo modelo y reducer fundacional.
- **US3**: Depende de que las pantallas básicas existan, pero no modifica Login más allá del mensaje.
- **US4**: Depende de que US1 tenga los componentes visuales; puede desarrollarse en paralelo una vez definidos los archivos.
- **US5**: Independiente del resultado válido, pero se integra en el formulario común.

### Within Each User Story

- Tests (TDD) antes de implementación.
- Dominio antes de aplicación/UI.
- Componentes y estado antes de integración.
- La navegación se integra después del formulario.

---

## Parallel Opportunities

- Setup: T002 y T003 pueden ejecutarse en paralelo.
- Foundational: T006 y T011 pueden ejecutarse en paralelo; T004/T005 y T007/T008 siguen dependencias test→implementación.
- US1: T013-T015 en paralelo; T016 puede comenzar al mismo tiempo.
- US2: T023-T025 en paralelo.
- US3: T031-T033 en paralelo.
- US4: T038-T039 en paralelo y T040-T041 en paralelo.
- US5: T045-T046 en paralelo.
- Polish: las tareas marcadas [P] pueden ejecutarse en paralelo cuando usen procesos independientes.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 y Phase 2.
2. Completar US1.
3. Validar éxito, redirección, mensaje y ausencia de persistencia.
4. Detenerse para validar el MVP antes de continuar.

### Incremental Delivery

1. Setup + Foundation.
2. US1: flujo exitoso completo.
3. US2: validaciones inline y corrección.
4. US3: acceso directo y retorno.
5. US4: responsive y accesibilidad visual.
6. US5: opciones sociales informativas.
7. Polish y verificación completa.

---

## Notes

- `[P]` significa archivos independientes sin dependencias incompletas.
- `[USn]` aparece solamente en tareas de historias de usuario.
- Las tareas con campos citan `specs/002-registro-clientes/data-model.md` y el nombre exacto `RegistrationAttempt.<field>`.
- Se reutilizan componentes existentes; no se añade router, backend, almacenamiento ni librería de formularios.
