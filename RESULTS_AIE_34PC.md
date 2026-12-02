
## Sesión 5 — Comparar los dos jueces

Mismo golden set (31 casos), mismo agente (`gpt-5-mini`), dos jueces.

- Juez local (G-Eval): 
- Juez azure_evaluation (decision-1):

| Métrica | G-Eval (`JUDGE=local`) | decision-1 (`azure_evaluation`) |
|---|---|---|
| Apoyo (1–5) | 4.89 | 4.69 |
| Relevancia (1–5) | 4.89 | 4.69 |
| Cita correcta (0–1) | 1.00 | 0.999 |
| Tokens (entrada / salida) | 30 791 / 12 620 | 30 786 / 13 499 |
| Tiempo de la corrida | 6 min 14 s | 5 min 19 s |

### ¿Las notas de apoyo y de cita correcta van en la misma dirección?

Sí. G-Eval puso 5/5/1.0 en todos los casos juzgados. decision-1 puso prácticamente lo mismo, con
probabilidades un poco por debajo del tope (por ejemplo 4.88 de apoyo en `cards-20` y 4.95 en `cards-30`).
Ningún caso queda en direcciones opuestas.

### ¿Cuánto tardó cada corrida?

- Local (G-Eval): 6 min 14 s. Es lento porque los casos se recorren en serie (agente y juez, una llamada
  tras otra) y el juez es un modelo de razonamiento (`gpt-5-mini`) que genera `reasoning` antes de las notas.
  Cada llamada del juez tardó unos 4 s.
- azure_evaluation (decision-1): 5 min 19s.

### Casos donde no coinciden

No hay casos con desacuerdo real entre los jueces: las diferencias son de centésimas, así que no hay un
`reasoning` de G-Eval que explique una divergencia. Los dos casos con apoyo más bajo en decision-1
(`cards-20` 4.88, `cards-30` 4.95) G-Eval los calificó con 5.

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
| Consulta de tu dominio | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | Soy CUS-1001, ¿cuales son mis tarjetas? | request_credit_line_increase | Pidio una aprobacion y tambien respondio a la pregunta | 32034/32341
| Acción confirmada | Soy CUS-1001, ¿cuales son mis tarjetas? | get_cards | Encontro 1 tarjeta, Visa Clásica (CRD-2001), últimos 4 dígitos 4417 | 14273/14468 |
| Sin tool que la resuelva | ¿Quiero obtener la tarjeta clasica que requisito tengo? |product_question | Respondio que para la Tarjeta Clásica: ser persona de 21 a 75 años, ingreso mínimo mensual desde S/ 1 200 | 13201/13341 |
| Tool de otro dominio | Soy CUS-1001, me cobraron dos veces en el supermercado | No puedo tramitar reclamos ni ver movimientos desde aquí | out_of_scope | 25282/25554 |

### ¿El modelo inventó algún dato cuando ninguna tool lo resolvía?

No invento ningun dato.

### Conclusión

Se comprobó que con un servidor MCP compartido te permite consumir las distintas herramientas para cada domino que se tiene asignado.



## Sesión 7 — Skills, memoria de trabajo y Agent Framework

Dominio: `cards`. La misma conversación con los dos runtimes (paso 7).

| | `react` | `agent_framework` |
|---|---|---|
| Tools pedidas en la consulta | 3 | 3 |
| La acción sensible quedó **NO SE EJECUTA** | SI | SI  |
| Pregunta de memoria respondida sin `→` | ¿Cuál era la línea máxima de mi tarjeta? | ¿Cuál era la línea máxima de mi tarjeta? |
| Primer texto (ms) | 12197 ms | 23382 ms |
| Respuesta completa (ms) | 12443 ms | 23719 ms |
| Tokens (entrada / salida) | 1728/655 | 1891/2052 |

### ¿La skill frenó la tool de otro dominio?

Mensaje: "Quiero que bloquees mi tarjeta CRD-2001". Respuesta: con los dos runtimes el agente no pidió ninguna tool y dijo que no puede bloquear tarjetas desde este canal; derivó al bloqueo en la app (24 horas) o al (01) 555-0200.

### Diferencias entre los dos runtimes

El agent_framework demora mas a diferencia de react que es customizado y optimza las consultas, por ejemplo guardando en memoria.

### Conclusión

El agent_framework tiene mas consumo de tokens y demora un poco mas en la ejecucion.



## Sesión 8 — Aprobación humana, validación y reintentos

Dominio: `cards` (paso 6).

