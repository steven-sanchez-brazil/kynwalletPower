# Research: Pantalla de Registro de KynWallet

**Feature**: `002-registro-billetera` | **Date**: 2026-12-01

El stack, los tokens, el contraste y las herramientas se heredan de
[001 `research.md`](../001-login-billetera/research.md) (R1, R2, R3, R8, R9, R10). Aquí se resuelven
las decisiones propias de esta feature y los puntos de bajo impacto que la clarificación dejó para
el plan. No quedan incógnitas en el Technical Context.

## R1. Navegación entre Login y Registro

- **Decision**: estado local en `App` (`view: 'login' | 'register'`); sin router. `LoginForm` recibe
  `onGoToRegister` y `RegisterForm` recibe `onGoToLogin`. Al cambiar de vista el componente anterior
  se desmonta, así que los datos escritos no se conservan (FR-016). Al recargar, la app arranca en
  el login (estado inicial).
- **Rationale**: la clarificación del 2026-12-01 fija que Registro no tiene dirección propia y que
  la recarga vuelve al login; un router solo añadiría una dependencia (7.4) sin comportamiento que
  la justifique (IV).
- **Alternatives considered**: `react-router` (dependencia nueva, URL propia no requerida);
  `location.hash` manual (complejidad y estados de historial no pedidos).
- **Consecuencia**: el botón "Atrás" del navegador no cambia de vista. La spec no lo exige.

## R2. Cómo reconoce el login las cuentas registradas (FR-014)

- **Decision**: `InMemoryRegistrationGateway` recibe **el mismo arreglo mutable** que ya usa
  `InMemoryAuthGateway` (`loadDemoAccounts` lo devuelve) y añade cada cuenta nueva con `push`. La
  raíz de composición (`main.tsx`) crea el arreglo una vez y lo inyecta en ambos gateways. Si la
  configuración de demostración es inválida (`null`), el gateway de registro devuelve `unavailable`
  (clarificación Q3).
- **Rationale**: `InMemoryAuthGateway` no cambia (abierto/cerrado, 2.2): sigue buscando en su
  colección y ve las cuentas nuevas. La detección de correo duplicado es una sola búsqueda sobre la
  misma colección (demostración + sesión), sin sincronizar dos fuentes (DRY).
- **Alternatives considered**: una clase `AccountStore` común que reemplaza el arreglo (obliga a
  modificar `InMemoryAuthGateway` y sus pruebas C1–C6 sin ganar comportamiento); un único gateway
  que implemente los dos puertos (acopla autenticación y registro, contra ISP, 2.4).
- **Riesgo**: la colección compartida es un acoplamiento implícito. Se mitiga documentándolo en
  [contracts/register-gateway.md](./contracts/register-gateway.md) y con una prueba de integración
  registro → login en `App.test.tsx`.

## R3. Reglas de validación del nombre

- **Decision**: `normalizeName(name) = name.trim().replace(/\s+/g, ' ')` (recorta y colapsa espacios
  internos). Se valida el nombre **normalizado**, en este orden:
  1. vacío → `NAME_REQUIRED`;
  2. menos de 2 caracteres → `NAME_TOO_SHORT`;
  3. más de 80 caracteres → `NAME_TOO_LONG`;
  4. no cumple `^[\p{L}\p{M}][\p{L}\p{M}'’ .-]*$` (bandera `u`) → `NAME_INVALID`.
  El nombre que se guarda y se muestra en la confirmación es el normalizado.
- **Rationale**: la lista de permitidos exigida por la regla 5.1 (letras, espacios, apóstrofes,
  guiones y puntos, FR-003). `\p{L}` y `\p{M}` aceptan acentos, ñ, nombres compuestos y alfabetos no
  latinos; empezar por una letra evita nombres como "-" o ".". Resuelve los dos puntos que la
  clarificación dejó abiertos (espacios internos y alfabetos).
- **Alternatives considered**: solo `[A-Za-zÁÉÍÓÚáéíóúÑñ ]` (rechaza nombres legítimos); no colapsar
  espacios (el nombre "Ana   Ruiz" se mostraría con huecos en la bienvenida).

## R4. Almacenamiento de la contraseña en memoria

- **Decision**: la contraseña de una cuenta registrada se guarda **tal cual** en la colección en
  memoria, igual que las cuentas de demostración, que `InMemoryAuthGateway` compara en texto plano.
  No se escribe en ningún almacenamiento del navegador, no se registra y se descarta al recargar.
