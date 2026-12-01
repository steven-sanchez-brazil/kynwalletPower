# Research: Pantalla de Registro de KynWallet

Fase 0 de [plan.md](./plan.md). Al terminar no queda ningún `NEEDS CLARIFICATION`. El stack, los
tokens, la estrategia de pruebas y los controles de calidad se heredan sin cambios de
[`specs/001-login-billetera/research.md`](../001-login-billetera/research.md) (R1, R2, R3, R8 y
R9). Aquí solo se documentan las decisiones nuevas.

## R1. Rutas `/login` y `/registro` sin dependencias nuevas

- **Decision**: un router mínimo propio en `src/ui/routing/router.ts`, sobre la History API:
  - `ROUTES = { login: '/login', register: '/registro' }`.
  - `resolveRoute(pathname)`: devuelve `'login'` o `'register'`. Cualquier otra ruta,
    incluida `/`, se resuelve a `'login'` y se normaliza con `history.replaceState`.
  - `navigate(to)`: hace `history.pushState(null, '', to)` y emite un evento interno.
  - `useRoute()`: usa `useSyncExternalStore`, suscrito a `popstate` y al evento interno, para
    que "atrás" y "adelante" del navegador funcionen (US3-3).
  - `Link`: un `<a href>` real que, en un clic sin modificadores, llama a `preventDefault()` y a
    `navigate()`. Con Ctrl, Cmd o clic central deja actuar al navegador (abrir en otra pestaña).
- **Rationale**:
  - Solo hay dos rutas, sin parámetros, sin anidamiento y sin carga de datos. La solución más
    simple que da URLs reales es la History API, que ya trae el navegador (Constitución 4.2 y
    4.3, 7.4).
  - `useSyncExternalStore` es la API de React pensada para suscribirse a fuentes externas como
    `location`: no hace falta un contexto ni un estado global.
  - El servidor de desarrollo y `vite preview` ya devuelven `index.html` para cualquier ruta
    (`appType: 'spa'`, el valor por defecto), así que no se toca `vite.config.ts`.
- **Consecuencia operativa**: un hosting estático en producción debe reescribir `/login` y
  `/registro` a `index.html`. Queda documentado en quickstart.md y en el README.
- **Alternatives considered**:
  - `react-router`: es una dependencia más (licencia, auditoría, actualizaciones) con
    funciones que no se usan.
  - `wouter`: es pequeña, pero sigue siendo una dependencia y no aporta nada a dos rutas.
  - Rutas con hash (`/#/registro`): no cumplen las rutas `/login` y `/registro` que pide la spec.
  - Estado de React sin URL: no permite "atrás" (US3-3) ni compartir el enlace.

## R2. Almacén de cuentas compartido entre login y registro

- **Decision**: `InMemoryAccountStore` (infraestructura) se crea en `main.tsx` con las cuentas de
  `loadDemoAccounts` y expone `isAvailable()`, `findByEmail(email)` y `add(account)`. Lo reciben
  por constructor tanto `InMemoryAuthGateway` (modificado) como el nuevo
  `InMemoryRegistrationGateway`. El almacén se pierde al recargar la página, como exige FR-014.
- **Rationale**:
  - Hay una sola fuente de verdad de las cuentas. El caso "registro y luego login" funciona sin
    que los gateways se conozcan entre sí (SRP).
  - Con configuración inválida (`null`), `isAvailable()` es `false` y ambos gateways devuelven
    `unavailable`, de forma coherente con el contrato C4 de la 001.
- **Alternatives considered**:
  - Pasar el mismo arreglo mutable a los dos gateways: funciona, pero la dependencia es
    implícita y difícil de probar.
  - Una sola clase `InMemoryAccountGateway` que implemente los dos puertos: mezcla dos
    responsabilidades y su archivo crecería con cada caso de uso nuevo.
  - `sessionStorage`: sobrevive a la recarga (contradice FR-014) y guardaría contraseñas en el
    navegador (FR-015).

## R3. Correo duplicado

- **Decision**: `InMemoryRegistrationGateway.register` compara el correo normalizado con el
  almacén (cuentas demo y de la sesión). Si existe, devuelve `{ kind: 'email-unavailable' }` y la
  UI muestra "No pudimos crear tu cuenta con este correo" bajo el campo de correo. La
  comprobación ocurre después de la espera simulada, igual que cualquier otro resultado.
