# Figma · Frame "04 · Registro"

Referencia de diseño para la feature de registro. Se extrajo de Figma el 2026-12-01 para usarla en
`/speckit.specify` y `/speckit.plan` **sin volver a consultar Figma**.

| Dato | Valor |
|---|---|
| Archivo | Copia de trabajo `Billetera Virtual - Prototipos (Copia)`, fileKey `h5NNwCvenc5uFF4YiSS8K6` |
| Archivo original | fileKey `f7uDsv8sh6ZOtK2OitTqtg` (el MCP no puede leerlo: asiento View) |
| Nodo | `31:2` · frame `04 · Registro` |
| Tamaño del frame | 1440 × 1024 px, fondo `#FFFFFF` |
| Captura | [`04-registro.png`](04-registro.png) (renderizada a 1024 × 729) |
| SVG exportados | [`04-registro-assets/`](04-registro-assets/) |
| Variables de Figma | **Ninguna.** `get_variable_defs` devuelve `{}`: todos los valores están puestos a mano, sin tokens enlazados |

> Las coordenadas `x`/`y` son absolutas dentro del frame. Los huecos se calculan con las cajas que
> reporta Figma (por ejemplo, borde inferior de un elemento → borde superior del siguiente).

---

## 1. Paleta de colores

### Colores sólidos

| Hex | Uso en el frame | Token existente en `src/ui/styles/tokens.css` |
|---|---|---|
| `#FFFFFF` | Fondo del frame y del formulario, fondo de inputs, checkbox y botones sociales; textos del panel de marca y del botón principal | `--neutral-0` |
| `#16182C` | Título "Crea tu cuenta", textos "Google" y "Apple" | `--neutral-900` |
| `#3D3F5C` | Etiquetas de los campos, "Acepto los " | `--neutral-700` |
| `#8A8BA8` | Subtítulo, "o regístrate con", "¿Ya tienes cuenta?" | `--neutral-500` es `#8A8CA8` ⚠️ (difiere 1 en el canal G; ver §9) |
| `#A9ABC2` | Placeholders; icono de ojo al 50 % de opacidad | `--neutral-400` |
| `#D7D9E6` | Bordes de inputs, checkbox y botones sociales; líneas del divisor; círculo de icono social | `--neutral-300` |
| `#FF6B3D` | Fondo del botón "Crear cuenta" | `--brand-500` |
| `#EF5226` | Enlaces "términos y condiciones" e "Inicia sesión"; final del degradado | `--brand-600` |
| `#FF8A65` | Inicio del degradado del panel de marca | (solo dentro de `--brand-gradient`) |

### Colores con transparencia

| Valor | Equivalente | Uso | Token existente |
|---|---|---|---|
| `rgba(255,255,255,0.85)` | `#FFFFFF` al 85 % | Texto de apoyo del panel de marca | `--on-brand-muted` |
| `rgba(255,255,255,0.90)` | `#FFFFFF` al 90 % | Titular y vencimiento de la tarjeta | `--on-brand-soft` |
| `rgba(255,255,255,0.16)` | `#FFFFFF` al 16 % | Fondo de la tarjeta | `--card-surface` |
| `rgba(255,255,255,0.35)` | `#FFFFFF` al 35 % | Borde de la tarjeta | `--card-border` |
| `rgba(255,255,255,0.55)` | `#FFFFFF` al 55 % | Segundo punto del logo | — |
| `rgba(255,217,128,0.90)` | `#FFD980` al 90 % | Chip de la tarjeta | `--card-chip` |
| `rgba(22,24,44,0.15)` | `#16182C` al 15 % | Línea del chip | — |
| `rgba(169,171,194,0.5)` | `#A9ABC2` al 50 % | Icono de ojo (mostrar contraseña) | — |

### Degradado del panel de marca

```css
linear-gradient(70.73deg, #FF8A65 31.698%, #EF5226 83.455%)
```

⚠️ **No coincide** con el degradado del login (`--brand-gradient: linear-gradient(121.19deg, #FF8A65 0%, #EF5226 70.71%)`). En el registro el ángulo y los puntos de parada son otros: el naranja intenso queda arriba a la derecha y el claro abajo a la izquierda. Ver §9.