- **Rationale**: la regla 5.4 exige cifrado en tránsito y en reposo; aquí no hay red ni reposo (solo
  memoria del proceso) y la minimización se cumple porque no se persiste nada. Un hash sin sal ni
  función de derivación lenta, calculado en el cliente, no protege contra nadie que pueda leer esa
  memoria o el bundle, y obligaría a hacer asíncrona la comparación del login.
- **Alternatives considered**: SHA-256 con `crypto.subtle` (falsa sensación de seguridad, modifica
  001); PBKDF2 (coste y complejidad sin amenaza real que mitigar en una demo).
- **Pending**: se registra en Complexity Tracking del plan. Si en el futuro hubiera un backend real,
  esta decisión se reemplaza por autenticación del servidor.

## R5. Dónde se valida (regla 5.1)

- **Decision**: el formulario es el límite del sistema para el dato externo. Valida con funciones
  puras del dominio (`validateRegistration`). El caso de uso `register` normaliza (`normalizeEmail`,
  `normalizeName`) y delega en el gateway; no vuelve a validar.
- **Rationale**: es el mismo criterio que `authenticate` en la feature 001. Una segunda validación
  en el caso de uso exigiría una variante de resultado `invalid` que la spec no define y que la UI
  nunca produciría (YAGNI, 4.3).
- **Alternatives considered**: validar también en el caso de uso (defensa en profundidad, pero con
  código y pruebas para un camino inalcanzable desde la UI).

## R6. Estado del formulario, foco y mensajes

- **Decision**: `registerReducer` + `useRegisterForm`, con el mismo patrón que el login.
  - Estado: `status: 'editing' | 'submitting' | 'submitError' | 'registered'`,
    `values { fullName, email, password, confirmPassword }`, `acceptedTerms`, `touched` (los cinco
    campos), `fieldErrors`, `submitError: 'email-taken' | 'unavailable' | null`,
    `registeredName`, `notice`.
  - Los errores visibles se recalculan en cada cambio **solo para campos tocados**; cambiar la
    contraseña reevalúa la confirmación (FR-006). Enviar marca todo como tocado (FR-008).
  - Si hay errores, el foco va al primer campo con error en el orden nombre, correo, contraseña,
    confirmación, términos (FR-009). Un `ref` por control.
  - `email-taken` → conserva nombre y correo, vacía ambas contraseñas y enfoca el correo (FR-013).
    `unavailable` → conserva nombre y correo (FR-023) y, por coherencia con el login, también vacía
    las contraseñas (no se conservan contraseñas tras un fallo, regla 5.4).
  - Editar cualquier campo, o marcar o desmarcar la casilla, limpia `submitError`.
  - `registered` → vista de confirmación; el encabezado recibe el foco (FR-011). El botón
    "Ir a iniciar sesión" llama a `onGoToLogin`.
  - Al montarse, `RegisterForm` mueve el foco a su encabezado `h1` (siempre se llega por navegación,
    ya que la recarga vuelve al login). Al volver al login desde Registro, `App` pasa
    `focusHeadingOnMount` a `LoginForm` para hacer lo mismo sin afectar la carga inicial (WCAG 2.4.3).
- **Rationale**: reproduce un patrón ya probado y fácil de testear con un reductor puro.
- **Alternatives considered**: React Hook Form + Zod (dependencias innecesarias, IV); un hook
  genérico de formularios compartido con el login (abstracción prematura: los valores, errores y
  transiciones son distintos).

## R7. Reutilización y ajustes de componentes (8.5)

| Componente | Decisión | Motivo |
|---|---|---|
| `TextField`, `PasswordField`, `Button`, `SocialButton`, `Divider`, `Alert` | Se reutilizan sin cambios | Ya expresan el diseño. Un `PasswordField` por contraseña, con visibilidad independiente (FR-018) |
| `Checkbox` | `label` pasa de `string` a contenido enriquecido y se añade `error?: string` con `aria-invalid` y `aria-describedby` | Hace falta el enlace "términos y condiciones" dentro de la etiqueta y el mensaje de la casilla (FR-007, FR-008) |
| `BrandPanel` | Recibe `title` y `subtitle` por props; el logo y la tarjeta no cambian | El titular es lo único que varía (FR-024) |
| `LoginScreen` → `AuthScreen` (en `ui/layout/`) | Renombre y generalización: recibe el contenido del panel de marca | Una sola estructura de dos paneles para ambas pantallas |
| `WelcomeView` + confirmación | Nuevo `ResultView` (título con foco, texto y botón); `WelcomeView` lo usa | Dos vistas de resultado idénticas en estructura; consolida el CSS (4.1) |
| `LoginForm` | Nueva prop `onGoToRegister`; "Regístrate" deja de mostrar el aviso. Prop opcional `focusHeadingOnMount` | FR-016 |

