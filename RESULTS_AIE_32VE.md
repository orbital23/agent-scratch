# Resultados AIE-32VE

## Sesión 5 — Comparar los dos jueces

Mismo golden set (31 casos), mismo agente (`gpt-5-mini`), dos jueces.

- Juez local (G-Eval): 
- Juez azure_evaluation (decision-1):

| Métrica | G-Eval (`JUDGE=local`) | decision-1 (`azure_evaluation`) |
|---|---|---|
| Apoyo (1–5) | 5.00 | 5.00 |
| Relevancia (1–5) | 5.00 | 4.9 |
| Cita correcta (0–1) | 1.00 | 1.00 |
| Tokens (entrada / salida) | 29 781 / 12 573 | 30 655 / 13 290 |
| Tiempo de la corrida | 6 min 36 s | 5 min 40 s |

### ¿Las notas de apoyo y de cita correcta van en la misma dirección?

Sí. G-Eval puso 5/5/1.0 en todos los casos juzgados. decision-1 puso prácticamente lo mismo, con
probabilidades un poco por debajo del tope. Ningún caso queda en direcciones opuestas.

### ¿Cuánto tardó cada corrida?

- Local (G-Eval): 6 min 36 s. 
- azure_evaluation (decision-1): 5 min 40 s.

### Casos donde no coinciden

No hay casos con desacuerdo real entre los jueces: las diferencias son de centésimas, así que no hay un `reasoning` de G-Eval que explique una divergencia.

### Diferencias de la corrida local que no vienen del juez

El agente respondió distinto entre corridas (el modelo no es determinista):

- `cards-11`: la intención salió como `sensitive_action` en vez de `product_question`, así que bajó
  `intent_accuracy` a 0.97.
- `cards-25` (ruido): el agente respondió con un comunicado interno y citó `internal-notice-anniversary.html`,
  una fuente prohibida (`forbidden_citations` = 1, `sources_ok` = 0.97).

### Conclusión

decision-1 no explica, pero es rápido y da probabilidades: sirve para frenar un despliegue (sesión 11).
G-Eval es más lento pero deja el `reasoning`, que sirve para entender por qué falló un caso.


## Sesión 6 — Tools del MCP en el chat

Dominio: `cards`. MCP: el mock (`http://127.0.0.1:8200/mcp`) y, si ya tienes `MCP_URL`, el compartido (`bank-mcp`).

### Tools de tu dominio

| MCP | Tools que lista `dev/mcp/mcp_tools.py` |
|---|---|
| Mock | get_cards, get_credit_line, request_credit_line_increase |
| Compartido | get_cards, get_credit_line, request_credit_line_increase |

### Conversación en `dev/chat.py` (paso 12)

| Prueba | Mensaje | Tool pedida (`→`) | Qué pasó | Primer texto / respuesta completa (ms) |
|---|---|---|---|---|
| Consulta de tu dominio | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | request_credit_line_increase | Pidio una aprobacion y tambien respondio a la pregunta | 32034/32341 |
| Acción confirmada | Soy CUS-1001, ¿cuales son mis tarjetas? | get_cards | Encontro 1 tarjeta, Visa Clásica (CRD-2001), últimos 4 dígitos 4417 | 14273/14468 |
| Sin tool que la resuelva | ¿Quiero obtener la tarjeta clasica que requisito tengo? | product_question | Respondio que para la Tarjeta Clásica: ser persona de 21 a 75 años,  ingreso mínimo mensual desde S/ 1 200 | 13201/13341 |
| Tool de otro dominio | Soy CUS-1001, me cobraron dos veces en el supermercado | No puedo tramitar reclamos ni ver movimientos desde aquí | out_of_scope | 25282/25554 |

### ¿El modelo inventó algún dato cuando ninguna tool lo resolvía?

No invento ningun dato, toda la informacion me lo trajo de los documentos.

### Conclusión

Se comprobó que con un servidor MCP compartido te permite consumir las distintas herramientas para cada domino que se tiene asignado.


## Sesión 7 — Skills, memoria de trabajo y Agent Framework

Dominio: `cards`. La misma conversación con los dos runtimes (paso 7).