---

## 2. Tipografía

Una sola familia: **Inter**, con los pesos 400 Regular, 500 Medium, 600 SemiBold y 700 Bold. Sin
cursiva. Salvo que se indique otra cosa, la altura de línea es `normal`, porque Figma no la fija.

| Elemento | Texto | Tamaño | Peso | Altura de línea | Color |
|---|---|---|---|---|---|
| Logo | "KynWallet" | 26px | 700 | normal | `#FFFFFF` |
| Titular (2 líneas) | "Comienza tu" / "camino financiero." | 44px | 700 | 1.08 | `#FFFFFF` |
| Texto de apoyo | "Crea tu cuenta en minutos…" | 17px | 400 | 1.5 | `rgba(255,255,255,0.85)` |
| Nombre de tarjeta | "Kyn Card" | 15px | 600 | normal | `#FFFFFF` |
| Número de tarjeta | "5294  ••••  ••••  4827" | 20px | 500 | normal | `#FFFFFF` |
| Titular / vencimiento | "STEVEN LUNA" / "12/29" | 13px | 500 | normal | `rgba(255,255,255,0.9)` |
| Título del formulario | "Crea tu cuenta" | 30px | 700 | normal | `#16182C` |
| Subtítulo | "Completa tus datos para comenzar" | 16px | 400 | normal | `#8A8BA8` |
| Etiqueta de campo | "Nombre completo", etc. | 14px | 500 | normal | `#3D3F5C` |
| Placeholder | "Ej: Diego Martínez", etc. | 15px | 400 | normal | `#A9ABC2` |
| Texto del checkbox | "Acepto los " | 14px | 500 | normal | `#3D3F5C` |
| Enlace del checkbox | "términos y condiciones" | 14px | 600 | normal | `#EF5226` |
| Botón principal | "Crear cuenta" | 16px | 600 | normal | `#FFFFFF`, centrado |
| Divisor | "o regístrate con" | 13px | 400 | normal | `#8A8BA8` |
| Botón social | "Google" / "Apple" | 15px | 600 | normal | `#16182C` |
| Pie (pregunta) | "¿Ya tienes cuenta?" | 14px | 400 | normal | `#8A8BA8` |
| Pie (enlace) | "Inicia sesión" | 14px | 600 | normal | `#EF5226` |

El número de tarjeta lleva **dos espacios** entre grupos (`white-space: pre`).

---

## 3. Radios y bordes

| Elemento | Radio | Borde |
|---|---|---|
| Inputs (×4) | 12px | 1.5px sólido `#D7D9E6` |
| Botón "Crear cuenta" | 12px | sin borde |
| Botones Google / Apple | 12px | 1.5px sólido `#D7D9E6` |
| Checkbox | 6px | 1.5px sólido `#D7D9E6` |
| Tarjeta | 22px | 1px sólido `rgba(255,255,255,0.35)` |
| Chip de la tarjeta | 6px | — |
| Línea del chip | 0 | — |
| Panel de marca | 0 | — |
| Líneas del divisor | — | rectángulo de 1px de alto, relleno `#D7D9E6` |

No hay sombras ni efectos en todo el frame.

---

## 4. Layout general

```
┌──────────────── 620 ───────────────┬───────────────────── 820 ──────────────────────┐
│ Panel de marca (degradado)         │ Formulario: columna de 400px, x 820 → 1220     │
│ padding izquierdo 56px             │ margen izquierdo 200px · margen derecho 220px  │
│                                    │ arriba (título) y = 140 · último texto y = 815 │
└────────────────────────────────────┴────────────────────────────────────────────────┘
```

- La columna del formulario **no está centrada exactamente**: su centro está en x = 1020 y el del panel blanco en x = 1030 (10px de desvío a la izquierda).
- Verticalmente, el formulario ocupa y 140 → 815 (unos 675px). Queda a 140px del borde superior y a 209px del inferior.

---

## 5. Panel de marca (x 0–620)

