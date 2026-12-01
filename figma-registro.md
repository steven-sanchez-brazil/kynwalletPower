# Figma · 04 · Registro — resumen para implementar

- **Archivo**: `SkjtUT56Lz71OAFAqKX95n` (Billetera Virtual — Prototipos (Copy))
- **Frame**: `31:2` "04 · Registro", 1440 × 1024 px, fondo `#ffffff`
- **Fuente**: una lectura de `get_design_context` sobre `31:2` (más un `get_metadata` de la página para localizar el nodo).
- **Alcance**: solo el diseño de escritorio. No hay diseño móvil, ni estados (error, foco, hover, carga, deshabilitado, checkbox marcado, contraseña visible).
- **Aviso**: el frame no usa auto-layout. Todo está en coordenadas absolutas, así que los espaciados de abajo se derivaron de las posiciones.
- No hay código en este documento. Las URLs de los SVG que devuelve Figma caducan a los 7 días y no se guardaron aquí.

---

## 1. Layout de los 2 paneles

```text
┌────────────── 1440 × 1024 ──────────────┐
│ Brand Panel 620 × 1024 │ Form Panel 820 │
│ x 0 → 620              │ x 620 → 1440   │
└─────────────────────────┴────────────────┘
```

| Panel              | Medidas             | Fondo              | Contenido                                                      |
| ------------------ | ------------------- | ------------------ | -------------------------------------------------------------- |
| **Brand** (`31:3`) | 620 × 1024, x = 0   | Gradiente (ver §2) | Logo, titular, subtexto y tarjeta, con padding izquierdo de 56 |
| **Form**           | 820 × 1024, x = 620 | `#ffffff`          | Columna de formulario de 400 px de ancho                       |

**Columna del formulario**

- Va de x = 820 a 1220 (frame), es decir, 200 px desde el borde izquierdo del panel. No queda centrada: lo estaría con 210.
- Va de y = 140 a 815 (alto total ≈ 675). No está centrada verticalmente: lo estaría con y ≈ 174. En el login sí está centrada (y = 250).

**Posiciones del panel de marca** (coordenadas del frame)

| Elemento             | x   | y   | Tamaño                                      |
| -------------------- | --- | --- | ------------------------------------------- |
| Logo (marca + texto) | 56  | 64  | marca `10×28` y `14×14` + texto `KynWallet` |
| Titular, línea 1     | 56  | 400 | alto 48                                     |
| Titular, línea 2     | 56  | 452 | alto 48                                     |
| Subtexto             | 56  | 510 | 500 × 52 (2 líneas)                         |
| Tarjeta              | 56  | 750 | 360 × 210                                   |

---

## 2. Colores (hex)

| Uso                                                               | Valor Figma              | Token existente en `tokens.css`                     |
| ----------------------------------------------------------------- | ------------------------ | --------------------------------------------------- |
| Fondo del formulario, relleno de inputs y de botones Google/Apple | `#ffffff`                | `--neutral-0`                                       |
| Título, texto de Google/Apple                                     | `#16182c`                | `--neutral-900`                                     |
| Etiquetas de campo, texto de "Acepto los"                         | `#3d3f5c`                | `--neutral-700`                                     |
| Subtítulo, texto del divisor, "¿Ya tienes cuenta?"                | `#8a8ba8`                | `--neutral-500` es `#8a8ca8` (difiere en un dígito) |
| Placeholder                                                       | `#a9abc2`                | `--neutral-400`                                     |
| Bordes de inputs, botones sociales y checkbox, líneas del divisor | `#d7d9e6`                | `--neutral-300`                                     |
| Botón "Crear cuenta"                                              | `#ff6b3d`                | `--brand-500`                                       |
| Enlaces ("términos y condiciones", "Inicia sesión")               | `#ef5226`                | `--brand-600`                                       |
| Texto del botón primario y del panel de marca                     | `#ffffff`                | `--neutral-0`                                       |
| Subtexto del panel de marca                                       | `rgba(255,255,255,0.85)` | `--on-brand-muted`                                  |
| Titular de la tarjeta (holder y exp)                              | `rgba(255,255,255,0.9)`  | `--on-brand-soft`                                   |
| Tarjeta: relleno                                                  | `rgba(255,255,255,0.16)` | `--card-surface`                                    |
| Tarjeta: borde (1 px)                                             | `rgba(255,255,255,0.35)` | `--card-border`                                     |
| Chip de la tarjeta                                                | `rgba(255,217,128,0.9)`  | `--card-chip`                                       |
| Línea del chip                                                    | `rgba(22,24,44,0.15)`    | no existe                                           |

**Gradiente del panel de marca**: `linear-gradient(70.73deg, rgb(255,138,101) 31.698%, rgb(239,82,38) 83.455%)`.

- Es distinto del gradiente del login (`--brand-gradient`: 121.19°, `#ff8a65` 0 % → `#ef5226` 70.71 %).
- Si se reutiliza el del login, el panel de marca cambia visualmente.

**Contraste (WCAG 2.1 AA, regla 8.4 de la constitution)**: los colores de Figma no alcanzan AA, igual que en el login.