- **Rationale**: es la opción A de la clarificación. El mensaje no dice "ya está registrado", y
  el tiempo de respuesta es el mismo exista o no el correo, para no dar pistas sobre qué correos
  están registrados (Principio V).
- **Alternatives considered**: revisar duplicados en el reducer de la UI. Se rechazó porque la UI
  no tiene acceso a las cuentas y la regla quedaría fuera del límite de datos (Principio III).

## R4. Aviso de éxito y correo precargado al navegar al login

- **Decision**: `App` guarda en estado de React un `RegistrationNotice` (`{ email }`, sin
  contraseña). Al terminar el registro, `RegisterScreen` llama a
  `onRegistered(email)`; `App` guarda el aviso y llama a `navigate('/login')`. `LoginScreen`
  recibe `notice` y lo pasa a `LoginForm` (`successMessage` e `initialEmail`). `App` borra el
  aviso cuando la ruta deja de ser `/login`, así que se muestra una sola vez.
- **Rationale**:
  - Al recargar se pierde el estado de React, así que el aviso no reaparece (US1-5).
  - El correo no viaja en la URL ni en `history.state`, que sí sobrevive a la recarga (FR-015).
- **Alternatives considered**:
  - `history.pushState({ email }, …)`: el aviso reaparecería al recargar.
  - Un parámetro `?registered=1&email=…`: deja datos personales en la URL y en el historial.
  - `sessionStorage` con "flash": persiste y se puede leer desde otra pestaña.

## R5. Validación del registro (dominio)

- **Decision**:
  - Se exportan `validateEmail` y `validatePassword`, que hoy son privadas en
    `domain/validation.ts`, para que el registro use exactamente las reglas del login
    (FR-011).
  - Se crea `domain/registrationValidation.ts` con `validateRegistration(data)`, que devuelve un
    error por clave: `fullName`, `email`, `password`, `confirmPassword` y `acceptedTerms`.
  - Reglas nuevas:
    - **Nombre**: se recortan los espacios periféricos; mínimo 1 carácter y máximo
      `FULL_NAME_MAX_LENGTH = 100`; se acepta cualquier carácter imprimible.
    - **Confirmación**: obligatoria e idéntica a la contraseña, sin recortar.
    - **Términos**: `acceptedTerms === true`.
  - `PASSWORD_REQUIRED` del login dice "Ingresa tu contraseña", pero el registro pide "Ingresa
    una contraseña". Por eso `validatePassword` recibe un parámetro opcional con el mensaje
    "requerido". El resto de los mensajes (`PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`,
    `EMAIL_*`) son los mismos.
  - `loadDemoAccounts` deja de usar su propio `DISPLAY_NAME_MAX_LENGTH = 80` y pasa a usar
    `FULL_NAME_MAX_LENGTH`. Así una cuenta registrada y una cuenta demo cumplen la misma regla
    del nombre (4.1).
- **Rationale**: hay una sola fuente por regla (Principio IV). Las funciones son puras y se
  prueban sin React. Una cuenta válida en el registro también es válida en el login.
- **Alternatives considered**:
  - Duplicar las reglas en el reducer de registro: viola el Principio IV.
  - Validar solo en el caso de uso: la UI necesita los errores por campo al salir de cada
    campo (FR-009).

## R6. Ampliación de componentes reutilizados

| Componente | Ampliación | Motivo |
|---|---|---|
| `TextField` | Solo CSS: `.control:has(input:disabled)` atenuado | Estado deshabilitado durante la carga (FR-022, FR-024) |
| `PasswordField` | Su botón de visibilidad hereda `disabled` del campo | No se puede operar mientras se envía |
| `Button` | Muestra un `<span class="spinner" aria-hidden>` cuando `loading`; animación desactivada con `prefers-reduced-motion: reduce` | FR-022. El login también se beneficia |
| `Checkbox` | `label: ReactNode`, `error?: string` (con `aria-invalid` y `aria-describedby`), `ref`, `name` y `disabled`; borde de error | El texto incluye el enlace "términos y condiciones"; los estados de error y marcado se piden en FR-021 y FR-023 |
| `SocialButton` | Acepta `disabled` | Se deshabilita durante el envío |
| `Alert` | `tone: 'success'` (`role="status"`) con los tokens de éxito | Aviso de cuenta creada en el login (FR-013) |
| `BrandPanel` | Props `title`, `subtitle`, `gradient` (`'login'` por defecto; `'register'` usa `--brand-gradient-register`) y `mobile` (`'logo'` por defecto, `'hidden'` en el registro). Los valores por defecto son los del login | Textos y degradado del frame 04 (R12) y "solo el formulario" en móvil (FR-028) |
| `Divider` | Ninguna | Ya centra el texto con líneas iguales; corrige la asimetría del frame (§9.5) |
| `LoginScreen` → `AuthLayout` | Se extrae el layout de dos paneles a `ui/layout/AuthLayout` con la prop `brand: ReactNode` | Lo comparten las dos pantallas (8.5, 4.1) |

