---
description: "Task list for 002-register-user"
---

# Tasks: Registro de usuario de KynWallet

**Input**: Design documents from `/specs/002-register-user/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-register.md,
contracts/registration-gateway.md, quickstart.md

**Tests**: OBLIGATORIAS. La Constitución (Principio I) requiere escribir las pruebas antes del
código de producción y verificar que fallen.

**Organization**: Las tareas se agrupan por historia de usuario; las pruebas se escriben primero
y mantienen trazabilidad con los IDs de escenarios/FR.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo sin editar los mismos archivos.
- **[Story]**: Historia correspondiente (US1–US4).
- Las pruebas viven junto al código (`*.test.ts(x)`), siguiendo el patrón existente.
- Los nombres de pruebas deben incluir el ID de escenario o requisito que verifican.

---

## Phase 1: Foundational Analysis

**Purpose**: Confirmar compatibilidad con la arquitectura existente sin introducir alcance nuevo.

- [ ] T001 Revisar `src/domain/validation.ts`, `src/domain/messages.ts` y las pruebas actuales para reutilizar las reglas de correo, longitudes y convenciones de errores.
- [ ] T002 Investigar el mínimo mecanismo compatible con `src/App.tsx` para las rutas requeridas `/login` y registro, y para mostrar el mensaje de éxito tras navegar; no añadir dependencia sin justificación (Constitución 4.2, 7.4).
- [ ] T003 Confirmar el límite de la operación de registro: documentar el resultado exitoso sin añadir persistencia, backend, unicidad de correo ni tratamiento de errores no especificados.

**Checkpoint**: decisiones de ruta y de alcance documentadas; ningún comportamiento de producto añadido.

---

## Phase 2: User Story 1 - Crear una cuenta (Priority: P1)

**Goal**: validar el formulario completo y, ante resultado exitoso, navegar a `/login` con un mensaje de éxito.

**Independent Test**: usar datos válidos, aceptar los términos y comprobar el efecto de éxito; verificar también que un resultado no exitoso nunca aparece como éxito, conforme al contrato aprobado.

### Tests for User Story 1

- [ ] T004 [P] [US1] Escribir pruebas de dominio para campos obligatorios, correo válido, longitud de contraseña, coincidencia de contraseñas y aceptación de términos (FR-001–FR-003, FR-007); verificar que fallen antes de implementar.
- [ ] T005 [P] [US1] Escribir pruebas del estado/reducer de registro para valores iniciales, edición, validación y bloqueo de envío inválido, siguiendo `data-model.md`.
- [ ] T006 [US1] Escribir prueba de integración para envío válido y navegación a `/login` con mensaje de éxito (US1-1, FR-006).

### Implementation for User Story 1

- [ ] T007 [US1] Implementar tipos y validaciones de registro en `src/domain/` reutilizando las reglas existentes y sin duplicarlas.
- [ ] T008 [US1] Implementar el estado o hook del formulario en `src/ui/features/register/` hasta pasar las pruebas de dominio y estado.
- [ ] T009 [US1] Implementar el formulario de registro en `src/ui/features/register/`, reutilizando los controles existentes cuando encajen; los errores deben quedar asociados a los campos (FR-010).
- [ ] T010 [US1] Conectar la operación mediante abstracción inyectada solo según el alcance confirmado en T003; no añadir persistencia no aprobada.
- [ ] T011 [US1] Implementar el efecto observable de éxito: `/login` y mensaje anunciado, usando la estrategia mínima confirmada en T002 (FR-006).

**Checkpoint**: las validaciones y el resultado exitoso se verifican sin persistencia implícita.

---

## Phase 3: User Story 2 - Corregir errores (Priority: P1)

**Goal**: mostrar errores inline para valores inválidos y no procesar el registro.

### Tests for User Story 2

- [ ] T012 [P] [US2] Añadir pruebas para enviar campos vacíos y verificar errores obligatorios y no invocación del registro (US2-1).
- [ ] T013 [P] [US2] Añadir pruebas para correo inválido y contraseña inferior a ocho caracteres (US2-2, US2-3).
- [ ] T014 [P] [US2] Añadir pruebas para confirmación ausente/distinta y términos sin aceptar; verificar que el registro no se procesa (US2-4, US2-5).
- [ ] T015 [US2] Añadir prueba de corrección de un campo y actualización/eliminación de su error (US2-6).

### Implementation for User Story 2

- [ ] T016 [US2] Completar la validación centralizada para los casos cubiertos por T012–T015 usando mensajes en un único módulo.
- [ ] T017 [US2] Completar la asociación accesible de errores inline y el enfoque al primer error cuando sea compatible con los patrones existentes (FR-010).

**Checkpoint**: ningún caso inválido procesa el registro; errores accesibles y corregibles.

---

## Phase 4: User Story 3 - Navegar y ver opciones sociales informativas (Priority: P2)

**Goal**: el enlace vuelve a `/login` y las opciones de Google y Apple informan que estarán disponibles próximamente.

### Tests for User Story 3

- [ ] T018 [P] [US3] Probar que Google y Apple muestran exactamente "Próximamente" y no llaman a una autenticación social (US3-1).
- [ ] T019 [P] [US3] Probar que el enlace "¿Ya tienes cuenta? Inicia sesión" navega a `/login` (US3-2, FR-005).
- [ ] T020 [US3] Probar que visitar `/login` desde el enlace no presenta un mensaje de éxito de registro.

### Implementation for User Story 3

- [ ] T021 [US3] Integrar `SocialButton`, `Alert` y el enlace de navegación conforme a sus contratos existentes.
- [ ] T022 [US3] Completar resolución de ruta `/login` usando la decisión de T002, sin añadir rutas no solicitadas.

**Checkpoint**: los destinos y avisos son consistentes con los escenarios de aceptación.

---

## Phase 5: User Story 4 - Diseño adaptable (Priority: P2)

**Goal**: dos paneles en escritorio y solo el formulario en móvil.

### Tests for User Story 4

- [ ] T023 [P] [US4] Añadir pruebas de estructura/renderizado para layout escritorio de dos paneles y vista móvil sin panel de marca (US4-1, US4-2, FR-008).
- [ ] T024 [US4] Ejecutar revisión visual y accesible en los anchos móviles y de escritorio del proyecto.

### Implementation for User Story 4

- [ ] T025 [US4] Implementar los estilos responsivos del registro reutilizando tokens existentes, sin alterar la vista de login fuera de lo necesario.
- [ ] T026 [US4] Ajustar la composición del panel visual de registro solo a partir del contenido disponible en el diseño/requisitos; no añadir copy o controles.

**Checkpoint**: layout móvil muestra únicamente formulario; escritorio muestra dos paneles.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T027 [P] Añadir pruebas axe-core para el registro, estados de error y aviso social (FR-010, SC-005).
- [ ] T028 [P] Añadir prueba que compruebe que la contraseña no aparece en URL, logs, errores ni resultados (FR-011).
- [ ] T029 Actualizar `README.md` y quickstart del feature con el comportamiento implementado, sin documentar persistencia no existente (Constitución 8.3).
- [ ] T030 Ejecutar `npm run lint`, `npm run format`, `npm run typecheck`, `npm test` y `npm run build`; ejecutar `npm run verify` antes de integrar conforme a los controles configurados.
- [ ] T031 Verificar manualmente los escenarios de `quickstart.md` y mantener trazabilidad entre defectos, tareas y pruebas.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational Analysis**: primero, pues resuelve compatibilidad de rutas y límites de alcance.
- **US1**: requiere las decisiones de análisis y desbloquea el formulario funcional.
- **US2**: comparte formulario y validaciones con US1; implementar después de su base.
- **US3**: usa las rutas y controles compartidos; puede desarrollarse en paralelo con reglas de validación si no modifica los mismos archivos.
- **US4**: puede avanzar en paralelo con dominio/validación una vez revisados los componentes de layout.
- **Polish**: requiere las historias implementadas.

### Within Each User Story

- Escribir primero las pruebas y observarlas fallar (TDD).
- Implementar dominio antes de conectarlo a UI.
- Ejecutar pruebas relacionadas y controles de calidad después de cada historia.
- No crear almacenamiento ni resultados de servicio más allá de las decisiones aprobadas.
