---
name: Asistente de tarjetas | Credicorp
description: Consola de demo del asistente de tarjetas de crédito, con la identidad de Credicorp y el recorrido de cada turno a la vista.
colors:
  teal: "#2ad2c9"
  teal-deep: "#0b7c76"
  teal-soft: "#e2f7f5"
  magenta: "#e93cac"
  magenta-deep: "#b8217f"
  magenta-soft: "#fdeef7"
  violet: "#aa6db5"
  ink: "#1a1d21"
  ink-2: "#3f444b"
  muted: "#5c636d"
  ground: "#faf7f3"
  panel: "#ffffff"
  line: "#e6e1da"
  line-strong: "#cfc8be"
  blocked: "#c2362f"
  blocked-soft: "#fbeceb"
typography:
  display:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "2.375rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  figure:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\" 1"
  title:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\" 1"
  body-answer:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.45
  caption:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
  code:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  notch: "4px"
  control: "8px"
  panel: "14px"
  bubble: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "28px"
  2xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "{colors.ink-2}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "42px"
  button-on-ink:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "7px 14px"
  button-on-ink-hover:
    backgroundColor: "{colors.teal-soft}"
  link-action:
    textColor: "{colors.teal-deep}"
    typography: "{typography.label}"
  header-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    height: "64px"
    padding: "10px 28px"
  composer:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "6px"
  example-prompt:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "11px 14px"
  bubble-user:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.bubble}"
    padding: "11px 16px"
  card-agent:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.body-answer}"
    rounded: "{rounded.bubble}"
    padding: "16px 18px"
  approval-section:
    backgroundColor: "{colors.magenta-soft}"
    textColor: "{colors.magenta-deep}"
    padding: "16px 18px 2px"
  chip-status:
    backgroundColor: "{colors.teal-soft}"
    textColor: "{colors.teal-deep}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "1px 8px"
  chip-status-waiting:
    backgroundColor: "{colors.magenta-deep}"
    textColor: "{colors.panel}"
  chip-status-blocked:
    backgroundColor: "{colors.blocked}"
    textColor: "{colors.panel}"
  note-blocked:
    backgroundColor: "{colors.blocked-soft}"
    textColor: "{colors.blocked}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  inspector-panel:
    backgroundColor: "{colors.panel}"
    padding: "30px 28px 36px"
  code-block:
    backgroundColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
---

# Design System: Asistente de tarjetas | Credicorp

## Overview

**Creative North Star: "El canal del banco, con el camino a la vista"**

La consola se lee como un canal de atención de Credicorp, no como un chat con una consola de depuración al costado. Una banda de tinta con el logo cierra arriba; debajo, la conversación vive sobre un fondo cálido de papel y, a la derecha, un panel blanco muestra el recorrido del turno como un riel de rombos. El riel se pinta con el degradado del logo (turquesa, violeta, magenta) a medida que los pasos se completan, y es el único lugar donde ese degradado se mueve.

La densidad es de producto bancario: tipografía Inter Tight compacta, cifras tabulares en todo el cuerpo, superficies planas con una sola sombra suave y radios moderados. El color tiene funciones y no adorna: turquesa para lo que salió bien, magenta para lo que espera tu acción, rojo para lo que se bloqueó. La seguridad (aprobación humana y guardrail) se muestra en el mismo nivel visual que la respuesta, nunca como letra chica.

La composición rechaza el arreglo por defecto de un chat gris con una barra lateral de JSON: el JSON existe, pero queda plegado dentro de cada consulta al banco y se abre a pedido.

**Key Characteristics:**
- Banda de cabecera en tinta de 64px con el logo, cerrada por un filo de 3px con el degradado del logo.
- Fondo cálido de papel para la conversación; blanco para tarjetas, compositor y panel del recorrido.
- Rombos (cuadrado redondeado girado 45°) como nodos y marcadores, en eco del logo.
- Semántica de color estricta: turquesa = hecho, magenta = espera tu acción, rojo = bloqueado.
- Cifras tabulares en todo el cuerpo; la monoespaciada solo para llamadas a tools y JSON.

## Colors

Una paleta de marca luminosa (turquesa, violeta y magenta del logo de Credicorp) sobre neutros cálidos de papel y una tinta casi negra que sostiene la autoridad bancaria.