- Botón `#ff6b3d` con texto blanco: ≈ 2.83:1.
- Enlaces `#ef5226`: ≈ 3.56:1.
- Textos secundarios y placeholder: no alcanzan AA.
- Bordes `#d7d9e6`: ≈ 1.4:1.
- El proyecto ya tiene las variantes accesibles: `--brand-700`, `--brand-800` (hover), `--neutral-600`, `--neutral-border`. La desviación sigue pendiente de aprobación de diseño (8.6).

---

## 3. Tipografía

Familia: **Inter** (ya instalada como `@fontsource-variable/inter`).

| Elemento                                   | Tamaño | Peso | Color                   | Interlineado |
| ------------------------------------------ | ------ | ---- | ----------------------- | ------------ |
| Logo "KynWallet"                           | 26     | 700  | blanco                  | normal       |
| Titular del panel de marca                 | 44     | 700  | blanco                  | 1.08         |
| Subtexto del panel de marca                | 17     | 400  | `rgba(255,255,255,.85)` | 1.5          |
| "Kyn Card"                                 | 15     | 600  | blanco                  | normal       |
| Número de tarjeta                          | 20     | 500  | blanco                  | normal       |
| Holder y expiración                        | 13     | 500  | `rgba(255,255,255,.9)`  | normal       |
| Título "Crea tu cuenta"                    | 30     | 700  | `#16182c`               | normal       |
| Subtítulo                                  | 16     | 400  | `#8a8ba8`               | normal       |
| Etiqueta de campo                          | 14     | 500  | `#3d3f5c`               | normal       |
| Placeholder                                | 15     | 400  | `#a9abc2`               | normal       |
| "Acepto los"                               | 14     | 500  | `#3d3f5c`               | normal       |
| "términos y condiciones" y "Inicia sesión" | 14     | 600  | `#ef5226`               | normal       |
| "Crear cuenta"                             | 16     | 600  | blanco, centrado        | normal       |
| "o regístrate con"                         | 13     | 400  | `#8a8ba8`               | normal       |
| "Google" y "Apple"                         | 15     | 600  | `#16182c`               | normal       |
| "¿Ya tienes cuenta?"                       | 14     | 400  | `#8a8ba8`               | normal       |

El número de tarjeta lleva dos espacios entre grupos y respeta los espacios (`white-space: pre`).

---

## 4. Espaciados y radios

**Radios**

| Elemento                                     | Radio |
| -------------------------------------------- | ----- |
| Inputs, botón primario, botones Google/Apple | 12    |
| Checkbox y chip de la tarjeta                | 6     |
| Tarjeta                                      | 22    |

**Columna del formulario (400 px de ancho)**. Los valores son distancias entre bordes.

| Tramo                                                     | Valor |
| --------------------------------------------------------- | ----- |
| Título (alto 36) → subtítulo                              | 6     |
| Subtítulo (termina en y 201) → etiqueta "Nombre completo" | 21    |
| Etiqueta (alto 17) → input                                | 7     |
| Alto del input                                            | 52    |
| Entre campos (fin de un input → etiqueta del siguiente)   | 15    |
| Paso etiqueta a etiqueta                                  | 92    |
| Último input (termina en 574) → checkbox                  | 18    |
| Checkbox 20 × 20 → texto                                  | 12    |
| Checkbox (termina en 612) → botón primario                | 16    |
| Botón primario (alto 52, termina en 680) → divisor        | 20    |
| Divisor (alto 16) → botones sociales                      | 14    |
| Botones sociales (alto 48, termina en 778) → pie          | 20    |

**Padding de los inputs**

- Izquierdo: 16.
- El icono de ojo (20 × 12) queda a 16 del borde derecho, a y = +20 dentro del input.

**Botones Google/Apple**

- Cada uno mide 192 × 48, con un hueco de 16 entre ambos (192 + 16 + 192 = 400).
- Contenido: icono 20 × 20, hueco de 8 y texto, centrado.

**Divisor** (anchos en el frame)

- Línea izquierda: 165 px. Texto: 97 px. Línea derecha: 100 px.
- Alto de línea: 1 px.
- En Figma es asimétrico: hay 5 px entre la línea izquierda y el texto, y 33 px entre el texto y la línea derecha. Lo más probable es un error del diseño.

**Panel de marca**

- Titular → subtexto: 10 entre cajas. Las dos líneas del titular son textos separados con paso de 52 (44 px × 1.08 ≈ 47.5 por caja).
- Tarjeta: padding de 26 a la izquierda y 24 arriba.
  - "Kyn Card" en (+26, +24).
  - Número en (+26, +104).
  - Holder en (+26, +174).

---

## 5. Componentes

