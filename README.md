# KynWallet · Inicio de sesión y registro (demo)

Demostración funcional, solo del lado del cliente, de las pantallas de inicio de sesión y de
registro de la billetera virtual KynWallet. Reproducen el diseño de Figma
([01 · Login](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=2-2)
y 04 · Registro, resumido en [`figma-registro.md`](figma-registro.md)), validan los campos y simulan
la autenticación y el registro, sin backend ni base de datos.

Especificación, plan y tareas:

- Inicio de sesión: [`specs/001-login-billetera/`](specs/001-login-billetera/).
- Registro: [`specs/002-registro-billetera/`](specs/002-registro-billetera/).

## Flujo

La aplicación siempre arranca en el inicio de sesión. Desde ahí, **Regístrate** abre el registro y
**Inicia sesión** (o **Ir a iniciar sesión** tras crear la cuenta) vuelve al login. No hay router:
la navegación es un estado de `App` y el registro no tiene dirección propia.

Las cuentas registradas viven **solo en memoria**: el login las reconoce mientras no se recargue la
página y desaparecen al recargar. Un correo ya existente (de demostración o de la sesión) no se puede
registrar de nuevo.

## Requisitos

- Node.js 20 LTS o superior y npm 10 o superior.

## Configuración

```bash
npm install
cp .env.example .env.local
```

Edita `.env.local` y define al menos una cuenta **ficticia** en `VITE_DEMO_USERS`:

```dotenv
VITE_DEMO_USERS=[{"email":"tu.correo@example.com","password":"minimo-8-caracteres","displayName":"Tu Nombre"}]
```

- `password`: de 8 a 128 caracteres. `displayName`: de 1 a 80 caracteres. Los correos no se pueden repetir.
- `.env.local` no se versiona: la Constitución del proyecto (regla 5.3) prohíbe credenciales en el
  código fuente o en archivos versionados.
- ⚠️ Al ser una aplicación solo-cliente, el valor de `VITE_DEMO_USERS` queda incluido en el bundle
  compilado. Usa únicamente cuentas ficticias.
- Si la variable falta o es inválida, el login muestra "Servicio de acceso no disponible" y el registro
  muestra "Servicio de registro no disponible".

## Scripts

| Comando                           | Descripción                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo en <http://localhost:5173>                                                                                                     |
| `npm run build`                   | Typecheck y build de producción en `dist/`                                                                                                            |
| `npm run preview`                 | Sirve el build de producción                                                                                                                          |
| `npm test`                        | Ejecuta las pruebas una vez                                                                                                                           |
| `npm run test:watch`              | Pruebas en modo observación                                                                                                                           |
| `npm run test:coverage`           | Pruebas con cobertura (umbral: 80 %)                                                                                                                  |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                                                                                     |
| `npm run verify`                  | Todos los controles de cumplimiento: lint, formato, tipos, pruebas con cobertura, build, auditoría de dependencias y licencias, y escaneo de secretos |

## Arquitectura

Clean Architecture ligera. Las dependencias apuntan hacia el dominio y ESLint lo verifica:

```text
src/
├── domain/          # Tipos, reglas de validación (login y registro) y textos. Sin React.
├── application/     # Casos de uso `authenticate` y `register`; puertos `AuthGateway` y `RegistrationGateway`
├── infrastructure/  # `InMemoryAuthGateway`, `InMemoryRegistrationGateway` (simulación, 1 s) y `loadDemoAccounts`
├── ui/
│   ├── styles/      # Tokens de Figma (`tokens.css`) y estilos globales
│   ├── components/  # Button, TextField, PasswordField, Checkbox, SocialButton, Divider, Alert, ResultView
│   ├── layout/      # AuthScreen (dos paneles) y BrandPanel
│   └── features/    # login/ (LoginForm, WelcomeView) y register/ (RegisterForm), cada una con su reducer y hook
├── App.tsx          # Estado de vista: login o registro
└── main.tsx         # Raíz de composición (inyección de dependencias)
```

Las pruebas viven junto al código (`*.test.ts(x)`). Cada caso se nombra con el escenario o
requisito que verifica (por ejemplo, `US2-1`, `FR-012`) para mantener la trazabilidad.

## Notas de diseño

- **Contraste (pendiente de aprobación de diseño):** varios colores de Figma no alcanzan
  WCAG 2.1 AA (botón 2.83:1, enlaces 3.56:1, textos secundarios 3.28:1, bordes 1.40:1). Se
  usan variantes más oscuras del mismo tono (`--brand-700`, `--neutral-600`, `--neutral-border`
  en `src/ui/styles/tokens.css`). Detalle en `specs/001-login-billetera/research.md` (R3).
- Los iconos de Google, Apple y del control de visibilidad son los marcadores de posición del
  diseño de Figma.
- Fuera de alcance: recuperar contraseña, acceso y registro con Google/Apple, el enlace "términos y
  condiciones", persistencia de "Recordarme" y de las cuentas registradas, verificación de correo y
  bloqueo por intentos fallidos. Al activarlos se muestra un aviso.
- Las contraseñas de las cuentas registradas se guardan en memoria sin cifrar, igual que las de
  demostración: no hay red ni almacenamiento (`specs/002-registro-billetera/research.md`, R4).
- Los colores de Figma 04 · Registro tampoco alcanzan WCAG 2.1 AA; se usan los mismos tokens
  accesibles que en el login. Las desviaciones de Figma del registro (logo y tarjeta reutilizados,
  divisor simétrico, formulario centrado) están en `specs/002-registro-billetera/plan.md`.