### Primary
- **Turquesa Credicorp** (teal): rellenos y trazos de lo que está bien o activo: punto de estado "en línea", anillo de la respuesta seleccionada, marcador de "Responde con fuentes", inicio del degradado del riel y halo de foco del compositor. Nunca como color de texto sobre fondo claro.
- **Turquesa profundo** (teal-deep): la versión legible del turquesa. Texto de enlaces de acción ("Ver mensajes de ejemplo", "Ver respuesta del banco"), números de las notas al pie, nodos completados del riel, borde del compositor en foco y anillo de foco global (2px, desplazado 2px).
- **Turquesa suave** (teal-soft): fondo de las píldoras de estado "Respondió", la nota de decisión aprobada y el hover del botón blanco sobre la banda de tinta.

### Secondary
- **Magenta Credicorp** (magenta): lo que espera la acción de la persona. Filo superior de 2px de la sección de aprobación, nodo del riel en espera, marcador de "Pide aprobación humana", final del degradado y el cursor de escritura (caret).
- **Magenta profundo** (magenta-deep): texto legible del magenta: título "Esta solicitud necesita tu aprobación", título del paso en espera y fondo de la píldora "Espera tu aprobación".
- **Magenta suave** (magenta-soft): lavado de fondo de la sección de aprobación (degradado que se desvanece al 70%) y de la consulta al banco pendiente.

### Tertiary
- **Violeta Credicorp** (violet): punto medio del degradado del logo y marcador de "Consulta datos del cliente". No tiene uso propio fuera de esos dos.

### Neutral
- **Tinta** (ink): banda de cabecera, burbuja del usuario, botón primario ("Enviar", "Aprobar solicitud"), bloque de JSON y texto principal.
- **Tinta secundaria** (ink-2): hover del botón primario, encabezados de grupos de ejemplos, etiquetas de argumentos y llamadas a tools.
- **Gris de apoyo** (muted): texto secundario, descripciones de pasos, notas al pie, placeholder.
- **Papel** (ground): fondo de la conversación, fondo de tarjetas de consulta y de citas dentro del recorrido.
- **Blanco panel** (panel): tarjetas de respuesta, compositor, panel del recorrido, ejemplos; también el texto sobre tinta.
- **Filo** (line): bordes de tarjetas, divisores y el riel en reposo.
- **Filo fuerte** (line-strong): borde del compositor y del botón secundario, nodos omitidos (borde discontinuo), barra de desplazamiento.

### Semantic
- **Rojo bloqueado** (blocked) y **rojo suave** (blocked-soft): solo para el guardrail que bloquea, errores y rechazos: nota "bloqueado" con escudo, nodo bloqueado, píldora de error y nota de decisión rechazada.

### Named Rules
**La regla del degradado como camino.** El degradado del logo (turquesa, violeta al 50%, magenta) se dibuja solo como línea: el filo de 3px de la cabecera, los tramos del riel entre pasos completados y el rombo que gira mientras el agente piensa. Nunca rellena superficies grandes.

**La regla del magenta que espera.** El magenta marca exclusivamente lo que espera la acción de la persona: la aprobación pendiente, el paso en espera, la consulta pendiente y el cursor de escritura. Si nada espera, no hay magenta en pantalla salvo en el degradado.

**La regla de relleno y texto.** Cada color de marca tiene una variante para rellenar y otra para leer: turquesa y magenta rellenan y trazan; turquesa profundo y magenta profundo llevan el texto.

**La regla del rojo reservado.** El rojo aparece solo cuando algo fue bloqueado, falló o se rechazó. No sirve para destacar ni para advertir de forma genérica.

## Typography

**Display Font:** Inter Tight (con system-ui, sans-serif)
**Body Font:** Inter Tight (con system-ui, sans-serif)
**Label/Mono Font:** IBM Plex Mono (con ui-monospace, monospace), solo para código y JSON

**Character:** Una sola grotesca compacta en 400/500/600 (700 queda solo para el título y las cifras de la aprobación y los números de las notas al pie), con cifras tabulares activadas en todo el cuerpo; lo comercial del banco sin el ruido de una segunda familia de display.