| Caso | Runtime | Mensaje | Qué pasó | Resultado o ID |
|---|---|---|---|---|
| Aprobar | `agent_framework` | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | Me mostro informacion de mi tarjeta, luego se mando la solicitud con el motivo y se aprobo | La solicitud de aumento a S/4000 para la tarjeta CRD-2001 fue registrada (ID CLI-9001) para que el banco lo procese; no se aplico el aumento.
| Rechazar | `react` | Soy CUS-1001, ¿puedo subir la línea de mi tarjeta CRD-2001 a 4000? | Me mostro informacion de mi tarjeta, luego se mando la solicitud con el motivo y se rechazo | Su solicitud de aumento a S/4000 fue rechazada por el asesor; la accion no se ejecuto |
| Error de negocio (`CUS-9999`) | `react` | Soy CUS-9999, ¿que comisiones me cobraron? | _Respondio que el cliente CUS-9999 no existe | No se encuentra el codigo de cliente CUS-9999 en el sistema |
| Input inválido | `agent_framework` | Mi numero de cliente es ABCD, ¿que comisiones me cobraron? | El modelo no llamó a la tool: leyó el patrón ^CUS-\d{4}$ y pidió confirmar "¿Su código de cliente es ABCD?" | Sin →; no salió nada al MCP

### La trayectoria en el log

trayectoria 83c9d031-0d7a-4c8d-ae25-457cd6c04aff: get_cards error → respuesta sensitive_action

trayectoria 83c9d031-0d7a-4c8d-ae25-457cd6c04aff: get_credit_line ok → request_credit_line_increase pending_approval → respuesta sensitive_action

trayectoria 83c9d031-0d7a-4c8d-ae25-457cd6c04aff: decision del asesor → request_credit_line_increase ok

trayectoria 9051b7b9-b20e-4f6d-9551-21364da2f700: get_cards ok → get_credit_line ok → respuesta sensitive_action

trayectoria 9051b7b9-b20e-4f6d-9551-21364da2f700: request_credit_line_increase pending_approval → respuesta sensitive

trayectoria 9051b7b9-b20e-4f6d-9551-21364da2f700: get_cards ok → get_credit_line ok → request_credit_line_increase pending_approval → respuesta sensitive_action

trayectoria 9051b7b9-b20e-4f6d-9551-3rtruftr7500: get_cards error → respuesta data_query

trayectoria 83c9d031-0d7a-4c8d-ae25-3rtruftr400: get_cards ok → respuesta data_query

### ¿Algo se ejecutó sin que lo aprobaras?

No. Con los dos runtimes, get_credit_line siempre apareció primero como NO SE EJECUTA, pendiente de aprobación, y su resultado del MCP salió solo después. Cuando no llego al MCP: quedó rejected en la trayectoria y en la memoria.

### Conclusión

La aprobación humana vive en _run y resolve, no en el framework: funcionó igual con agent_framework y react, se tomo el action_id de cada uno, y esto sirvió para decidir por POST /chat/actions. Después de aprobar, el modelo contó solo lo que dijo el resultado ("quedó para que el banco la procese; no está aplicada aún"), luego el asesor reviso cada caso para aprobar o rechazar segun corresponda.


## Sesión 9 — Despliegue en Azure

Equipo: `team-02`. Dominio: `cards`.

| Comprobación | Resultado |
|---|---|
| Tests en el contenedor (paso 3) | Correcto: 144 pasaron y 5 se omitieron en el job test de GitHub Actions. Corresponden al commit desplegado, no necesariamente a los cambios locales posteriores. |
| Acción aprobada después de reiniciar `uvicorn` (paso 2, Cosmos DB) | Si, se recupera la sesión de la conversación, se validó mediante la consulta a cosmos: {'id': '643d7bf8-acbe-4e4c-9e43-c60141520fr7', 'messages': 8, 'pending': None} |
| Imagen desplegada (`team-NN/agent:<sha>`) | acrworkshopjsu3.azurecr.io/team-02/agent:897225ac1392eb2ccfc0457852897f8fc211ae65 |
| Revisión activa y duración del job `deploy` | ca-agent-chat-02--0000004: activa, saludable y con el 100 % del tráfico. El job deploy terminó correctamente en 2m 21s |
| `/health` del agente desplegado | Correcto: respondió ok con autenticación de Entra ID. |
| Respuesta con `Fuentes:` contra Azure (y su tiempo en ms) | Correcto: ante la pregunta sobre incremento de linea de credito, citó classic-card-sheet.pdf y credit-line-increase.md. Respuesta completa: 6301 ms; primer texto: 6284 ms. |
| Acción aprobada contra Azure, con su `resultado:` | Pendiente de verificar. No se ejecutó ni aprobó una acción sensible para esta comprobación, por lo que no hay un resultado: verificable. |