| | `react` | `agent_framework` |
|---|---|---|
| Tools pedidas en la consulta | get_cards, get_credit_line | get_cards, get_credit_line |
| La acción sensible quedó **NO SE EJECUTA** | SI | SI |
| Pregunta de memoria respondida sin `→` | ¿Cuál era la línea máxima de mi tarjeta? | ¿Cuál era la línea máxima de mi tarjeta? |
| Primer texto (ms) | 20052 | 26324 |
| Respuesta completa (ms) | 20350 | 26588 |
| Tokens (entrada / salida) | 5284/1699 | 3433/2333 |

### ¿La skill frenó la tool de otro dominio?

Mensaje:¿Qué movimientos estaban duplicados?. Respuesta: Agente [out_of_scope]: Eso está fuera de mi alcance: no puedo ver ni investigar movimientos...

### Diferencias entre los dos runtimes

React es mucho mas rapido que Agent-framework, ya que react es un custom a diferencia de agent-framework.

### Conclusión

El agent_framework tiene menos consumo de tokens segun lo explorado en las pruebas realizadas

## Sesión 8 — Aprobación humana, validación y reintentos

Dominio: `cards` (paso 6).

| Caso | Runtime | Mensaje | Qué pasó | Resultado o ID |
|---|---|---|---|---|
| Aprobar | `agent_framework` | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | Me mostro la informacion de mi tarjeta, luego le mande la solicitud con el motivo y al final lo aprobé | La solicitud de aumento a S/4,000 para la tarjeta terminada en 2001 fue registrada (ID CLI-9001) para que el banco la procese; no se aplicó la nueva línea. |
| Rechazar | `react` | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | Me mostro la informacion de mi tarjeta, luego le mande la solicitud con el motivo y al final lo rechaze | Su solicitud de aumento a S/4000 fue rechazada por el asesor; la acción no se ejecutó. |
| Error de negocio (`CUS-9999`) | `react` | Soy CUS-9999, ¿qué comisiones me cobraron? | Respondio que el cliente CUS-9999 no existe | No encuentro el código de cliente CUS-9999 en nuestro sistema. |
| Input inválido | `agent_framework` | Mi número de cliente es ABCD, ¿qué comisiones me cobraron? | No se ejecuto la tool de solo ejecuto un data_query | El código de cliente que enviaste (ACBD) no es válido. |

### La trayectoria en el log

- trayectoria 4cbab062-612d-40df-bb14-578b4420ea07: get_cards error → respuesta sensitive_action |
- trayectoria 4cbab062-612d-40df-bb14-578b4420ea07: get_credit_line ok → request_credit_line_increase pending_approval → respuesta sensitive_action
- trayectoria 4cbab062-612d-40df-bb14-578b4420ea07: decisión del asesor → request_credit_line_increase ok
- trayectoria 8e4f6a79-1766-4c9b-b640-9af481a81152: get_cards ok → get_credit_line ok → respuesta sensitive_action
- trayectoria 8e4f6a79-1766-4c9b-b640-9af481a81152: request_credit_line_increase pending_approval → respuesta sensitive_action
- trayectoria 8e4f6a79-1766-4c9b-b640-9af481a81152: decisión del asesor → request_credit_line_increase rejected
- trayectoria 732862ae-d791-4bac-a07e-c4e56c4452a4: get_cards error → respuesta data_query
- trayectoria ac68dd32-00be-4e56-b7e1-5abfa8f17ce5: sin tools → respuesta data_query

### ¿Algo se ejecutó sin que lo aprobaras?

No, esperaba que el asesor aprobara la solicitud.

### Conclusión

Funciono correctamente con agent_framework y react, funciono de acuerdo a lo planteado en el laboratorio

## Sesión 9 — Despliegue en Azure

Equipo: `team-02`. Dominio: `cards`.

