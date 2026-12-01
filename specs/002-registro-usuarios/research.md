# Research: Registro de Usuarios de KynWallet

Fase 0 del plan. Cada decisión resuelve una incógnita del contexto técnico o una práctica a seguir.
Fuente del diseño: MCP de Figma, archivo `E3BZGsN89aPcFhDyLP1G6m`, frame `04 · Registro`
(nodo `31:2`), leído con `get_metadata` y `get_design_context`.

## R1 · Navegación entre `/login` y `/registro` sin dependencia nueva

- **Decision**: enrutamiento mínimo propio en `src/ui/routing/`: una función pura
  `resolveRoute(pathname)` (`/registro` → `register`; cualquier otra → `login`) y un hook
  `useRoute()` basado en `history.pushState`, el evento `popstate` y `useSyncExternalStore`.
  `navigate(path)` agrega una entrada al historial. La raíz y las rutas desconocidas se
  normalizan a `/login` con `history.replaceState`.
- **Rationale**: solo hay dos pantallas y ningún parámetro de ruta; ~40 líneas cubren FR-016 y
  FR-017 (enlace directo, atrás/adelante). Constitución 4.2/4.3 (KISS, YAGNI) y 7.4 (toda
  dependencia nueva debe justificarse frente a alternativas existentes).
- **Alternatives considered**: `react-router` (dependencia nueva, licencia MIT válida, pero
  sobredimensionada para 2 rutas fijas); estado de vista sin URL (incumple FR-017: `/login` es
  requisito de negocio); rutas con hash `#/login` (dirección distinta a la pedida).
- **Nota**: el servidor de Vite (dev y preview) ya responde `index.html` para cualquier ruta, así
  que abrir `/registro` directamente funciona sin configuración adicional.

## R2 · Mensaje de éxito "una sola vez" tras el registro (FR-011)

- **Decision**: el mensaje vive en el estado de `App` (memoria de React), no en la URL ni en
  `history.state`. `App` lo fija al recibir `onRegistered` y navega a `/login`; cualquier otra
  navegación (enlaces, atrás/adelante) lo limpia. Recargar la página lo pierde.
- **Rationale**: `history.state` sobrevive a la recarga (contradice US1-5); la URL
  (`?registered=1`) expondría estado en la dirección y también sobrevive a la recarga (FR-022).
- **Alternatives considered**: `sessionStorage` (sobrevive a la recarga), parámetro de consulta.

## R3 · Almacén de cuentas compartido entre login y registro (Clarification 1)

- **Decision**: nuevo puerto `RegistrationGateway` (`register(request) → RegistrationResult`)
  implementado por la clase existente `InMemoryAuthGateway`, que pasa a copiar las cuentas
  iniciales en una lista interna mutable. Una sola instancia, creada en `main.tsx`, se inyecta en
  ambos casos de uso, por lo que una cuenta registrada puede iniciar sesión hasta recargar.
- **Rationale**: interfaces separadas y específicas por cliente (Constitución 2.4); una sola
  fuente de verdad de cuentas (4.1); la UI y la aplicación siguen sin conocer la infraestructura
  (3.2). El comportamiento existente de `authenticate` no cambia (pruebas actuales siguen en verde).
- **Alternatives considered**: clase `InMemoryAccountStore` nueva usada por dos adaptadores (más
  piezas sin requisito que lo pida, 4.2); duplicar la lista de cuentas (viola 4.1).
- **Configuración inválida** (`VITE_DEMO_USERS` ausente o inválida → `accounts === null`):
  `register` devuelve `unavailable`, coherente con el login, que tampoco funcionaría.

## R4 · Reglas de validación del registro (FR-003 a FR-007)

- **Decision**: reglas en el dominio (`src/domain/registration.ts`), reutilizando las de correo
  y contraseña ya existentes en `src/domain/validation.ts` (se exportan `validateEmail` y
  `validatePassword`). Nombre: tras `trim`, 2–80 caracteres, patrón Unicode
  `^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$` (debe comenzar con letra). Confirmación: obligatoria e
  idéntica. Términos: obligatorios.
- **Rationale**: Constitución 3.3 (reglas en el dominio), 4.1 (una sola fuente por regla), 5.1
  (lista de permitidos por tipo, formato y longitud). El máximo de 80 coincide con el
  `displayName` que ya usa `loadDemoAccounts`; se mueve a la constante de dominio
  `FULL_NAME_MAX_LENGTH` y ambos la usan.
- **Alternatives considered**: librería de validación (zod, yup): dependencia nueva innecesaria
  para 5 reglas.

## R5 · Diseño de Figma: diferencias con la pantalla de login

Comparación de `get_design_context` del nodo `31:2` con lo implementado para `01 · Login` (`2:2`):