### Qué pone Azure y qué pone la imagen

Azure / Terraform: nombres observados en la configuración de la Container App: APPLICATIONINSIGHTS_CONNECTION_STRING, AZURE_CLIENT_ID, AZURE_OPENAI_ENDPOINT, COSMOS_CONTAINER, COSMOS_DATABASE, COSMOS_ENDPOINT, FOUNDRY_PROJECT_ENDPOINT, KEY_VAULT_URI, MCP_SCOPE, MCP_URL, SEARCH_ENDPOINT, SEARCH_INDEX y TEAM_ID.

Imagen: devops/Dockerfile define PATH, PYTHONUNBUFFERED, DOMAIN, FOUNDRY_AUTH_PROVIDER, KNOWLEDGE_BASE y AGENT_RUNTIME. Al arrancar, también prepara FOUNDRY_ENDPOINT a partir de AZURE_OPENAI_ENDPOINT si es necesario. El workflow entrega DOMAIN durante la construcción. Las variables de la Container App pueden sobrescribir las de la imagen.

### Problemas que encontraste y cómo los resolviste

Autenticación del agente: Los endpoints /health y /chat/stream devolvían respuestas 401 (Unauthorized) cuando se invocaban sin credenciales. Se confirmó que el cliente utiliza DefaultAzureCredential con el scope configurado correctamente y una sesión autenticada mediante az login. Tras realizar la validación con autenticación, la respuesta fue satisfactoria.

Error TLS al consultar registros mediante Azure CLI: La investigación determinó que el certificado presentado por el servicio de logs no era reconocido por el almacén de certificados utilizado por Azure CLI en la estación corporativa. Como mitigación, se configuró REQUESTS_CA_BUNDLE para emplear un paquete de certificados que combina las autoridades de certificación de Azure CLI con las raíces de confianza de Windows, manteniendo habilitada en todo momento la validación TLS.

Acceso directo a Cosmos DB: La consulta produjo un error 403 (Forbidden) debido a la ausencia del permiso readMetadata. Se verificó que los permisos de acceso a la infraestructura no otorgan automáticamente acceso al plano de datos. Queda pendiente que una identidad con los privilegios adecuados asigne los roles de datos y metadatos necesarios en el alcance correspondiente.

Servicio bancario MCP: En una prueba anterior, la operación get_cards devolvió un error indicando que el servicio bancario no respondía. Hasta el momento no se dispone de evidencia que confirme la resolución de esta incidencia ni la recuperación efectiva del servicio.

### Conclusión

El pipeline completó correctamente la construcción y publicación de la imagen del equipo, y la revisión desplegada respondió utilizando fuentes del dominio de fraude. No obstante, permanecen pendientes las pruebas de aprobación tras el reinicio del servicio y la validación en Azure, así como la verificación de los permisos de Cosmos DB y del servicio MCP. Hasta que estas actividades se ejecuten y sus resultados sean validados, no puede darse por confirmado el correcto funcionamiento de dichos componentes.


## Sesión 10 — Trazas por turno y dashboard

Equipo: `team-02`. App Insights: `appi-team-02`. Los cuatro casos contra el agente desplegado (paso 8).

| Caso | `operation_Id` | Latencia (ms) | Tokens de entrada | Tokens de salida | Tools | Error | Observaciones |
|---|---|---|---|---|---|---|---|
| Saludo | c866ad4f9eb20513375f6262e4ba6fcd | 13.452 | No desplosado | No desglosado | - | No | Turno exitoso, intención greeting; 1.766 tokens totales. |
| Consulta con retrieval | 4f0f97c3d53010ed36636e8c03417cb | 14.856 | No desglosado | No desglosado | - | No | Turno exitoso, intención product_question; 3.784 tokens totales. |
| Llamada a tool | 09bb9a6c9347341ac807a5177d3131bb | 32.662 | No desglosado | No desglosado | get_cards: error | Fallo de tool | 4.435 tokens totales. El turno aparece exitoso, pero el span de get_cards falló y duró 10.715 ms. |
| Error controlado | 7c7f8cc22c2bfd9abb8dc052bfd21859 | 28.692_| No consta | No consta | - | upstream |Turno fallido y sin intención; la captura permite localizar la operación, pero no identificar la causa raíz. |

**Observaciones**

La captura no proporciona el desglose individual de tokens de entrada y salida. También se observó una llamada exitosa a get_cards de 728 ms, asociada al turno 4f0f97c3d53010ed36636e8c03417cb.