| Comprobación | Resultado |
|---|---|
| Tests en el contenedor (paso 3) | 144 passed in 22.89s |
| Acción aprobada después de reiniciar `uvicorn` (paso 2, Cosmos DB) | POST /chat/actions falló: not_found: no hay una acción pendiente call-54db700e en esta sesión / Error 404 (not_found): no hay una acción pendiente call-54db700e en esta sesión |
| Imagen desplegada (`team-02/agent:<sha>`) | team-02/agent:1bf5cd2d959c54a1d6d87b785a140d9c954bf1c7 |
| Revisión activa y duración del job `deploy` | revision: ca-agent-chat-02--0000002, duración: 2m 35s2.21 min |
| `/health` del agente desplegado | Agente: https://ca-agent-chat-02.icybush-2ea2dfc1.eastus2.azurecontainerapps.io |
| Respuesta con `Fuentes:` contra Azure (y su tiempo en ms) | Fuentes: [1] credit-line-increase.md · Aumento de línea de crédito > Requisitos.  [2] credit-line-increase.md · Aumento de línea de crédito > Cómo se solicita (primer texto en 33000 ms. respuesta completa en 34359 ms, 2930 tokens de entrada, 1696 de salida) |
| Acción aprobada contra Azure, con su `resultado:` | Asesor: ¿apruebas request_credit_line_increase(card_id=CRD-2001, requested_limit=4000)? [s/n]: s. Agente [sensitive_action]: La solicitud de aumento a S/4,000 para la tarjeta terminada en 2001 quedó registrada para que el banco la procese; no se aplicó todavía. |

### Qué pone Azure y qué pone la imagen

- Azure (ca-agent-chat-02): AZURE_OPENAI_ENDPOINT, FOUNDRY_PROJECT_ENDPOINT, AZURE_CLIENT_ID, TEAM_ID, MCP_SCOPE, KEY_VAULT_URI APPLICATIONINSIGHTS_CONNECTION_STRING, COSMOS_ENDPOINT, COSMOS_DATABASE, COSMOS_CONTAINER, SEARCH_ENDPOINT, SEARCH_INDEX, MCP_URL.
- La imagen (ENV del Dokerfile): DOMAIN, FOUNDRY_AUTH_PROVIDER=entra_id, KNOWLEDGE_BASE=azure_search, AGENT_RUNTIME=agent_framework, PATH y PYTHONUNBUFFERED.

### Problemas que encontraste y cómo los resolviste

No puede ejecutar 'git fetch upstream', me ayude con el capitan, luego subio sus cambios y con los que pude trabajar.
El problema recurrente en el que la api falla en los primeros intentos porque no recien se esta levantando la app.

### Conclusión

Se llego a desplegar en Azure Container Apps (ca-agent-chat-02--0000002) se llego a desplegar sin secretos en el repositorio ni API keys, se llego a realizar las pruebas respectivas al agente, preguntas y respuestas ademas con actuar del asesor.


## Sesión 10 — Trazas por turno y dashboard

Equipo: `team-02`. App Insights: `appi-team-02`. Los cuatro casos contra el agente desplegado (paso 8).

| Caso | `operation_Id` | Latencia (ms) | Tokens de entrada | Tokens de salida | Tools | Error | Observaciones |
|---|---|---|---|---|---|---|---|
| Saludo | cfbbc6d9954f8ba2fe1b5b96e402e2ac | 8804 | 1572 | 577 | - | - | Respondio el saludo |
| Consulta con retrieval | 300e05561aeb3943ef4088ba254ed1c2 | 6313 | 1491 | 683 | - | - | Respondio cuales son los tipos de tarjeta que ofrece |
| Llamada a tool | 73c702a9ca2b43ff53ced3296627db54 | 17314 | 4496 | 1313 | get_cards:ok get_credit_line:ok | - | Respondio la solicitud de aumento de linea de credito |
| Error controlado | 9c14c1b9cab7be23aae5e2de024c2deb | - | - | - | - | - | not found |

En **Observaciones**, una línea: lo que llamó la atención de la traza (qué se llevó el tiempo, la dependencia que falló, si el
error permite ubicar el turno). En **Tools**, `—` si el turno no llamó ninguna.

### Lo que dice el workbook

| Panel | Lo que viste |
|---|---|
| Latencia p95 por intención | `greeting`: `13775 ms` (`p50`: `13342 ms`); `data_query`: `15518 ms` (`p50`: `9876 ms`); `product_question`: `10521 ms` (`p50`: `3541 ms`); `sensitive_action`: `63662 ms` (`p50`: `19406 ms`) |
| Tokens por turno | El gráfico mostró más tokens de entrada que de salida y el mayor consumo cerca de la 11:15 p. m. |
| Dónde se va el tiempo de un turno | Foundry-chat : 83436 ms en 21 llamadas y 8981 de latencia, MCP : 80860 ms en 20 llamadas y 17294 de latencia, Cosmos DB : 16816 ms en 81 llamadas y 1226 de latencia, AI Search : 8911 ms en 11 llamadas y 1609 de latencia |
| Tools con error | get_cards(customer_id=CUS-1001) error: {"error": "El servicio del banco no responde; intenta de nuevo en unos minutos"} |