| Elemento | x | y | Ancho × alto | Detalle |
|---|---|---|---|---|
| Panel | 0 | 0 | 620 × 1024 | Degradado de §1 |
| Logo · punto 1 | 56 | 64 | 10 × 28 | Elipse `#FFFFFF` ([`logo-dot.svg`](04-registro-assets/logo-dot.svg)) |
| Logo · punto 2 | 60 | 76 | 14 × 14 | Círculo blanco al 55 %, montado sobre el punto 1 ([`logo-dot-2.svg`](04-registro-assets/logo-dot-2.svg)) |
| Texto "KynWallet" | 78 | 70 | 128 × 31 | A 12px del borde derecho del punto 1 |
| Titular línea 1 | 56 | 400 | 272 × 48 | |
| Titular línea 2 | 56 | 452 | 399 × 48 | 52px entre líneas, de top a top |
| Texto de apoyo | 56 | 510 | 500 × 52 | Ancho fijo de 500px, 2 líneas; a 10px del titular |
| Tarjeta | 56 | 750 | 360 × 210 | |
| · "Kyn Card" | 82 | 774 | — | Padding interno: 26px a la izquierda, 24px arriba |
| · Chip | 378 | 770 | 38 × 28 | ⚠️ Toca el borde derecho de la tarjeta (378 + 38 = 416 = 56 + 360) |
| · Línea del chip | 378 | 782 | 38 × 4 | Centrada en el alto del chip |
| · Número | 82 | 854 | 217 × 24 | |
| · Titular | 82 | 924 | 91 × 16 | 20px hasta el borde inferior |
| · Vencimiento | 368 | 924 | 36 × 16 | 12px hasta el borde derecho |

---

## 6. Formulario (x 820–1220)

### Posiciones

| Elemento | x | y | Ancho × alto |
|---|---|---|---|
| Título "Crea tu cuenta" | 820 | 140 | 216 × 36 |
| Subtítulo | 820 | 182 | 400 × 19 |
| Etiqueta "Nombre completo" | 820 | 222 | 120 × 17 |
| Input nombre | 820 | 246 | 400 × 52 |
| Etiqueta "Correo electrónico" | 820 | 314 | 125 × 17 |
| Input correo | 820 | 338 | 400 × 52 |
| Etiqueta "Contraseña" | 820 | 406 | 78 × 17 |
| Input contraseña | 820 | 430 | 400 × 52 |
| Etiqueta "Confirmar contraseña" | 820 | 498 | 146 × 17 |
| Input confirmar | 820 | 522 | 400 × 52 |
| Checkbox | 820 | 592 | 20 × 20 |
| "Acepto los " | 852 | 590 | 72 × 17 |
| "términos y condiciones" | 926 | 590 | 158 × 17 |
| Botón "Crear cuenta" | 820 | 628 | 400 × 52 |
| Divisor · línea izquierda | 820 | 708 | 165 × 1 |
| Divisor · texto | 990 | 700 | 97 × 16 |
| Divisor · línea derecha | 1120 | 708 | 100 × 1 |
| Botón Google | 820 | 730 | 192 × 48 |
| Botón Apple | 1028 | 730 | 192 × 48 |
| "¿Ya tienes cuenta?" | 920 | 798 | 124 × 17 |
| "Inicia sesión" | 1052 | 798 | 84 × 17 |

### Espaciado vertical (borde inferior → borde superior)

| Desde → hasta | Hueco |
|---|---|
| Título → subtítulo | 6px |
| Subtítulo → primera etiqueta | 21px |
| Etiqueta → su input | 7px (24px de top a top) |
| Input → etiqueta siguiente | 16px |
| Paso entre campos (top de input a top de input) | 92px |
| Último input → checkbox | 18px |
| Checkbox → botón principal | 16px |
| Botón principal → línea del divisor | 28px (20px hasta el texto del divisor) |
| Texto del divisor → botones sociales | 14px (22px desde la línea) |
| Botones sociales → pie | 20px |

### Espaciado interno y horizontal

