# Research: Pantalla de Registro de Usuarios de KynWallet

**Feature**: `002-registro-usuarios` | **Date**: 2026-12-01

Resuelve las incógnitas del Technical Context de [plan.md](./plan.md). No quedan
`NEEDS CLARIFICATION`. No existen BRD ni ARD en el repositorio (ver R1).

## R1. Insumos que el pedido dejó como marcador de posición

- **Decision**: se toman del propio repositorio, sin dependencias nuevas.
  - *Stack*: el de [package.json](../../package.json) y `package-lock.json` (versiones exactas en
    el plan).
  - *Módulos reutilizables*: los de `src/` listados en el plan (Constitución 7.4 y 8.5).
  - *ARD*: no existe ningún documento ARD ni BRD en el repositorio. Se aplica el Principio VI
    como "N/A" y las restricciones arquitectónicas efectivas son las de la Constitución
    (Principio III) más las decisiones de la spec 001. Si se incorporan, el plan DEBE revisarse.
- **Rationale**: el pedido contenía `[indica tu stack…]` y `[menciona módulos…]` sin completar;
  inventar valores incumpliría el Principio VI y la trazabilidad (9.2).
- **Alternatives considered**: detener el plan hasta recibir los datos (rechazada: el repositorio
  ya los determina sin ambigüedad).

## R2. Enrutamiento `/login` y `/registro`

- **Decision**: enrutador propio mínimo basado en la History API, sin dependencia nueva, en
  `src/ui/routing/`: un hook `useRoute()` (suscrito a `popstate` con `useSyncExternalStore`),
  una función `navigate(path, { replace })` y un componente `Link` (`<a href>` con
  interceptación del clic sin modificadores). Rutas: `/login`, `/registro`; `/` y cualquier
  ruta desconocida se reemplazan por `/login`.
- **Rationale**: son 2 rutas y ninguna necesita parámetros, anidación ni cargadores. Una
  dependencia nueva exige licencia, mantenimiento y análisis de vulnerabilidades (7.1, 7.3) y
  justificación frente a alternativas (7.4); el enrutador propio son ~40 líneas, probables con
  jsdom y no toca dominio ni aplicación (Principios III y IV). La UI usa `<a href>` para
  navegación (semántica de enlace, clic central y teclado), a diferencia del botón con estilo de
  enlace del login 001.
- **Alternatives considered**: `react-router` (v7; MIT y mantenido, pero añade una dependencia y
  una API amplia para 2 rutas: viola YAGNI); estado local `view` sin URL (incumple el
  requisito explícito de `/login` y `/registro`, y rompe atrás/adelante).
- **Notas**: el servidor de Vite (`dev` y `preview`) ya devuelve `index.html` para rutas
  desconocidas (fallback SPA); un despliegue estático real DEBE configurar el mismo fallback
  (documentado en quickstart).

## R3. Dónde vive el aviso de registro exitoso

- **Decision**: estado en memoria en `App` (`registrationNotice: boolean`), no en
  `history.state`, query string ni almacenamiento del navegador. Se activa solo cuando el
  formulario de registro notifica éxito y navega a `/login`; cualquier otra navegación
  (enlaces, atrás/adelante por `popstate`) o la recarga lo desactivan.
- **Rationale**: la spec exige que el aviso no aparezca al entrar directo a `/login`, al
  recargar ni al volver a visitar la ruta (caso borde). `history.state` y la URL sobreviven a la
  recarga; el estado en memoria no. Tampoco hay datos sensibles en el aviso (FR-014).
- **Alternatives considered**: parámetro `?registered=1` (persiste al recargar, y se puede
  forjar); `sessionStorage` (almacenamiento persistente: prohibido por el espíritu de FR-014 y
  innecesario).

## R4. Almacén de cuentas compartido entre inicio de sesión y registro

- **Decision**: nuevo adaptador `InMemoryAccountStore` (lista mutable de cuentas o `null` si la
  configuración de demostración es inválida) usado por `InMemoryAuthGateway` (existente,
  refactorizado para recibir el almacén) y por el nuevo `InMemoryRegistrationGateway`. Dos
  puertos separados en aplicación: `AuthGateway` (existente) y `RegistrationGateway` (nuevo).
- **Rationale**: FR-013 exige que la cuenta recién creada inicie sesión sin recargar; ambos
  adaptadores deben ver los mismos datos. Dos puertos mantienen interfaces específicas para cada
  cliente (2.4) y una sola responsabilidad por clase (2.1); el almacén evita compartir un
  arreglo mutable de forma implícita. Si `accounts` es `null`, el registro responde
  `unavailable` (caso borde de la spec).
- **Alternatives considered**: una única clase que implemente ambos puertos (mezcla
  responsabilidades); empujar cuentas al arreglo de `loadDemoAccounts` (acoplamiento oculto).