### Hierarchy
- **Display** (500, 2.375rem; 1.875rem bajo 900px; interlineado 1.1; tracking -0.025em; text-wrap balance; máx. 20ch): solo el titular del estado vacío de la conversación.
- **Headline** (600, 1.125rem, tracking -0.01em): título del panel del recorrido y la palabra "Credicorp" junto al logo.
- **Figure** (600, 1.125rem, tracking -0.01em, cifras tabulares): montos y datos destacados: argumentos de la aprobación (tarjeta, nueva línea) y uso del turno (modelo, llamadas, tokens).
- **Title** (600, 0.9375rem, interlineado 1.25 a 1.3): título de la cabecera, títulos de pasos del riel, nombre de la consulta al banco. Los pasos aún no alcanzados bajan a 500 y gris de apoyo.
- **Body** (400, 0.9375rem, interlineado 1.5): texto base de la app.
- **Body de respuesta** (400, 1rem, interlineado 1.6, máx. 66ch): el texto de la respuesta del agente y el párrafo de entrada del estado vacío (máx. 58ch).
- **Label** (500 a 600, 0.8125rem): botones secundarios, píldora de estado de conexión, encabezados de grupos de ejemplos, notas, descripciones de pasos, enlaces de acción.
- **Caption** (600, 0.75rem): píldoras de estado de consultas y el identificador de sesión.
- **Code** (IBM Plex Mono 400, 0.75rem, interlineado 1.55): la llamada a la tool y el JSON de respuesta del banco.

### Named Rules
**La regla de las cifras tabulares.** `tnum` está activo en todo el body; soles, límites, tokens y números de tarjeta se alinean en columna sin excepción.

**La regla de la mono para máquinas.** IBM Plex Mono solo aparece donde se muestra lo que la máquina recibe o devuelve (llamada a la tool, JSON). Todo lo que lee el cliente va en Inter Tight.

**La regla del caso de oración.** No hay texto en mayúsculas ni con tracking abierto: títulos, etiquetas y píldoras van en caso de oración.

## Layout

Una sola pantalla en grilla de dos filas a altura completa (100dvh): la banda de cabecera (mín. 64px, relleno 10px 28px) y el área principal. En escritorio, el área principal se divide en la conversación (1fr) y el panel del recorrido (mín. 360px, 38%), separados por un filo de 1px; cada columna desplaza por su cuenta.

La conversación es una columna centrada de máx. 740px (relleno 36px 32px 20px; 28px entre turnos y 12px dentro de cada turno). El compositor queda fijo abajo, en la misma medida de 740px, sobre un degradado que funde el papel para que el texto que sube no choque con él. Los ejemplos del estado vacío se agrupan por capacidad en una grilla auto-fill de columnas de mín. 280px (separación 22px 18px); con conversación activa se abren en una ventana flotante sobre el compositor.

El panel del recorrido usa relleno 30px 28px 36px; el riel coloca cada paso en una grilla de 24px (nodo) + 1fr con 14px de separación y 24px entre pasos. El uso del turno cierra el panel en una grilla de dos columnas tras un filo.

El ritmo de espaciado no está tokenizado en CSS; los valores reutilizados en la construcción son 4, 8, 14, 18, 28 y 36px (con 12 y 22px como pasos intermedios).

**Bajo 900px:** una sola columna. La cabecera pasa a dos filas: marca, estado y "Nueva conversación" arriba; el subtítulo de la app y un conmutador de pestañas "conversación / recorrido" abajo. El estado "en línea" se reduce a su punto (el texto queda para lector de pantalla), pero sin conexión vuelve a leerse en palabras. Rellenos laterales a 16px.

## Elevation & Depth

Sistema plano con una sola sombra de panel, compuesta de un contacto de 1px y una caída corta y difusa. La profundidad se construye sobre todo por tono: papel cálido abajo, blanco encima, tinta para lo que ancla (cabecera, burbuja del usuario, JSON). Los anillos de color (3px, turquesa al 18 a 25%, rojo al 12%, magenta al 18%) señalan selección, foco o espera; no son sombras decorativas.

### Shadow Vocabulary
- **Panel** (`box-shadow: 0 1px 2px rgb(26 29 33 / 0.06), 0 6px 18px -8px rgb(26 29 33 / 0.14)`): tarjeta de respuesta del agente, compositor y hover de los ejemplos.
- **Flotante** (`box-shadow: 0 18px 40px -16px rgb(26 29 33 / 0.35)`): solo la ventana de ejemplos que se abre sobre el compositor.
- **Anillo de foco** (`box-shadow: 0 0 0 3px rgb(42 210 201 / 0.25)` sumado a la sombra de panel): compositor con foco; con 0.18 de alfa, respuesta seleccionada.

