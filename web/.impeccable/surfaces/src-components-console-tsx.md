---
version: 1
slug: "src-components-console-tsx"
primary_target: "src/components/Console.tsx"
related_targets: ["src/components/TurnView.tsx","src/components/Inspector.tsx"]
---

# Consola del asistente de tarjetas (demo IA Accelerator)

Scope: la única pantalla de la app (`/`): conversación con el agente y recorrido de cada turno. Visitor mode: Operate.
Audiencia: líderes de Credicorp en una demo en vivo, proyectada. Tarea: ver al agente responder, consultar datos, pedir aprobación y bloquear un ataque, y entender cada paso.
Constraints: identidad Credicorp pinned por el usuario (logo `public/credicorp-logo.png`, colores y tipografía de grupocredicorp.com); sensación de producto bancario como viabcp.com. Sin streaming simulado: con guardrail la respuesta llega en un bloque, y se deja así.

## Direction contract

THESIS: Un canal de atención de Credicorp, no un chat con panel de debug. El recorrido del turno es un camino dibujado con el degradado del logo, de turquesa a magenta. Rechaza el arreglo por defecto: chat gris más una barra lateral de JSON.

OWN-WORLD: Fondo #FAF7F3, paneles blancos, banda de cabecera en tinta #1A1D21 con el logo. Turquesa #2AD2C9 para rellenos, turquesa profundo #0B7C76 para texto, magenta #E93CAC para lo que espera tu acción, violeta #AA6DB5 como punto medio y rojo #C2362F para lo bloqueado. Inter Tight en 400/500/600, con números tabulares. Rombos (cuadrado redondeado a 45°) como nodos, en eco del logo; radios de 14px en paneles, 8px en controles y píldoras para estados.

STORY: Los líderes ven un chat del banco que responde con fuentes, consulta datos, pide aprobación y bloquea ataques; el riel de la derecha demuestra cada paso y su costo.

FIRST VIEWPORT: Cabecera de tinta de 64px: logo + "Credicorp", título "Asistente de tarjetas", píldora de estado y "Nueva conversación". A la izquierda, alrededor del 62%: la conversación sobre #FAF7F3. En vacío muestra el titular y los ejemplos agrupados por capacidad, con el compositor blanco fijo abajo y el botón Enviar en tinta. A la derecha, alrededor del 38%: panel blanco "Recorrido del turno" con cinco nodos rombo unidos por un riel.

FORM: Dirección fijada por el brief (identidad Credicorp, sensación viabcp.com). Movimiento firma: el riel se llena con el degradado del logo a medida que avanzan los pasos; el nodo que espera aprobación se marca en magenta y el bloqueado en rojo. seed:e9e3ca3fc3737bfe (la dirección fijada por el usuario gana a la asignación; MODE RULES de operate revisadas)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