- **Impacto en pruebas**: el cambio de constructor de `InMemoryAuthGateway` obliga a adaptar sus
  pruebas existentes, que DEBEN seguir pasando sin cambiar sus expectativas (refactor en verde,
  Principio I.2).

## R5. Modelo de cuenta y rol "Cliente"

- **Decision**: tipo de dominio `Account` = `{ email, password, displayName, role }` con
  `role: 'Cliente'` (unión de un solo valor, ampliable más adelante). Una función pura
  `createCustomerAccount(data)` construye la cuenta con el rol fijado por el sistema y sin copiar
  propiedades desconocidas del objeto de entrada. `DemoAccount` (configuración) se mantiene y el
  almacén le asigna el mismo rol al cargarlas.
- **Rationale**: FR-024 y la aclaración de la sesión 2026-12-01. Construir la cuenta
  explícitamente (lista de propiedades permitidas) impide asignación masiva de privilegios
  (5.1, 5.2). No se implementa autorización: el rol es solo un atributo (Principio IV; la
  aclaración eligió el atributo, "preparado para futuros roles").
- **Alternatives considered**: sin rol (opción A de la aclaración; descartada por el usuario).

## R6. Regla del nombre completo

- **Decision**: función de dominio pura: tras `trim()`, longitud 2–100 y patrón
  `/^[\p{L}\p{M}' .-]+$/u` (letras Unicode, marcas combinantes para tildes, espacio, apóstrofe,
  guion y punto). Mensajes: vacío → "Ingresa tu nombre completo"; fuera de regla → "Ingresa un
  nombre válido".
- **Rationale**: lista de permitidos exigida por 5.1 y aclarada en la sesión 2026-12-01; las
  propiedades Unicode cubren tildes y ñ sin enumerar caracteres. El apóstrofe tipográfico `’`
  no está en la lista; la spec solo permite "apóstrofe" y se interpreta como `'`.
- **Observación**: la spec no exige una letra; un nombre como `--` pasaría. Se mantiene el
  comportamiento literal de la spec y se registra como mejora opcional (no se amplía el
  alcance, Principio IV).

## R7. Orden de validación y mensajes

- **Decision**: una sola función de dominio `validateRegistration(data)` devuelve un
  `Partial<Record<RegistrationField, string>>`; la UI la usa para errores en vivo (al salir del
  campo y al enviar, como en 001) y el caso de uso la vuelve a ejecutar antes de crear la cuenta
  (defensa en profundidad en el límite, 5.1). Orden de foco ante errores: nombre, correo,
  contraseña, confirmación, términos. Reutiliza `normalizeEmail`, `isValidEmail`,
  `PASSWORD_MIN_LENGTH` y `PASSWORD_MAX_LENGTH` de `domain/validation.ts` (DRY, 4.1).
- **Mensajes nuevos** (en `domain/messages.ts`, fuente única): `NAME_REQUIRED`, `NAME_INVALID`,
  `CONFIRM_REQUIRED`, `PASSWORDS_MISMATCH`, `TERMS_REQUIRED`, `REGISTER_REJECTED`,
  `REGISTER_UNAVAILABLE`, `REGISTER_SUCCESS`, `COMING_SOON`.
- **Rationale**: una fuente de verdad para las reglas; los mismos tests de dominio fijan el
  contrato para UI y caso de uso.

## R8. Resultado hacia la UI y no revelar la existencia del correo

- **Decision**: el puerto `RegistrationGateway` distingue `created`, `email-taken` y
  `unavailable` (necesario para el evento de log y para la lógica del adaptador); el caso de uso
  `registerUser` colapsa `email-taken` en `{ kind: 'rejected' }` hacia la UI, que muestra la
  alerta genérica "No pudimos crear la cuenta. Revisa tus datos o inicia sesión." sin marcar
  ningún campo y conservando los valores.
- **Rationale**: aclaración 1 (5.4/5.5): la capa de presentación nunca recibe la causa. El
  evento interno sí distingue la causa (FR-025).
- **Limitación**: la espera simulada igual para ambos casos evita una diferencia de tiempo
  trivial; en una app solo-cliente un atacante con acceso al código podría inspeccionar el
  almacén, por lo que la mitigación es de diseño, no de confidencialidad real (demo).

## R9. Registro de eventos (FR-025)

- **Decision**: puerto `RegistrationEventLogger { log(event) }` con
  `RegistrationEvent = { type: 'account-created' | 'validation-failed' | 'account-exists' |
  'service-unavailable'; at: string }` (`at` en ISO-8601, generado con un reloj inyectado). El
  adaptador `ConsoleRegistrationEventLogger` escribe un JSON de una línea con `console.info`.
  ESLint prohíbe `no-console` en todo el proyecto; se añade una excepción acotada a ese único
  archivo. El contrato obliga a que `log` no lance excepciones (el adaptador captura sus
  errores).