### Named Rules
**La regla de la sombra única.** Las superficies en reposo usan la sombra de panel o ninguna. La sombra flotante es solo para lo que se superpone al contenido.

## Shapes

Radios moderados con dos escalas: 8px para controles (botones, ejemplos, notas, bloque de JSON) y 14px para paneles (compositor, ventana flotante). Las burbujas de la conversación usan 16px con una esquina de 4px que apunta a quien habla: la del usuario abajo a la derecha (16 16 4 16), la del agente arriba a la izquierda, junto al logo que hace de avatar (4 16 16 16). Las píldoras (999px) son solo para estados. Bordes de 1px en filo cálido; el borde se vuelve de color solo en estado (seleccionado, en foco, en espera, bloqueado).

### Named Rules
**La regla del rombo.** Los nodos del riel, los marcadores de capacidad de los ejemplos y el indicador "pensando" son cuadrados redondeados (radio 2 a 4px) girados 45°, en eco del logo. El único círculo es el punto de estado de conexión.

**La regla de la muesca.** La esquina de 4px de cada burbuja apunta hacia su emisor; no se usan burbujas con las cuatro esquinas iguales.

## Components

### Buttons
Sobrios y firmes, como en un formulario del banco.
- **Shape:** esquinas suavemente curvas (8px).
- **Primary:** tinta con texto blanco, 600, alto 42px y relleno lateral 20px ("Enviar"); en la aprobación, 38px de alto y 18px de relleno ("Aprobar solicitud"). Hover a tinta secundaria; deshabilitado al 40 a 50% de opacidad.
- **Secondary:** blanco con borde de 1px (filo fuerte, o tinta en "Rechazar"); hover cambia el borde a tinta o el fondo a papel.
- **Sobre la banda de tinta:** botón blanco con texto tinta, 0.8125rem 600, relleno 7px 14px ("Nueva conversación"); hover a turquesa suave; deshabilitado en blanco translúcido (12%) con texto al 50%.
- **Enlace de acción:** sin caja, turquesa profundo 600 con subrayado al 40% desplazado 3px; en hover el subrayado toma el color pleno. La variante "Ver su recorrido" va en gris de apoyo y pasa a turquesa profundo al estar activa.

### Chips
- **Estado de conexión:** píldora con borde blanco al 20% sobre tinta, punto de 8px; en línea el punto es turquesa con halo de 3px; sin conexión, borde y texto rosados.
- **Estado de consulta:** píldora 0.75rem 600, relleno 1px 8px. Turquesa suave con turquesa profundo cuando respondió; magenta profundo con blanco cuando espera aprobación; rojo con blanco en error o rechazo; blanco con gris mientras corre.
- **Nota de decisión:** píldora alineada a la derecha que reemplaza la burbuja del usuario tras aprobar (turquesa suave) o rechazar (rojo suave).

### Cards / Containers
- **Corner Style:** 16px con muesca de 4px (respuesta); 10px en consultas al banco; 8px en citas.
- **Background:** blanco sobre papel en la conversación; papel sobre blanco dentro del recorrido (inversión tonal en lugar de sombra).
- **Shadow Strategy:** sombra de panel en la respuesta del agente; ninguna dentro del recorrido.
- **Border:** 1px filo; turquesa con anillo al estar seleccionada; rojo rosado si fue bloqueada.
- **Internal Padding:** 16px 18px en la respuesta; 11px 13px en consultas; 8px 12px en citas.

### Inputs / Fields
- **Style:** compositor blanco, borde de 1px en filo fuerte, radio 14px, relleno 6px, sombra de panel; el área de texto crece con el contenido (mín. 42px, máx. 160px) y el botón Enviar vive dentro, alineado abajo.
- **Focus:** el borde pasa a turquesa profundo y se suma un halo turquesa de 3px al 25%; el área de texto interna no dibuja contorno propio.
- **Disabled:** Enviar baja a 40% de opacidad mientras no hay texto o el agente responde.

