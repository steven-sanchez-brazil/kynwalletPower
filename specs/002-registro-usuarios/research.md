# Research: Pantalla de Registro de Usuarios

## R1 · Navegación entre `/login` y `/registro`

- **Decision**: enrutador mínimo propio en `src/ui/routing/router.ts`: `usePath()` (basado en
  `useSyncExternalStore` sobre `popstate`) y `navigate(path)` (`history.pushState` + notificación).
  `App` decide qué pantalla mostrar: `/registro` → registro; `/`, `/login` y cualquier otra ruta →
  inicio de sesión (las rutas desconocidas se reemplazan por `/login` con `replaceState`).
- **Rationale**: cubre FR-016 (dirección propia, acceso directo, Atrás/Adelante) con unas 40
  líneas y sin dependencias. Vite sirve `index.html` para cualquier ruta en desarrollo y preview.
- **Alternatives considered**: `react-router` (dependencia nueva desproporcionada para 2 rutas,
  Constitución 7.4); rutas con `#` (direcciones menos limpias y no coinciden con `/login` pedido).

## R2 · Mensaje de éxito en `/login`

- **Decision**: el mensaje se guarda en el estado de `App` (memoria) al navegar tras el registro y
  se pasa a `LoginForm`, que lo oculta al primer cambio en un campo. Al navegar con Atrás/Adelante
  o recargar se descarta.
- **Rationale**: cumple US1-1, US1-5 y el caso borde "recargar no muestra el mensaje". No se usa
  `history.state` porque sobrevive a la recarga, ni la URL (FR-018 limita lo que va en la URL).
- **Alternatives considered**: `sessionStorage` (persiste tras recarga y es almacenamiento del
  navegador); parámetro `?registro=ok` (persiste en la URL y en el historial).

## R3 · Diseño de referencia sin acceso al MCP de Figma

- **Decision**: el MCP de Figma respondió "no tienes acceso de edición" para el archivo
  `f7uDsv8sh6ZOtK2OitTqtg`. Se toma la imagen del frame `04 · Registro` incluida en el laboratorio.
  El frame usa la misma composición, tipografía y paleta que `01 · Login`, por lo que se reutilizan
  los tokens existentes de `tokens.css`. Textos legibles en la imagen: "Comienza tu camino
  financiero.", "Crea tu cuenta", "Completa tus datos para comenzar", "Nombre completo",
  "Correo electrónico", "Contraseña", "Confirmar contraseña", "Acepto los términos y condiciones",
  "Crear cuenta", "o regístrate con", "Google", "Apple", "¿Ya tienes cuenta? Inicia sesión".
- **Aproximaciones** (no legibles en la imagen; revisar cuando haya acceso al MCP): texto de
  apoyo del panel ("Abre tu cuenta en minutos y empieza a enviar, recibir y pagar desde cualquier
  lugar."), placeholder del nombre ("Ej. Diego Martínez") y datos de la tarjeta (se reutiliza la
  tarjeta del login).
- **Alternatives considered**: esperar el acceso al MCP (bloquea el laboratorio).

## R4 · Cuentas compartidas entre registro e inicio de sesión (FR-012, FR-012a)

- **Decision**: `main.tsx` crea un único arreglo de cuentas (las de `VITE_DEMO_USERS`) y lo pasa a
  `InMemoryAuthGateway` y a `InMemoryRegistrationGateway`. El registro agrega la cuenta al arreglo;
  el login la encuentra en el siguiente intento. Si la configuración falta (`null`), el registro
  responde `unavailable`, igual que el login.
- **Rationale**: mínima modificación del adaptador existente; el estado vive solo en memoria.
- **Alternatives considered**: almacén con puerto propio (abstracción extra sin otro consumidor);
  `localStorage` (prohibido por FR-012 y FR-018).

## R5 · Validación del formulario

- **Decision**: `validateRegistration` en `domain/registration.ts` compone `validateEmail` y
  `validatePassword` (exportadas desde `validation.ts`) con las reglas nuevas: nombre obligatorio
  (recortado) de máx. 80 caracteres (`NAME_MAX_LENGTH`, misma constante que usa
  `loadDemoAccounts`), confirmación obligatoria e idéntica, y términos aceptados. Orden de errores
  y de foco: nombre, correo, contraseña, confirmación, términos.
- **Rationale**: una sola fuente para cada regla (Principio IV); el login no cambia.

## R6 · Casilla de términos con enlace

- **Decision**: `Checkbox` acepta `label: ReactNode`; dentro de la etiqueta va un `Button`
  variante `link` "términos y condiciones" cuyo clic llama a `preventDefault()` (no marca la
  casilla) y muestra "Próximamente". El nombre accesible de la casilla sigue siendo "Acepto los
  términos y condiciones". `Checkbox` gana `error` (con `aria-invalid` y `aria-describedby`) y `ref`
  para mover el foco.
- **Alternatives considered**: enlace fuera de la etiqueta (la casilla quedaría con el nombre
  incompleto "Acepto los").

## R7 · "Próximamente" en Google y Apple

- **Decision**: aviso en la página con `Alert tone="info"` (`role="status"`), igual que los avisos
  del login.
- **Rationale**: accesible y coherente con 001; `window.alert` bloquea la página y no se puede
  estilizar.

## R8 · Responsive

- **Decision**: `AuthLayout` (antes `LoginScreen`) mantiene los cortes de 001 (dos columnas desde
  960 px). `BrandPanel` recibe `hideOnMobile`: en registro el panel se oculta por debajo de 960 px
  (US4-2, "solo formulario"); en login se conserva la barra con el logo de 001.

## R9 · Título del documento y foco

- **Decision**: `App` actualiza `document.title` por ruta ("KynWallet · Iniciar sesión" /
  "KynWallet · Crear cuenta") (WCAG 2.4.2). Tras errores de validación el foco va al primer
  control con error (FR-009); tras "correo ya registrado", al campo de correo (US1-9).
