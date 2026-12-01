# Implementation Plan: Registro de usuario de KynWallet

**Branch**: `002-register-user` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-register-user/spec.md`

## Summary

Añadir el flujo de registro de KynWallet usando el stack y la estructura que ya existen en el
repositorio, y respetando la [Constitución del proyecto](../../.specify/memory/constitution.md).
Antes de implementar la UI, consultar el frame `04 · Registro` mediante el MCP oficial de Figma y
usar ese diseño como referencia visual. El formulario valida los cuatro campos y la aceptación de
términos, muestra errores inline, informa "Próximamente" para Google y Apple, y navega a `/login`
con un mensaje de éxito al completarse el registro. Reutilizar los componentes existentes cuando
sus contratos apliquen, comenzar con pruebas que fallen y mantenerse dentro de los límites de la
especificación.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥ 20 para herramientas

**Primary Dependencies**: React 19, Vite 8, CSS Modules y las dependencias actuales del proyecto;
no cambiar el stack ni añadir dependencias sin justificación

**Storage**: No definido por esta feature. El sistema existente es una demo de cliente sin
backend ni base de datos; no añadir persistencia como parte de esta especificación.

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom y axe-core,
según configuración existente

**Target Platform**: Navegadores modernos y diseño adaptable, con ancho móvil mínimo de 320px
según el proyecto

**Project Type**: SPA de frontend existente

**Constraints**: TDD; capas Clean Architecture; WCAG 2.1 AA; no exponer contraseñas ni datos
personales; sin dependencias nuevas salvo justificación de acuerdo con la Constitución

**Scope**: Un formulario de registro, validaciones, estados informativos, navegación especificada
y adaptación de escritorio/móvil. No incluye backend, persistencia ni autenticación social.

## Design Reference via Figma MCP

- **File**: `f7uDsv8sh6ZOtK2OitTqtg` — `Billetera Virtual - Prototipos`.
- **Frame**: `04 · Registro`, node `31:2`
  ([abrir en Figma](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=31-2)).
- Antes de implementar estilos o composición visual, consultar el frame con el MCP oficial de
  Figma: obtener su contexto de diseño y captura del frame. Usar ambos como fuente para la
  estructura, jerarquía, contenido visual, medidas y comportamiento responsive que muestre el
  diseño. No inferir detalles que no estén en el frame ni en la spec.
- La especificación funcional determina el comportamiento requerido cuando difiera de elementos
  visuales del diseño. El requisito responsive de la spec prevalece: escritorio con dos paneles y
  móvil mostrando solo el formulario.
- Si el MCP no está conectado o no permite leer el archivo, no afirmar que se verificó el diseño
  vía MCP; registrar el bloqueo y solicitar acceso antes de cerrar la implementación visual.

## Constitution Check

| Principio / Regla | Aplicación al diseño | Estado |
|---|---|---|
| I. TDD | Cada regla y escenario tendrá pruebas antes del código de producción | Obligatorio |
| II. SOLID | La validación, caso de uso, puerto, infraestructura y UI conservarán responsabilidades separadas | Planificado |
| III. Clean Architecture | Dominio puro; aplicación depende de contratos; UI no depende de infraestructura concreta | Planificado |
| IV. DRY/KISS/YAGNI | Reutilizar validación, controles y tokens existentes; no sumar librerías de formulario o router sin necesidad demostrada | Planificado |
| V. Seguridad | Validar en el límite; no incluir contraseña en URL, logs o errores; no añadir almacenamiento de credenciales | Obligatorio |
| VI. BRD/ARD | No se conocen documentos para esta feature | N/A |
| 7. Dependencias | Reusar dependencias instaladas; cualquier adición requiere evaluación de licencia, mantenimiento y vulnerabilidades | Planificado |
| 8.1–8.3 Calidad | Pruebas con cobertura conforme a configuración, lint, formato, tipos y documentación coherente | Planificado |
| 8.4 Accesibilidad | Teclado, etiquetas, anuncios de error y contraste conforme a WCAG 2.1 AA | Obligatorio |
| 8.5–8.6 Reutilización y diseño | Reusar componentes del proyecto y adaptar el diseño de registro; no inventar contenido visual o funcional | Planificado |
| 9.2 Trazabilidad | Escenarios, FR, pruebas y tareas mantendrán IDs relacionados | Obligatorio |
| 9.3–9.4 Revisión y controles | Aplicar el flujo y controles existentes antes de integrar la implementación | Obligatorio |

**Resultado del gate**: listo para investigación y diseño. La persistencia y el transporte del
mensaje de éxito no se especifican; el diseño debe resolver únicamente lo necesario para cumplir
los resultados observables sin añadir comportamiento de producto.

## Project Structure

### Documentation (this feature)

```text
specs/002-register-user/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── registration-gateway.md
│   └── ui-register.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Expected Source Areas

```text
src/
├── domain/                       # Reglas y tipos de registro, sin dependencias de UI
├── application/                  # Caso de uso y puerto, si la operación requiere delegación
├── infrastructure/               # Solo adaptador que se justifique con el alcance aprobado
├── ui/
│   ├── components/               # Reutilizar TextField, PasswordField, Checkbox, Button,
│   │                             # SocialButton, Divider y Alert donde sus contratos encajen
│   ├── features/register/         # Formulario, estado y pantalla de registro
│   └── features/login/            # Presentar el mensaje de éxito requerido en /login
├── App.tsx                        # Resolver las vistas de registro y login
└── main.tsx                       # Mantener la raíz de composición existente
```

**Structure Decision**: mantener el proyecto único y las capas actuales. No añadir una librería
de formularios, router, servicio remoto ni almacenamiento. Confirmar en investigación cómo
soportar las dos rutas y el mensaje de éxito con el mínimo cambio compatible con la SPA actual.
La UI debe reutilizar los componentes compartidos cuando apliquen, manteniendo sus contratos y
estilos existentes siempre que no contradigan el frame ni los requisitos. La composición visual
específica de login no se asumirá idéntica.

### Existing Components to Reuse When Applicable

| Componente existente | Uso previsto en registro |
|---|---|
| `TextField` | Nombre completo y correo electrónico |
| `PasswordField` | Contraseña y confirmación de contraseña |
| `Checkbox` | Aceptación de términos y condiciones |
| `Button` | Acción principal "Crear cuenta" y variantes compatibles |
| `SocialButton` | Acciones de Google y Apple, conectadas al aviso "Próximamente" |
| `Divider` | Separador visual si aparece en el frame |
| `Alert` | Aviso "Próximamente" y mensaje de éxito, usando el rol/tono accesible apropiado |
| `BrandPanel`, `LoginScreen` | Inspeccionar antes de reutilizar; solo compartir estructura si permite representar fielmente el contenido de registro y el responsive requerido |

Rutas de los componentes: `src/ui/components/`, `src/ui/layout/BrandPanel/` y
`src/ui/features/login/`. Antes de modificar un componente compartido, revisar sus pruebas y
preservar el comportamiento de login existente.

## Complexity Tracking

| Área | Justificación / límite |
|---|---|
| Rutas `/login` y registro | Las dos navegaciones forman parte de FR-005 y FR-006; el mecanismo concreto se mantiene abierto para evitar añadir una dependencia sin justificación |
| Persistencia de cuenta | Fuera de la definición recibida; no implementar ni especificar almacenamiento persistente, backend o unicidad de correo en esta feature |
| Confirmación de éxito | Necesaria en `/login` por FR-006; el texto exacto no fue especificado y no se fija en este plan |