- **Rationale**: 5.5 y 8.7 exigen eventos estructurados sin datos sensibles; el tipo del evento
  no tiene campos para valores del usuario, de modo que es imposible incluirlos por
  construcción (verificable por tipo y por prueba).
- **Alternatives considered**: `console.log` directo en el caso de uso (acopla aplicación a
  infraestructura, 3.2); librería de logging (dependencia innecesaria, 7.4).

## R10. Almacenamiento de contraseñas en memoria

- **Decision**: las contraseñas viven solo en memoria de la pestaña, igual que las cuentas de
  demostración de 001; no se persisten ni se registran. No se aplica hash.
- **Rationale**: 5.4 exige cifrado "en reposo"; aquí no hay reposo (sin persistencia) y las
  cuentas de demostración ya son texto plano por configuración. Hashear sin backend aportaría una
  falsa sensación de seguridad con `crypto.subtle` asíncrono y más complejidad (Principio IV).
- **Riesgo registrado**: desviación consciente listada en *Complexity Tracking* del plan.
  Cuando exista un backend, el hash y la verificación pertenecen a esa capa.

## R11. Reutilización y cambios mínimos en componentes existentes

| Necesidad | Reutiliza | Cambio |
|---|---|---|
| Nombre y correo | `TextField` | ninguno |
| Contraseña y confirmación (visibilidad independiente) | `PasswordField` | ninguno (estado local por instancia) |
| Casilla de términos con error | `Checkbox` | `label` pasa a aceptar `ReactNode`; añade `error?` y `ref?` de forma retrocompatible |
| Botón "Crear cuenta" con carga | `Button` | ninguno |
| Google / Apple | `SocialButton` | ninguno |
| Separador "o regístrate con" | `Divider` | ninguno |
| Alertas (genérica, "Próximamente", éxito) | `Alert` | ninguno (`error` e `info`; el éxito usa `info`) |
| Layout de dos paneles y móvil | `LoginScreen` + `BrandPanel` | se extrae `AuthScreen` (layout común) y `BrandPanel` recibe `title` y `subtitle` por props; el login sigue mostrando sus textos actuales |
| Enlaces de navegación | estilos de `Button` variante `link` | nuevo `Link` (`<a>`) que reutiliza esos estilos con `composes` |
| Tokens | `tokens.css` | ninguno (los colores de Figma ya están y los derivados de contraste se mantienen, ver R12) |

- **Rationale**: 8.5 y 7.4: se reutiliza antes de crear. Solo se crean `Link` y la pantalla de
  registro; los cambios a `Checkbox`, `BrandPanel` y el layout son retrocompatibles y cubiertos
  por sus pruebas existentes.
- **Riesgo**: un `<button>` dentro del `<label>` del checkbox puede generar una advertencia de
  accesibilidad en axe. Mitigación: la prueba `axe` de la pantalla lo detecta; si falla, el enlace
  "términos y condiciones" se renderiza como hermano del `label` (misma línea visual) y se
  asocia con `aria-describedby`.

## R12. Diferencias con Figma y accesibilidad (8.4, 8.6)

- **Decision**: igual que en 001, se conservan los tokens accesibles derivados (`--brand-700`,
  `--neutral-600`, `--neutral-border`) donde los colores exactos de Figma no alcanzan 4.5:1
  (texto) o 3:1 (bordes): botón principal, enlaces (`#EF5226` del Figma frente a `--brand-700`)
  y placeholders. El token `--neutral-500` (`#8a8ca8`) se mantiene frente al `#8A8BA8` del frame
  de registro: la diferencia es de un nivel en un canal y no es perceptible.
- **Rationale**: 8.4 es obligatoria; la desviación ya está registrada y pendiente de aprobación
  del responsable de diseño (001 plan, *Complexity Tracking*), y se extiende a esta pantalla.
- **Degradado**: se reutiliza `--brand-gradient` del panel de 001 (ángulo 121.19°) en lugar del
  70.73° del frame de registro, por coherencia entre pantallas; es una diferencia visual menor
  que DEBE confirmar diseño.

## R13. Responsive

- **Decision**: reutilizar los puntos de corte de `LoginScreen`/`BrandPanel`: panel de marca
  completo desde 960 px; por debajo, solo el logo sobre el formulario; 320 px sin scroll
  horizontal.
- **Rationale**: FR-019 coincide con el comportamiento ya implementado y probado; el requisito
  "solo el formulario en móvil" se cumple manteniendo el logo como encabezado de marca
  (la spec exige "marca identificable").

## R14. Seguridad de la entrada

- **Decision**: todo texto se renderiza como texto de React (codificación contextual por
  defecto, 5.1); nunca se usa `dangerouslySetInnerHTML`. El nombre mostrado a futuro llega solo
  tras pasar la lista de permitidos. Longitudes máximas aplicadas en validación y con
  `maxLength` solo como ayuda (no como control de seguridad).
- **Rationale**: 5.1; la validación autoritativa está en dominio y se repite en el caso de uso.
