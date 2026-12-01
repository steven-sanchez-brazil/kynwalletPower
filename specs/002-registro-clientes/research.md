# Phase 0 Research: Registro de clientes

## R1: Routing sin dependencias nuevas

- **Decision**: Seleccionar Login o Registro por `window.location.pathname` en `App.tsx`, sin React Router.
- **Rationale**: Son dos rutas y el proyecto no tiene router. Evita una dependencia nueva y mantiene la composición simple.
- **Alternatives considered**: React Router (mayor complejidad); hash routing (URLs menos naturales para `/registro`).

## R2: Transporte del mensaje de éxito

- **Decision**: Usar `history.pushState({ registrationSuccess: true }, '', '/login')` y consumir esa marca al abrir Login.
- **Rationale**: Mantiene el mensaje sin backend, sin persistencia de cuentas y sin exponer datos personales en la URL.
- **Alternatives considered**: sessionStorage (persistencia innecesaria); query string (más observable); global singleton (acoplamiento y riesgo de estado duplicado).

## R3: Validación compartida

- **Decision**: Crear `domain/registration.ts` con validadores puros y mensajes únicos en `MESSAGES`.
- **Rationale**: Satisface el principio de única fuente y permite pruebas unitarias sin React.
- **Alternatives considered**: Validación dentro del componente (duplicada y acoplada); librería de formularios (dependencia innecesaria).

## R4: Reutilización visual

- **Decision**: Reutilizar `BrandPanel`, `TextField`, `PasswordField`, `Button`, `Checkbox`, `Divider`, `SocialButton` y `Alert`.
- **Rationale**: Todos pertenecen al sistema de UI existente y cubren los controles del frame sin duplicarlos.
- **Alternatives considered**: Componentes paralelos (duplicación); reemplazar el BrandPanel (riesgo de alterar Login).

## R5: Contexto visual del frame

- **Decision**: Usar la referencia adjunta para titular, subtítulo, composición, campos, acciones y proporciones. El BrandPanel del registro usa: “Comienza tu camino financiero.” y “Crea tu cuenta en minutos y empieza a disfrutar de recibir y administrar dinero desde cualquier lugar.”. El formulario usa “Crea tu cuenta”, subtítulo “Comparte tus datos para comenzar”, placeholders observados y botones Google/Apple.
- **Rationale**: La imagen adjunta permite cerrar el contexto visual y coincide con el prototipo solicitado.
- **Alternatives considered**: No asumir detalles fue el estado previo; una vez recibida la imagen, ya puede usarse como referencia aprobada.

## R6: Accesibilidad

- **Decision**: Reutilizar el patrón existente de labels asociadas, `aria-invalid`, `aria-describedby`, `role=alert/status`, foco al primer error y botones nativos.
- **Rationale**: Son verificables con axe-core y cubren WCAG 2.1 AA para el contrato funcional.
- **Alternatives considered**: Validación visual sin atributos ARIA (rechazada); librería de accesibilidad adicional (innecesaria).

## R7: Prueba funcional responsive

- **Decision**: Testing Library/axe para comportamiento y vistas condicionales; comprobación CSS manual o navegador para 320px/desktop y ausencia de overflow.
- **Rationale**: Vitest/jsdom no evalúa media queries ni layout real.
- **Alternatives considered**: Añadir Playwright sería una nueva dependencia con costo no requerido para el alcance actual.

