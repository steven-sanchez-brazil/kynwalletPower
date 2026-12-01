# Requirements Checklist: Registro de Usuarios

**Purpose**: Verificar la calidad y completitud de los requisitos antes de la planificación.
**Created**: 2026-12-01
**Feature**: [spec.md](../spec.md)

**Marker Semantics**: `[x]` indica que el requisito fue revisado y satisface el criterio de calidad.
No indica que la implementación esté completa.

## Alcance y trazabilidad

- [x] CHK001 La feature identifica claramente el frame de Figma de referencia (`04 · Registro`, nodo `31:2`).
- [x] CHK002 Las funcionalidades solicitadas están cubiertas por historias de usuario o requisitos.
- [x] CHK003 El registro exitoso, las rutas, las alternativas sociales y el responsive tienen requisitos explícitos.
- [x] CHK004 Los requisitos reutilizan los componentes y convenciones documentados en la feature de login.
- [x] CHK005 El alcance excluye explícitamente OAuth real, backend y persistencia.

## Claridad funcional

- [x] CHK006 Los cuatro campos del formulario están nombrados y definidos.
- [x] CHK007 La aceptación de términos y condiciones se define como obligatoria.
- [x] CHK008 El comportamiento de "Crear cuenta" incluye validación previa y bloqueo durante el envío.
- [x] CHK009 El texto exacto del éxito, la alerta de proveedores y los errores principales están definidos.
- [x] CHK010 El enlace "¿Ya tienes cuenta? Inicia sesión" define exactamente la ruta `/login`.
- [x] CHK011 El registro exitoso define el destino `/login` y el mensaje mostrado.

## Validaciones y datos

- [x] CHK012 Nombre completo, correo, contraseña y confirmación tienen reglas de obligatoriedad.
- [x] CHK013 Correo válido y máximo de 254 caracteres están especificados.
- [x] CHK014 Contraseña de 8 a 128 caracteres está especificada.
- [x] CHK015 La coincidencia exacta de contraseñas está especificada.
- [x] CHK016 Correos duplicados tienen un comportamiento observable definido.
- [x] CHK017 Las contraseñas quedan excluidas de URLs, logs, almacenamiento persistente y mensajes.

## Accesibilidad y responsive

- [x] CHK018 Los errores inline incluyen asociación semántica y control del foco.
- [x] CHK019 El teclado y el comportamiento responsive están incluidos en el alcance.
- [x] CHK020 El breakpoint móvil y la estructura de dos paneles están definidos.
- [x] CHK021 Se especifica un viewport mínimo de 320 px sin desplazamiento horizontal.
- [x] CHK022 Se exige WCAG 2.1 nivel AA.

## Casos límite y criterios medibles

- [x] CHK023 Los casos límite cubren valores vacíos, extensiones máximas, espacios, duplicados y envíos repetidos.
- [x] CHK024 Los criterios de éxito son medibles en tiempo, pruebas, accesibilidad, responsive y secretos.
- [x] CHK025 Los errores inesperados tienen un criterio de presentación seguro.

## Notas

- Los colores exactos de Figma pueden requerir ajustes derivados para mantener WCAG 2.1 AA, como ya
  ocurre en la feature de login.
- Esta especificación está lista para pasar a `/speckit-clarify` o `/speckit-plan`.