- **Enlace "términos y condiciones" dentro de la etiqueta**: es un `Button variant="link"`
  dentro del `<label>`. Así el nombre accesible de la casilla queda completo ("Acepto los
  términos y condiciones"). Según el estándar HTML, un clic sobre contenido interactivo dentro
  de una etiqueta no activa el control. Aun así, el manejador llama a
  `event.preventDefault()` para garantizar US5-2 también en jsdom.
- **Rationale**: son cambios aditivos con props opcionales. Los usuarios actuales (el login) no
  cambian de comportamiento, salvo el indicador animado del botón, que es una mejora pedida por
  la spec (OCP).

## R7. Deshabilitar el formulario durante el envío

- **Decision**: los controles del formulario se envuelven en un `<fieldset disabled={submitting}>`
  sin borde ni margen. Dentro del `fieldset` deshabilitado, los campos, la casilla y los botones
  quedan inactivos de una vez. El botón principal mantiene `aria-busy` y el texto "Creando
  cuenta…".
- **Rationale**: es nativo y accesible, y evita pasar `disabled` a cada componente
  (KISS). Las props `disabled` de R6 siguen disponibles para usos aislados.
- **Alternatives considered**: pasar `disabled` a cada componente; es más código y es fácil
  olvidar alguno.

## R8. Estados visuales que el frame no muestra

Todos los valores salen de tokens existentes (`src/ui/styles/tokens.css`). Solo se agregan
`--success-600` y `--success-50` para `Alert` de éxito, con contraste AA verificado en la
implementación, y `--brand-gradient-register` para el panel (R12).

| Estado | Tratamiento |
|---|---|
| Foco | `--focus-ring` global (doble anillo blanco y `--neutral-900`, ≥ 3:1), igual que en la 001 |
| Error de campo | Borde `--danger-600` y mensaje de 13 px en `--danger-600` debajo, asociado con `aria-describedby`. El texto del mensaje comunica el error sin depender del color |
| Error de casilla | Borde `--danger-600` en la casilla y mensaje debajo del renglón |
| Carga | Indicador giratorio de 16 px en blanco y el texto "Creando cuenta…"; el botón conserva su alto; el formulario queda atenuado (`opacity: .6` en controles deshabilitados) |
| Casilla marcada | Fondo y borde `--brand-700` con marca blanca (ya existe en `Checkbox.module.css`) |
| Hover | El botón primario pasa a `--brand-800`, el secundario a `--neutral-50` y los enlaces se subrayan (ya existe) |

## R9. Foco y título al cambiar de ruta

- **Decision**:
  - Tras una navegación (no en la carga inicial), `App` mueve el foco al `h1` de la nueva
    pantalla (`tabIndex={-1}`).
  - `document.title` cambia a "KynWallet · Iniciar sesión" o "KynWallet · Crear cuenta".
  - En el login con aviso de éxito, el `Alert` (`role="status"`) lo anuncia el lector de
    pantalla.
- **Rationale**: en una SPA, el lector de pantalla no se entera del cambio de página si el foco
  queda en un elemento que ya no existe (WCAG 2.4.3 y 4.1.3).

## R10. Diseño responsivo del registro

- **Decision**: se reutilizan los puntos de corte de la 001 (R10): 480 px y 960 px, y 1280 px
  para el ancho fijo del panel.
  - **Escritorio (desde 960 px)**: dos paneles.
  - **Móvil (menos de 960 px)**: solo el formulario. `BrandPanel` usa `mobile="hidden"`,
    implementado con `display: none` bajo 960 px; el panel no se renderiza en la parte visible
    pero sigue en el DOM.
  - **Botones sociales**: en dos columnas iguales (`grid-template-columns: 1fr 1fr`, 16 px de
    separación). En 320 px caben porque cada botón tiene unos 136 px y su contenido mide unos
    90 px.
  - **Formulario alto**: la pantalla tiene `min-height: 100dvh` y permite scroll vertical.
- **Imprecisiones del frame que no se copian** (04-registro.md §9.5):
  - La columna desplazada 10 px: se centra.
  - El divisor asimétrico: se usa `Divider` simétrico.
  - El chip pegado al borde: se usa la misma tarjeta de `BrandPanel` del login, con padding.

## R11. Textos y recursos del panel de registro

- **Textos**:
  - Titular: "Comienza tu" / "camino financiero.".
  - Texto de apoyo: "Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu
    dinero desde cualquier lugar." (leído de `docs/figma/04-registro.png`).
- **Logo**: se reutiliza el de la 001 (`src/ui/assets/logo-mark.svg`) en lugar de los dos
  puntos del frame (§7). Mantiene una sola identidad (8.6) y no se descargan SVG nuevos.
- **Icono de ojo e iconos sociales**: ya existen (`eye.svg` y `social-placeholder.svg`) y
  equivalen a los del frame.
- **Placeholders**: "Ej: Diego Martínez", "tucorreo@ejemplo.com" y "••••••••".

## R12. Degradado del panel de marca

- **Decision**: se usa el degradado exacto del frame `04 · Registro` con un token nuevo en
  `src/ui/styles/tokens.css`:

  ```css
  --brand-gradient-register: linear-gradient(70.73deg, #ff8a65 31.698%, #ef5226 83.455%);
  ```

  `BrandPanel` recibe `gradient="register"`, que aplica una clase cuyo `background` es ese
  token. El login sigue con `--brand-gradient` (valor por defecto de la prop), sin cambios.
- **Rationale**: la fidelidad al diseño es criterio de evaluación (decisión del usuario del
  2026-12-01, que reemplaza la propuesta anterior de unificar con el degradado del login). Se
  respeta el sistema de tokens (8.6): ningún color va escrito a mano en los estilos del
  componente.
- **Contraste (Constitución 8.4)**: con este degradado, el titular y el texto de apoyo (x 56,
  y 400–562 del frame) caen dentro del tramo de `#FF8A65` puro, antes de la parada del 31.7 %.

  | Texto | Colores | Ratio | Requisito | Resultado |
  |---|---|---|---|---|
  | Titular 44 px bold | blanco / `#FF8A65` | ≈ 2.3:1 | 3:1 (texto grande) | ❌ |
  | Texto de apoyo 17 px | `rgba(255,255,255,.85)` / `#FF8A65` | < 2.3:1 | 4.5:1 | ❌ |
  | Texto de la tarjeta (zona `#EF5226`) | blanco / `#EF5226` | ≈ 3.7:1 | 4.5:1 (13–15 px) | ❌ |

  El login ya tiene el mismo problema con `--brand-gradient` (unos 2.7:1 en la zona del
  titular), y no se registró en la 001. La tarjeta es decorativa (`aria-hidden`), pero su texto
  sigue siendo visible.
- **Tratamiento**: se mantiene la fidelidad total al frame bajo la excepción temporal
  **EXC-001** (plan.md, "Excepciones"), que cubre el panel del registro y el del login, con
  vencimiento el 2027-03-01. axe marca el contraste sobre degradados como "incompleto", así que
  la verificación es manual (quickstart, escenario 21).
- **Ajuste listo, sin aplicar** (valores verificados; el texto de apoyo pasa a blanco sólido):
  - **A**: paradas `#C9441E` → `#A33A1A` (≈ 4.85:1 y 6.6:1).
  - **B**: capa `rgba(0, 0, 0, 0.35)` sobre el degradado (≈ 5.05:1 en la zona más clara).
  - Una versión anterior proponía `#E8673F` y una capa al 18 %. Se descartaron porque no
    llegan a AA (≈ 3.2:1).
- **Alternatives considered**: unificar con `--brand-gradient` (decisión anterior, descartada
  por fidelidad).