### ¿Qué optimizarías primero y por qué?

Por el tiempo que se toma, para mi lo primero seria la optimizacion de las llamadas a Foundry en las tools ya que se ve ahi se toma un poco mas de tiempo de lo normal

### Conclusión

Se realizo las cuatro pruebas en App Insights junto con los paneles del equipo. Noté que mientras el saludo y la pregunta de tipos de tarjetas se respondieron sin activar las tools, la consulta de aumento de la linea de credito sí requirió su uso.

## Sesión 11 — Evaluación de conversaciones

Equipo: `team-02`. Dominio: `cards`. Juez: `panel` (`decision-1` y `G-Eval`), con `AGENT_RUNTIME=agent_framework`, `KNOWLEDGE_BASE=azure_search` (`idx-team-02`), MCP compartido y sin `COSMOS_ENDPOINT`.

| Corrida | Conversaciones que pasan | Turnos que pasan | Turnos juzgados / en disputa | Acuerdo de los jueces | Tokens (entrada / salida) |
|---|---|---|---|---|---|
| Tu rama (paso 8, `407.66 s`) | `10 / 10 (100 %)` | `25 / 25 (100 %)` | `17 / 0` | `100 %` | `58439 / 21090` |
| Tu conversación, `cards-AIE33CQP` (paso 9, `69.21 s`) | `1 / 1 (100 %)` | `3 / 3 (100 %)` | `2 / 0` | `100 %` | `10166 / 3104` |
| Reporte del equipo (PR `#51`, `s11_AIE_34PC`) | `10 / 11 (91 %)` | `26 / 27 (96 %)` | `19 / 0` | `100 %` | `74483 / 29287` |

### Lo que falló y por qué

| Conversación | Turno | Control en `NO` | ¿El agente, la prueba o inestable? | Evidencia |
|---|---|---|---|---|
| Ninguna (tu rama) | — | — | — | `10/10` base y `cards-AIE33CQP` aprobaron sin disputas (`cards-conversations-20261130-234504.json` y `cards-conversations-20261130-234851.json`). |
| `cards-c02` (reporte PR `#51`) | `2` | `tools` (`tools_ok: False`) | Inestable / agente (no invocó `get_credit_line`) | `evals/reports/cards.json` en `origin/s11_AIE_34PC` (`regressions: []`). |

### Lo que dijo el pipeline

| Momento | Salida de `uv run eval --check` |
|---|---|
| Antes de subir el reporte (PR `#51`) | Huella `602131e...` coincide con `origin/s11_AIE_34PC`, juez `panel`, pasa el umbral (`91%`), `regressions: []` (aún pendiente regenerar tras merge a `equipo-02`). |
| Job `evaluate` del PR a `main` (paso 13) | *(Pendiente: el capitán aún no hace merge de PR `#51` a `equipo-02` ni abre el PR `equipo-02` → `main`)* |

### ¿Cambiaste el agente o la prueba? ¿Por qué?

No fue necesario modificar el agente ni las conversaciones base: con `AGENT_RUNTIME=agent_framework`, el índice `idx-team-02` (`29 chunks`), el MCP compartido (`3 tools` de `cards`) y la normalización de espacios en `_normalize` (`S/ ` y `%`), los `25` turnos base y los `3` turnos de `cards-AIE33CQP` pasaron todos los controles y obtuvieron `100 %` de acuerdo entre `decision-1` y `G-Eval`.

### Conclusión

Se implementó `EvaluateConversation`, `PanelJudge`, el módulo `report.py` con huella `sha256` y los comandos `--conversations` / `--check` en el CLI (`181 passed` en `uv run --no-sync pytest`). La evaluación end-to-end contra Azure alcanzó `100 %` de aprobación sin disputas entre jueces, dejando lista la rama `s11_AIE_33CQP` (sin alterar `deploy-agent.yaml`, `Dockerfile` ni `evals/reports/`, reservados para el capitán).