Los ajustes a 001 se hacen con sus pruebas existentes en verde (paso Refactorizar del ciclo TDD);
solo cambian el test `US5-1` (ya no incluye "Regístrate") y el de orden de tabulación (la prop
nueva). El CSS de `RegisterForm` es propio porque los espaciados de Figma 04 difieren de los del
login (hueco entre campos 15 frente a 22, 16 frente a 12 en los botones sociales, etc.); no hay una
base común que compartir.

## R8. Enlace "términos y condiciones" dentro de la casilla

- **Decision**: el enlace es un `Button` de variante `link` dentro del contenido de la etiqueta. Su
  `onClick` llama a `preventDefault()` y muestra el aviso "Función no disponible…", de modo que el
  estado de la casilla no cambia (US6-2). El nombre accesible de la casilla es "Acepto los términos
  y condiciones".
- **Rationale**: un elemento interactivo anidado en una `<label>` no activa la casilla en los
  navegadores, y `preventDefault` lo garantiza en cualquier caso. Se verifica con una prueba.
- **Alternatives considered**: etiqueta y enlace como hermanos con `aria-labelledby` (más marcado y
  un nombre accesible que hay que mantener a mano).

## R9. Fidelidad a Figma 04 y desviaciones

Se implementa `figma-registro.md` con estas decisiones:

| Aspecto | Figma 04 | Decisión |
|---|---|---|
| Colores | Tokens de Figma | Se usan los tokens accesibles existentes donde el original no cumple AA (R3 de 001) |
| Logo y tarjeta | Dibujo distinto, chip al borde | Se reutilizan los de 001 |
| Titular | Dos textos con 52 px de paso | `BrandPanel` con `line-height: 1.08` (≈ 47,5 px de paso); la diferencia de ≈ 4 px se acepta |
| Gradiente del panel | 70,73° con paradas 31,7 % / 83,5 % | Se reutiliza `--brand-gradient` de 001. Alternativa: token nuevo, si diseño lo exige |
| Posición del formulario | Arriba (y = 140) y 10 px a la izquierda del centro | Centrado como en el login (`AuthScreen`) |
| Espaciados del formulario | 6 (título), 15 (campos), 18, 16, 20, 14, 20 | Se replican en `RegisterForm.module.css` |
| Botones Google/Apple | 192 × 48 con 16 de hueco | Rejilla de 2 columnas con `gap: 16px` |
| Divisor | Asimétrico (165 / 97 / 100) | Simétrico con `Divider` existente. Texto "o regístrate con" |
| Pie | "¿Ya tienes cuenta?" + enlace a 8 px | Se replica con `gap: 8px`, centrado |
| Iconos | Marcadores de posición | Se reutilizan `eye.svg` y `social-placeholder.svg` |

Las desviaciones quedan en Complexity Tracking y esperan aprobación del responsable de diseño (8.6).

## R10. Pruebas

- **Decision**: mismo stack que 001. Capas y orden TDD:
  1. `domain/registration.test.ts` (nombre, confirmación, términos, combinaciones);
  2. `application/register.test.ts` (normaliza, delega, captura excepciones → `unavailable`);
  3. `infrastructure/InMemoryRegistrationGateway.test.ts` (contrato R1–R6);
  4. `Checkbox`, `ResultView` y `BrandPanel` (extensiones);
  5. `registerReducer.test.ts`;
  6. `RegisterForm.test.tsx` (US1–US3, US5, US6, seguridad, orden de tabulación);
  7. `App.test.tsx` (navegación US4, axe en Registro, errores y confirmación; integración
     registro → login → bienvenida con los gateways reales y `delayMs: 0`, SC-002a).
- **Datos de prueba**: cuentas ficticias en `src/test/fixtures.ts` con dominio `example.test`.
- **Rationale**: la prueba de integración con gateways reales es la que protege el acoplamiento
  implícito de R2.
