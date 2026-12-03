# Plan de Implementación: Registro de Usuarios de KynWallet

**Rama**: `feature/registro-ruben-ochoa`  
**Fecha**: 2026-12-02  
**Especificación**: [spec.md](./spec.md)

## Resumen

Implementar una pantalla de registro adaptable que valide el nombre completo, correo electrónico, contraseña, confirmación de contraseña y aceptación de los términos antes de crear una cuenta. Las cuentas nuevas se conservarán en memoria durante la sesión actual de la SPA; al registrarse correctamente, el usuario volverá a `/login` y verá un mensaje de éxito. El inicio de sesión usará la misma colección de cuentas en memoria. No se incorporarán backend, persistencia en el navegador ni autenticación social real.

## Contexto técnico

| Área | Decisión |
|---|---|
| Lenguaje y framework | TypeScript, React 19 y Vite existentes en el proyecto |
| Estilos | CSS Modules y tokens de diseño existentes |
| Arquitectura | Mantener separadas la validación del dominio, el caso de uso de registro, la UI y la infraestructura |
| Navegación | Usar la History API del navegador para las dos rutas requeridas; no agregar una dependencia de enrutamiento |
| Duración de las cuentas | Colección compartida en memoria, inicializada desde la configuración actual de cuentas de demostración; las cuentas nuevas se pierden al recargar o cerrar la pestaña |
| Pruebas | Vitest, Testing Library, jsdom y axe-core existentes |
| Dependencias | No se agregarán paquetes |
| Entorno de ejecución | El proyecto declara Node.js `>=20`; se respetará esa versión mínima |
| Rendimiento | El registro debe completarse de inmediato y dentro del objetivo de dos segundos de la especificación |

### Decisiones de diseño

- Agregar un caso de uso de registro y un puerto `RegistrationGateway`; mantener las reglas de validación de campos en el dominio.
- Agregar una colección de cuentas en memoria compartida por los adaptadores de autenticación y registro. Conservar el comportamiento actual del login de demostración y adaptar su gateway para leer de esa colección.
- Mantener la creación de cuentas en memoria y no usar `localStorage`, `sessionStorage`, solicitudes de red ni registros que contengan contraseñas.
- Agregar la navegación entre `/register` y `/login` dentro de la aplicación existente. Tras un registro exitoso, llevar el aviso de éxito a la pantalla de login.
- Reutilizar `TextField`, `PasswordField`, `Checkbox`, `Button`, `Alert`, `SocialButton`, `Divider` y los componentes existentes de marca y distribución cuando sus APIs sean adecuadas. Adaptar el texto del panel de marca mediante props, sin cambiar el texto del login.
- Seguir la captura proporcionada y los tokens de diseño existentes. El MCP de Figma no pudo obtener los datos del frame por permisos de la cuenta; la captura facilitada por el usuario será la referencia visual.
- En esta demostración, mostrar el texto de términos sin enlace y mantener obligatoria la casilla de aceptación. La URL oficial se incorporará en una actualización futura; su ausencia no bloquea esta implementación.

## Verificación de la Constitución

| Principio | Cumplimiento previsto |
|---|---|
| I. Desarrollo guiado por pruebas (TDD) | Escribir primero pruebas fallidas del dominio y la aplicación; implementar en incrementos pequeños y después agregar pruebas de UI y navegación. |
| II. SOLID | Mantener enfocados el formulario, el caso de uso, los puertos, el almacén de cuentas y los adaptadores; inyectar el almacén compartido en vez de construirlo dentro de sus consumidores. |
| III. Clean Architecture | La UI invoca casos de uso; los casos de uso dependen de puertos; los adaptadores en memoria permanecen en infraestructura. El dominio no importa UI ni infraestructura. |
| IV. Simplicidad, DRY, KISS y YAGNI | No agregar dependencias, backend, persistencia ni un framework de enrutamiento generalizado; reutilizar controles, alertas y tokens existentes. |
| V. Seguridad por diseño | Validar los datos en los límites del formulario y del dominio; no registrar ni persistir contraseñas. Documentar que esta demostración en memoria no es autenticación para producción. Solo crear la cuenta con campos válidos y aceptación explícita de los términos. |
| VI. Conformidad con BRD y ARD | No se identificó un BRD ni un ARD separado para esta funcionalidad; la especificación aclarada es el contrato del producto, sujeto a requisitos de nivel superior que se identifiquen antes de implementar. |
| 7. Gestión de dependencias | No se agregan paquetes, por lo que no se requiere aprobación de nuevas licencias, mantenimiento o vulnerabilidades. Se conservan las verificaciones existentes del repositorio. |
| 8. Estándares de calidad | Agregar pruebas unitarias, de integración, de UI y accesibilidad, proporcionales al flujo; reutilizar componentes y tokens; actualizar la documentación relacionada. |
| 8.4 Accesibilidad | Apuntar a WCAG 2.1 AA: etiquetas, asociación de errores inline, operación por teclado, foco en el primer error, foco visible, anuncios semánticos de estado y verificaciones con axe-core, además de revisión manual. |
| 8.7 Observabilidad | Excepción temporal aprobada por el usuario el 2026-12-02: no agregar telemetría a esta demostración solo de cliente; mostrar los errores explícitamente y no emitir credenciales. Vence antes de habilitar autenticación de producción o el 2027-03-02, lo que ocurra primero. |
| 9. Gobernanza y trazabilidad | Relacionar la implementación y las pruebas automatizadas con los requisitos funcionales y escenarios de la especificación; ejecutar los controles de calidad requeridos antes de revisión e integración. |
| Verificación | Ejecutar pruebas específicas durante el desarrollo y, después, lint, formato, comprobación de tipos, pruebas, cobertura, build, auditorías de dependencias y licencias, y análisis de secretos mediante `verify`. |

