# Research: Registro de usuario de KynWallet

**Feature**: `002-register-user` | **Date**: 2026-12-01

La investigación se limita a las decisiones necesarias para respetar el modelo existente y los
requisitos proporcionados.

## R1. Stack y arquitectura existente

- **Decision**: mantener React 19, TypeScript 5, Vite 8, CSS Modules, Vitest y Testing Library.
- **Evidence**: `package.json`, `vite.config.ts`, `src/App.tsx`, `src/main.tsx` y la estructura
  descrita en `specs/001-login-billetera/plan.md`.
- **Rationale**: el registro es una extensión del frontend existente; cambiar de stack no aporta
  valor al alcance.
- **Alternatives considered**: framework de servidor o aplicación aparte; descartados por no
  estar requeridos y por ampliar innecesariamente el proyecto.

## R2. Validaciones compatibles con el dominio actual

- **Decision**: reutilizar, cuando sea apropiado, las reglas ya implementadas en
  `src/domain/validation.ts`: correo normalizado para espacios periféricos y minúsculas, formato
  `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`, máximo de 254 caracteres y contraseña de 8 a 128 caracteres.
  El límite existente para `DemoAccount.displayName` es de 1 a 80 caracteres.
- **Rationale**: mantiene una sola fuente de reglas y coherencia con el modelo de login.
- **Boundary**: no añadir reglas de complejidad, formato de nombre u otras validaciones que no
  estén en la spec o en el modelo existente.

## R3. Campos y estado del formulario

- **Decision**: el formulario de registro necesita los cuatro valores descritos y el estado de
  aceptación de términos. La contraseña de confirmación se compara con la contraseña; no es una
  propiedad adicional del usuario.
- **Rationale**: corresponde directamente a FR-001, FR-002 y FR-007.
- **Alternatives considered**: librería de formularios; no se justifica para este formulario y
  añadiría una dependencia.

## R4. Rutas y mensaje de éxito

- **Evidence**: `src/App.tsx` actualmente monta solo el login, y `package.json` no declara una
  librería de rutas.
- **Decision**: implementar el comportamiento requerido para `/login` y la pantalla de
  registro usando la solución mínima que se determine en diseño. No añadir un router externo
  sin evidencia de que sea necesario.
- **Open boundary**: la spec requiere que el mensaje viaje al destino tras el registro, pero no
  define el mecanismo ni el texto del mensaje. Se debe resolver el transporte como detalle
  técnico sin cambiar la ruta observada ni persistir datos personales.

## R5. Alcance de creación y persistencia

- **Evidence**: `README.md` y `specs/001-login-billetera/spec.md` describen el sistema actual
  como demo cliente sin backend ni base de datos.
- **Decision**: esta documentación no especifica backend, base de datos, persistencia, unicidad
  de correo ni registro social, porque no forman parte de los requisitos recibidos.
- **Open boundary**: la fuente que produce un resultado exitoso de registro no está descrita.
  La implementación debe mantenerse dentro del alcance aprobado y no presentar una simulación
  como persistencia real.

## R6. Accesibilidad y seguridad

- **Decision**: los errores inline deben estar asociados programáticamente a sus campos; los
  avisos y el mensaje de éxito deben anunciarse a tecnologías de asistencia. No exponer
  contraseñas o datos personales en URL, logs o mensajes de error.
- **Rationale**: Constitución, reglas 5.4–5.5 y 8.4; contratos existentes de
  `TextField` y `Alert`.
- **Verification**: pruebas de Testing Library y axe-core, además de revisión de uso por
  teclado y contraste.