| Elemento | Medida |
|---|---|
| Padding izquierdo del texto en inputs | 16px |
| Placeholder en el input | top a 16px; texto de 18px de alto, centrado en vertical en 52px |
| Icono de ojo | 20 × 12, a 16px del borde derecho (x 1184 → 1204), centrado en vertical (20px arriba y abajo). Solo en los inputs de contraseña y confirmación |
| Texto del botón principal | centrado en horizontal y vertical (top a 14px; caja de 19px de alto) |
| Checkbox → texto | 12px |
| "Acepto los " → enlace | 2px (el espacio va dentro del texto) |
| Botones sociales | 2 × 192px con 16px de separación |
| Contenido del botón social | círculo de 20px + 8px + texto; bloque centrado; 14px de padding vertical |
| Pregunta del pie → enlace | 8px; el bloque va centrado en la columna |
| Divisor | ⚠️ Asimétrico en Figma: 5px entre la línea izquierda y el texto, 33px entre el texto y la línea derecha. Probablemente se quiso un texto centrado con líneas iguales |

---

## 7. Iconos y assets

Todos son **marcadores de posición**: formas geométricas, no iconos reales.

| Archivo | Tamaño | Contenido | Uso |
|---|---|---|---|
| [`logo-dot.svg`](04-registro-assets/logo-dot.svg) | 10 × 28 | Elipse `white` | Logo, punto 1 |
| [`logo-dot-2.svg`](04-registro-assets/logo-dot-2.svg) | 14 × 14 | Círculo `white`, `fill-opacity 0.55` | Logo, punto 2 |
| [`eye-icon.svg`](04-registro-assets/eye-icon.svg) | 20 × 12 | Elipse `#A9ABC2`, `fill-opacity 0.5` | Mostrar u ocultar contraseña (×2) |
| [`social-dot.svg`](04-registro-assets/social-dot.svg) | 20 × 20 | Círculo `#D7D9E6` | Logo de Google y de Apple (es el mismo asset en ambos botones) |

El logo de este frame **no es** el de `src/ui/assets/logo-mark.svg` (ese usa un círculo `#EF5226`).
Hay que decidir si se reutiliza el logo del login.

---

## 8. Contenido e interacciones que se deducen

- **Campos:** nombre completo, correo electrónico, contraseña y confirmar contraseña, los cuatro con su etiqueta visible arriba.
- **Contraseñas:** los dos campos muestran `••••••••` y un icono de ojo, lo que sugiere un botón para mostrar u ocultar.
- **Checkbox obligatorio** de aceptación de términos, con enlace a "términos y condiciones". El frame no indica adónde lleva.
- **Botón principal:** "Crear cuenta".
- **Registro social** con Google y Apple, bajo el texto "o regístrate con".
- **Pie:** "¿Ya tienes cuenta? **Inicia sesión**", que lleva a la pantalla de login (feature 001).
- **Estados que el frame no muestra:** error, foco, hover, deshabilitado, carga, checkbox marcado, fuerza de la contraseña y diseño móvil o responsive. Hay que definirlos en la spec, igual que en el login.

---

## 9. Diferencias y pendientes frente al login (feature 001)

1. **Gris secundario:** el registro usa `#8A8BA8` y el token `--neutral-500` vale `#8A8CA8`. Es una diferencia imperceptible; lo razonable es reutilizar el token.
2. **Degradado del panel:** el registro usa `70.73deg, #FF8A65 31.698%, #EF5226 83.455%` y el login `121.19deg, 0%, 70.71%`. Hay que decidir si se unifican o si se crea un token aparte.
3. **Accesibilidad:** el login sustituyó algunos colores por tokens accesibles (`--brand-700`, `--neutral-600`, `--neutral-border`; ver `specs/001-login-billetera/research.md` R3). Los colores originales de este frame tienen los mismos problemas de contraste, así que conviene aplicar las mismas sustituciones.
4. **Coinciden con los tokens del login:** los radios (12, 22 y 6), las alturas de control (52 y 48), el ancho de 400px de la columna y el panel de marca de 620px con padding izquierdo de 56px.
5. **Imprecisiones de maquetación** que no conviene copiar al pie de la letra: el chip pegado al borde de la tarjeta, el divisor asimétrico y la columna desplazada 10px.