| Componente                                              | Especificación Figma                                                                                | Equivalente ya existente                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Input** (nombre, correo, contraseña, confirmar)       | 400 × 52, fondo blanco, borde 1.5 `#d7d9e6`, radio 12, texto a 16 del borde, etiqueta 14/500 encima | `TextField`                                                                    |
| **Input de contraseña**                                 | Igual, más icono de ojo 20 × 12 a la derecha. Se usa en "Contraseña" y "Confirmar contraseña"       | `PasswordField` (usa `eye.svg`)                                                |
| **Checkbox**                                            | 20 × 20, fondo blanco, borde 1.5 `#d7d9e6`, radio 6. Solo se diseñó sin marcar                      | `Checkbox` (ya tiene estado marcado)                                           |
| **Texto de términos**                                   | "Acepto los " + enlace "términos y condiciones" en línea                                            | `Checkbox` solo admite `label: string`, así que hace falta un label con enlace |
| **Botón primario** "Crear cuenta"                       | 400 × 52, fondo `#ff6b3d`, radio 12, texto 16/600 blanco centrado                                   | `Button` `primary`                                                             |
| **Botones Google / Apple**                              | 192 × 48, blanco, borde 1.5 `#d7d9e6`, radio 12, icono 20 × 20 + texto 15/600 `#16182c`             | `SocialButton`, que usa `Button` `secondary`                                   |
| **Enlaces** ("términos y condiciones", "Inicia sesión") | 14/600 `#ef5226`                                                                                    | `Button` `link`                                                                |
| **Divisor** "o regístrate con"                          | Línea, texto 13 y línea                                                                             | `Divider`                                                                      |
| **Panel de marca**                                      | Logo, titular, subtexto y tarjeta                                                                   | `BrandPanel` (texto del titular distinto; ver §7)                              |

Detalles de iconos:

- Google y Apple usan el mismo marcador de posición gris, un círculo de 20 × 20 (nodos `31:42` y `31:45`), igual que en el login.
- El ojo es el nodo `31:28` (y `31:32`).
- El logo son dos óvalos, `31:4` (10 × 28) y `31:5` (14 × 14).

---

## 6. Textos exactos

**Panel de marca**

- `KynWallet`
- `Comienza tu` / `camino financiero.` (dos líneas)
- `Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar.`
- Tarjeta: `Kyn Card`, `5294  ••••  ••••  4827`, `STEVEN LUNA`, `12/29`

**Formulario**

- Título: `Crea tu cuenta`
- Subtítulo: `Completa tus datos para comenzar`
- Etiqueta: `Nombre completo`. Placeholder: `Ej: Diego Martínez`
- Etiqueta: `Correo electrónico`. Placeholder: `tucorreo@ejemplo.com`
- Etiqueta: `Contraseña`. Placeholder: `••••••••`
- Etiqueta: `Confirmar contraseña`. Placeholder: `••••••••`
- Checkbox: `Acepto los ` + enlace `términos y condiciones`
- Botón: `Crear cuenta`
- Divisor: `o regístrate con`
- Sociales: `Google`, `Apple`
- Pie: `¿Ya tienes cuenta?` + enlace `Inicia sesión`

---

## 7. Diferencias con el login y puntos a decidir

1. **Cabecera del panel de marca**
   - El logo se dibuja con 2 óvalos sueltos (10 × 28 y 14 × 14), con el texto en x = 78.
   - El login usa `logo-mark.svg` (20 × 44) con el texto en x = 88.
   - Parece el mismo logo dibujado de otra forma. Decidir si se reutiliza `logo-mark.svg` (regla 8.5).
2. **Titular y subtexto**: son distintos del login ("Tu dinero, sin fronteras."). Los tamaños son los mismos (44/700/1.08 y 17/1.5).
3. **Gradiente**: ángulo y paradas distintos al del login (ver §2).
4. **Tarjeta**
   - El chip queda pegado al borde derecho (x = 378 + 38 = 416 = borde de la tarjeta). En el login hay 26 px de padding derecho.
   - La expiración "12/29" queda a 12 px del borde derecho; en el login son 26.
   - Parece un descuido del diseño: lo razonable es reutilizar la tarjeta del login, que ya tiene `padding: 24px 26px`.
5. **Espaciados del formulario**: el hueco entre campos es 15 (22 en el login), los botones sociales tienen 16 de hueco (12 en el login) y el título está a 6 del subtítulo (8 en el login).
6. **Posición del formulario**: arriba (y = 140) y 10 px a la izquierda del centro. El login lo centra vertical y horizontalmente.
7. **Divisor asimétrico**: ver §4. Lo habitual es que las líneas sean simétricas con `flex: 1`, como en `Divider`.
8. **Pie**: "¿Ya tienes cuenta?" y el enlace están a 8 px entre sí (5 en el login) y el conjunto queda 8 px a la derecha del centro.
9. **Colores sin variable en Figma**: `rgba(22,24,44,0.15)` (línea del chip) y el gradiente propio.
10. **Sin diseñar**: mensajes de error por campo, mensaje al no aceptar términos, texto de ayuda de la contraseña, estados de carga y éxito, y diseño móvil o tablet. Habría que decidirlos en la spec (el login tiene reglas responsive que se pueden reutilizar).
11. **Fuera del frame**: a dónde navega "Inicia sesión", qué abre "términos y condiciones" y qué hacen Google y Apple. Hoy el repo no tiene router (ver el análisis previo).