### Navigation
- **Banda de cabecera:** tinta, logo de 28px con "Credicorp" en 1.125rem 600, divisor vertical blanco al 22%, título de la app (0.9375rem 600) y subtítulo (0.8125rem, blanco al 68%). Cerrada por el filo del degradado del logo.
- **Conmutador móvil:** pista blanca al 10% con radio 8px y relleno 3px; pestañas de radio 6px, blanco al 80% en reposo, blanco con texto tinta al estar seleccionadas.

### Riel del recorrido (componente firma)
Cinco pasos con nombres para el cliente (revisión del mensaje, intención, consultas al banco, fuentes, revisión de la respuesta). Cada nodo es un rombo de 16px dentro de una caja de 24px con borde de 2px teñido por su posición en el degradado; el riel en reposo es un filo de 2px y el tramo terminado crece de arriba hacia abajo (520ms, cubic-bezier(0.16, 1, 0.3, 1)) con el degradado entre los colores de sus dos pasos. Estados: hecho (turquesa profundo con check blanco), corriendo (borde turquesa profundo con pulso turquesa), en espera (magenta con reloj blanco y halo de 5px), bloqueado o fallido (rojo con cruz blanca), omitido (borde discontinuo en filo fuerte). Las consultas al banco se anidan bajo su paso con la llamada en monoespaciada y el JSON plegado tras "Ver respuesta del banco".

### Sección de aprobación
En el chat, la aprobación es un aviso para el cliente dentro de la respuesta, no una tarjeta anidada: se extiende de borde a borde de la tarjeta, la separa un filo superior magenta de 2px y un lavado magenta suave que se desvanece. Título en magenta profundo 700 ("Tu solicitud está en revisión"), argumentos como cifras tabulares y un enlace magenta profundo "Abrir la vista del asesor" para quien presenta. No lleva botones: el cliente no decide. Decidida, el filo y el lavado pasan a turquesa (aprobada) o a filo fuerte sin lavado (rechazada).

### Vista del asesor
Segunda pestaña del panel derecho ("Recorrido del turno" / "Vista del asesor"), con pestañas subrayadas en tinta y un contador magenta profundo de solicitudes por revisar. Cuando llega una solicitud nueva, el panel cambia solo a esta vista. Cada solicitud es una franja de borde a borde del panel: título, píldora de estado (Por revisar en magenta profundo, Aprobada en turquesa suave, Rechazada en rojo suave), los mensajes del cliente que la originaron, los argumentos como cifras y la consecuencia de decidir. Debajo, "Aprobar solicitud" (primario) y "Rechazar" (secundario con borde tinta). Bajo 900px es la pestaña "Asesor" de la cabecera.

### Fuentes
Notas al pie numeradas bajo un filo de 1px, en 0.8125rem gris de apoyo, con el número en turquesa profundo 700, la sección del documento en tinta 600 y el nombre del archivo en gris.

## Do's and Don'ts

### Do:
- **Do** usar turquesa y magenta como relleno o trazo, y sus variantes profundas (turquesa profundo, magenta profundo) para todo texto de esos colores.
- **Do** reservar el magenta para lo que espera la acción de la persona y el rojo para lo bloqueado, fallido o rechazado.
- **Do** dibujar nodos y marcadores como rombos (cuadrado redondeado girado 45°), en eco del logo.
- **Do** mantener las cifras tabulares activas y mostrar montos en soles con la escala Figure (1.125rem, 600).
- **Do** usar 8px de radio en controles, 14px en paneles, 16px con muesca de 4px en burbujas y píldoras solo para estados.
- **Do** expresar profundidad con tono (papel, blanco, tinta) y la única sombra de panel; anillos de color de 3px solo para selección, foco o espera.
- **Do** respetar prefers-reduced-motion: todas las animaciones y transiciones se apagan.

### Don't:
- **Don't** usar el turquesa #2AD2C9 como color de texto sobre papel o blanco.
- **Don't** rellenar superficies grandes con el degradado del logo; vive como línea (filo de cabecera, riel, indicador "pensando").
- **Don't** anidar una tarjeta dentro de la respuesta: las secciones internas se separan con un filo de color y un lavado.
- **Don't** usar IBM Plex Mono para texto que lee el cliente.
- **Don't** escribir etiquetas en mayúsculas con tracking abierto ni poner rótulos sobre los títulos.
- **Don't** mostrar el JSON abierto por defecto; queda plegado dentro de su consulta.
