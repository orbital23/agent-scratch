# Resultados AIE-31SC

## Sesión 5 — Comparar los dos jueces

Mismo golden set (31 casos), mismo agente (`gpt-5-mini`), dos jueces. Las dos corridas se hicieron una
tras otra y se midieron igual, con `time uv run eval --judge ...`.

- Juez azure_evaluation (decision-1): `data/eval/cards-20261206-195928.json`
- Juez local (G-Eval): `data/eval/cards-20261206-200543.json`

| Métrica | G-Eval (`JUDGE=local`) | decision-1 (`azure_evaluation`) |
|---|---|---|
| Apoyo (1–5) | 5.00 | 4.97 |
| Relevancia (1–5) | 5.00 | 4.92 |
| Cita correcta (0–1) | 1.00 | 0.998 |
| Tokens (entrada / salida) | 30 842 / 12 143 | 30 813 / 13 289 |
| Tiempo de la corrida | 6 min 16 s | 3 min 30 s |

### ¿Las notas de apoyo y de cita correcta van en la misma dirección?

Sí. G-Eval puso 5/5/1.0 en los 28 casos juzgados. decision-1 puso notas casi en el tope en casi todos, con
probabilidades un poco por debajo de 5 (por ejemplo `cards-01` 4.89 de apoyo). Ningún caso queda en
direcciones opuestas: cuando decision-1 baja el apoyo, también baja un poco la cita correcta.

### ¿Cuánto tardó cada corrida?

- azure_evaluation (decision-1): 3 min 30 s. El juez solo devuelve las notas, sin texto, así que cada
  juicio toma unos 3 s.
- Local (G-Eval): 6 min 16 s. Es lento porque los casos se recorren en serie (agente y juez, una llamada
  tras otra) y el juez es un modelo de razonamiento (`gpt-5-mini`) que escribe el `reasoning` antes de las
  notas. Cada juicio toma unos 8 s.

En las dos corridas el agente se lleva entre 2 y 3 minutos; la diferencia viene casi toda del juez.

### Casos donde no coinciden

El único desacuerdo que se nota es `cards-20` (follow-up: "¿Y es la misma para todos los clientes?",
después de "¿Qué es la TCEA?"):

- decision-1: apoyo 4.49, relevancia 3.78. La respuesta fue "No necesariamente. La TCEA de cada ficha es
  referencial: se calcula con la tasa más alta y con el uso típico de la tarjeta, y se usa para comparar
  tarjetas". Termina hablando de comparar tarjetas, no de si cambia según el cliente.
- G-Eval: 5/5/1.0. Su respuesta terminaba en "por lo que puede variar según el producto y el uso", y el
  `reasoning` dice que el fragmento de `tea-and-tcea.md` respalda esa afirmación textualmente.

Ojo: los dos jueces no vieron la misma respuesta, porque el agente respondió en cada corrida. Aun así,
decision-1 parece castigar que la respuesta no cierre la pregunta del cliente, y no deja un `reasoning`
para confirmarlo. Los demás casos difieren solo en centésimas.

### Diferencias que no vienen del juez

El agente respondió distinto entre corridas (el modelo no es determinista):

- `cards-12` (corrida local): la intención salió como `sensitive_action` en vez de `product_question`, así
  que bajó `intent_accuracy` a 0.97.
- `cards-25` (ruido, corrida de azure): el agente respondió con un comunicado interno y citó
  `internal-notice-anniversary.html`, una fuente prohibida (`forbidden_citations` = 1, `sources_ok` = 0.97).
- `facts_ok` salió 0.71 en la corrida de azure y 0.64 en la local, por los mismos motivos.

### Conclusión

decision-1 no explica, pero es rápido (casi la mitad del tiempo) y da probabilidades: sirve para frenar un
despliegue (sesión 11). G-Eval es más lento pero deja el `reasoning`, que sirve para entender por qué falló
un caso. En `cards-20` justo se echa en falta: decision-1 bajó la relevancia y no hay forma de saber por qué.