| Elemento | Login (actual) | Registro (Figma) | Decisión |
|---|---|---|---|
| Degradado del panel | `121.19deg, #ff8a65 0% → #ef5226 70.71%` | `70.73deg, #ff8a65 31.70% → #ef5226 83.46%` | Nuevo token `--brand-gradient-register`; `BrandPanel` recibe `variant` |
| Logo | `logo-mark.svg` (píldora 20×44 + círculo) | Dos elipses: blanca 10×28 y blanca 55 % 14×14 desplazada (4, 12); texto a 22 px | Descargar `logo-dot.svg` y `logo-dot-2.svg`; usarlos en la variante `register` |
| Titular | "Tu dinero, sin fronteras." | "Comienza tu / camino financiero." | `BrandPanel` recibe `title` y `description` |
| Texto de apoyo | 508 px | "Crea tu cuenta en minutos…" 500 px | Prop `description` |
| Tarjeta | Igual | Igual (+ línea del chip `rgba(22,24,44,.15)` 4 px) | Se reutiliza; la línea del chip se muestra solo en la variante `register` para no alterar el login aprobado |
| Ojo de contraseña | `eye.svg` contorno `#8A8CA8` | Elipse rellena `#A9ABC2` al 50 % | Descargar `eye-filled.svg`; `PasswordField` recibe `toggleIcon` opcional |
| Icono social | `social-placeholder.svg` `#8A8CA8` | Círculo `#D7D9E6` | Descargar `social-dot.svg`; `SocialButton` recibe `icon` opcional |
| Separador | Líneas iguales | Líneas de 165 y 100 px (asimetría del prototipo) | Se reutiliza `Divider` (líneas iguales); se considera un artefacto del prototipo |
| Espaciado | `gap` 22 px | Bloques de campo cada 92 px (76 + 16), subtítulo a 6 px del título | `gap` 16 px en el formulario de registro; título/subtítulo a 6 px |

- **Rationale**: fidelidad al frame (criterio de evaluación, FR-020) extendiendo componentes con
  props opcionales (Constitución 2.2 abierto/cerrado, 8.5 reutilización) sin alterar el login.
- **Alternatives considered**: reutilizar los recursos del login tal cual (pierde fidelidad);
  componentes nuevos `RegisterBrandPanel` / `RegisterPasswordField` (duplicación, 4.1).

## R6 · Contraste WCAG 2.1 AA

- **Decision**: se reutilizan los tokens accesibles ya aprobados para el login: botón y enlaces
  `--brand-700` (Figma `#ff6b3d` / `#ef5226`), textos secundarios y placeholder `--neutral-600`
  (Figma `#8a8ba8` / `#a9abc2`), bordes `--neutral-border` (Figma `#d7d9e6`). Los colores
  del panel de marca son idénticos al login.
- **Rationale**: Constitución 8.4; mismas mediciones que `specs/001-login-billetera/research.md`
  (R3). El nuevo icono del ojo es decorativo dentro de un botón con nombre accesible, pero el
  control necesita 3:1 (WCAG 1.4.11): `#A9ABC2` al 50 % sobre blanco no lo alcanza. Se mantiene
  el recurso de Figma y el estado del botón se comunica con `aria-pressed` y foco visible; se
  registra como desviación pendiente de aprobación de diseño (8.6).

## R7 · Casilla de términos con enlace dentro de la etiqueta

- **Decision**: `Checkbox` acepta `label: ReactNode`, `error`, y `ref`. La etiqueta del registro es
  "Acepto los " + `Button variant="link"` "términos y condiciones". El error se vincula con
  `aria-describedby` y `aria-invalid` como en `TextField`.
- **Rationale**: el nombre accesible de la casilla queda "Acepto los términos y condiciones";
  según HTML, activar un descendiente interactivo de `<label>` no alterna el control, lo que
  cumple US4-2. Una prueba lo verifica.
- **Alternatives considered**: enlace fuera de la etiqueta (nombre accesible incompleto
  "Acepto los").

## R8 · Mensajes de éxito y "Próximamente" (Clarification 2)

- **Decision**: `Alert tone="info"` (`role="status"`) para el éxito en el login y para
  "Próximamente". Errores de envío del registro: `Alert tone="error"` (`role="alert"`).
- **Rationale**: reutiliza el componente existente (8.5), anuncia a lectores de pantalla y evita
  `window.alert` (decisión de clarificación). No se agrega un tono "success" (YAGNI, 4.3).

## R9 · Observabilidad (8.7)

- **Decision**: igual que el login, no se agregan logs en esta demostración solo-cliente; no hay
  backend que los reciba y la regla ESLint `no-console` lo prohíbe. Se registra como desviación
  heredada del feature 001, sin datos personales expuestos (FR-022).

## R10 · Estrategia de pruebas (Constitución I, 8.1)

- **Decision**: TDD por capa con Vitest. Dominio: tabla de casos de `validateRegistration`.
  Aplicación: `createRegisterAccount` (normaliza, captura excepciones). Infraestructura:
  `InMemoryAuthGateway.register` (C1–C6 del contrato) y login tras registro. UI: reductor,
  `RegisterForm` con Testing Library (US1–US4), enrutamiento (`resolveRoute`, `useRoute`), `App`
  (flujo completo registro → login → bienvenida) y axe en cada estado (SC-005). Los nombres de los
  casos incluyen el escenario o requisito (`US2-4`, `FR-012`) para trazabilidad (9.2).