**Bloqueos antes de implementar**: no hay bloqueos pendientes. La URL oficial de términos queda fuera del alcance de esta demostración y se añadirá en una actualización futura. La excepción temporal de la Constitución 8.7 fue aprobada por el usuario el 2026-12-02 y tiene vencimiento registrado arriba.

## Estructura del proyecto

```text
specs/002-registro-usuarios/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── registration-gateway.md
    └── ui-registration.md

src/
├── domain/
│   └── registration.ts                 # Nuevos tipos de registro y validaciones
├── application/
│   ├── register.ts                     # Nuevo caso de uso de registro
│   └── ports/
│       └── RegistrationGateway.ts      # Nuevo límite de registro
├── infrastructure/
│   ├── InMemoryDemoAccountStore.ts     # Colección compartida durante la sesión
│   ├── InMemoryAuthGateway.ts          # Adaptado para usar la colección compartida
│   └── InMemoryRegistrationGateway.ts  # Nuevo adaptador de registro
└── ui/
    ├── App.tsx                         # Cambio de rutas y aviso de éxito
    ├── features/
    │   └── registration/               # Pantalla, formulario, estilos y pruebas
    └── layout/
        └── BrandPanel/                 # Reutilizado con texto específico para registro
```

El árbol es orientativo: al implementar, se deben seguir las convenciones existentes para nombres de funcionalidades, componentes y pruebas junto al código.

## Secuencia de implementación

1. Definir los tipos de registro, los resultados de validación de campos y el comportamiento del almacén compartido en memoria; escribir pruebas unitarias enfocadas.
2. Agregar el puerto de registro y el caso de uso; probar datos inválidos, correos duplicados normalizados, configuración no disponible y creación exitosa.
3. Adaptar la autenticación para usar la misma colección y verificar que una cuenta recién creada pueda iniciar sesión durante la misma sesión de la SPA.
4. Construir el formulario de registro con los controles existentes, errores inline accesibles, aceptación de términos y avisos «Próximamente» para Google y Apple.
5. Agregar navegación mediante History API entre `/register` y `/login`, el aviso de éxito y el acceso al registro desde el login.
6. Agregar estilos adaptables, comparar visualmente con la captura del frame y realizar las verificaciones de accesibilidad.
7. Actualizar la documentación relacionada y ejecutar las verificaciones completas.

## Verificación

- Las pruebas de dominio y aplicación cubren valores vacíos, nombre completo, correo mal formado, longitud mínima de contraseña, confirmación distinta, falta de aceptación de términos, correos duplicados normalizados, configuración de demostración no disponible y creación exitosa.
- Una prueba de integración del gateway verifica que una cuenta creada pueda iniciar sesión sin recargar la página y que no persista en una nueva instancia de la aplicación.
- Las pruebas de UI verifican los errores inline y su eliminación al corregir los campos, el foco en el primer campo inválido, la aceptación de términos, el estado de carga y el bloqueo de envíos repetidos, los avisos sociales sin borrar los datos ingresados, la navegación exitosa a `/login` y el anuncio programático del mensaje de éxito.
- Las pruebas de accesibilidad revisan etiquetas, descripciones de errores, uso del teclado, visibilidad del foco e infracciones detectadas por axe-core.
- La revisión adaptable manual comprueba la distribución de dos paneles en escritorio y el formulario sin panel de marca en pantallas estrechas, según el frame `31:2`.
- Ejecutar `npm run lint`, `npm run format`, `npm run typecheck`, `npm test` y `npm run build`; antes de integrar, ejecutar también `npm run verify` para comprobar cobertura, dependencias, licencias y secretos.

## Riesgos y dependencias

- **URL de términos diferida**: esta demostración mostrará el texto de términos sin enlace y seguirá exigiendo su aceptación. La URL oficial se añadirá en una actualización futura; no se usará una dirección inventada ni un enlace provisional.
- **Excepción de gobernanza aprobada**: la aplicación no tiene infraestructura de observabilidad. El usuario aprobó el 2026-12-02 no agregar analítica ni logs a esta demostración; los errores deben mostrarse explícitamente y nunca incluir credenciales. La excepción vence el 2027-03-02 o al habilitar autenticación de producción, lo que ocurra primero.
- El flujo de registro es deliberadamente una demostración: las cuentas y contraseñas viven en la memoria del cliente y se pierden al recargar la página; no es autenticación segura para producción.
- El MCP de Figma no tuvo acceso con la cuenta conectada. Para la revisión visual se usará la captura ya proporcionada por el usuario.