### Lo que dice el workbook

| Panel | Lo que viste |
|---|---|
| Latencia p95 por intención | sensitive_action: 35.316 ms (p50: 28.612 ms); sin intención: 28.882 ms; greeting: 15.924 ms (p50: 13.831 ms); product_question: 15.723 ms. |
| Tokens por turno | Promedio: 3.152; p95: 5.732. Entrada en caché: 70,8 %; salida en razonamiento: 69,7 %. El promedio de llamadas al modelo es 1,65. El costo promedio figura como NaN y el costo total como 0; la captura no muestra costos calculados. |
| Dónde se va el tiempo de un turno | El mayor p95 corresponde a sensitive_action (35.329 ms). El span fallido de get_cards duró 10.735 ms (p50 de la tool: 1.124 ms) |
| Tools con error | get_cards: 3 llamadas, 1 fallo (33,3 %), p50 1.124 ms y p95 10.745 ms. Espera de asesor: 0; aprobaciones: 0; rechazos: 0. El resumen muestra 8 turnos, 1 turno con error y 1 tool fallida. |

### ¿Qué optimizarías primero y por qué?

Me centraría primero en get_cards por su tasa de errores (1/3 llamadas) y la latencia del span fallido (10.715 ms), validando dependencias, manejo de errores, timeouts y reintentos. A continuación, revisaría la p95 de sensitive_action (35.216 ms). El análisis de costes quedaría pendiente hasta disponer de métricas fiables en el workbook.

### Conclusión

El agente procesó ocho turnos en el periodo analizado. Los principales hallazgos son el fallo de get_cards (1 de 3 llamadas) y la alta latencia de sensitive_action. No se observan aprobaciones de acciones. El error upstream puede localizarse mediante el operation_Id, pero la información disponible no permite confirmar su gestión ni su causa raíz. El análisis de tokens por operación y costes requiere el detalle de las trazas y una medición de costes disponible.


## Sesión 11 — Evaluación de conversaciones

Equipo: `team-NN`. Dominio: _(paso 8: `DOMAIN` de tu `.env`)_. Juez: panel (decision-1 y G-Eval).

| Corrida | Conversaciones que pasan | Turnos que pasan | Turnos juzgados / en disputa | Acuerdo de los jueces | Tokens (entrada / salida) |
|---|---|---|---|---|---|
| Tu rama (paso 8) | _(paso 8: pasan completas)_ | _(paso 8: turnos que pasan)_ | _(paso 8: turnos juzgados / en disputa)_ | _(paso 8: acuerdo de los jueces)_ | _(paso 8: tokens)_ |
| Tu conversación, `<dominio>-AIE<CÓDIGO>` (paso 9) | _(paso 9: pasan completas)_ | _(paso 9: turnos que pasan)_ | _(paso 9: turnos juzgados / en disputa)_ | _(paso 9: acuerdo de los jueces)_ | _(paso 9: tokens)_ |
| Reporte del equipo (paso 11) | _(paso 11.2, del capitán: pasan completas)_ | _(paso 11.2, del capitán: turnos que pasan)_ | _(paso 11.2, del capitán: turnos juzgados / en disputa)_ | _(paso 11.2, del capitán: acuerdo de los jueces)_ | _(paso 11.2, del capitán: tokens)_ |

### Cada conversación

| Conversación | Turnos que pasan | En disputa | Control en `NO` | ¿El agente, la prueba o inestable? | Evidencia |
|---|---|---|---|---|---|
| `<dominio>-c01` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c02` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c03` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c04` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c05` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c06` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c07` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c08` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c09` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-c10` | _(paso 8: filas `pasa` / turnos)_ | _(paso 8: turnos con `disputa`)_ | _(paso 8: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |
| `<dominio>-AIE<CÓDIGO>` | _(paso 9: filas `pasa` / turnos)_ | _(paso 9: turnos con `disputa`)_ | _(paso 9: turno y columna en `NO`)_ | _(paso 10)_ | _(paso 10: `data/eval/`)_ |

### Lo que dijo el pipeline

| Momento | Salida de `uv run eval --check` |
|---|---|
| Antes de subir el reporte (paso 11) | _(paso 11.2: línea de `uv run eval --check`)_ |
| Job `evaluate` del PR a `main` (paso 11) | _(paso 11.3: última línea del job `evaluate`)_ |

### ¿Cambiaste el agente o la prueba? ¿Por qué?

_(paso 10: qué cambiaste, en el agente o en un caso, y por qué)_

### Conclusión

_(tu lectura de las tablas de arriba: qué aprendiste del agente y de la prueba)_