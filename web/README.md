# Demo web del agente de tarjetas

Frontend en Next.js 16 para mostrar el agente desplegado en Azure (`ca-agent-chat-02`, dominio `cards`).

A la izquierda, la conversación. A la derecha, el recorrido de cada turno mientras ocurre:

| Funcionalidad del agente | Dónde se ve |
|---|---|
| Respuestas por streaming (`/chat/stream`, SSE) | el texto aparece mientras el modelo escribe |
| RAG con fuentes (S4) | las fuentes debajo de la respuesta y en "Fuentes consultadas" |
| Tools del MCP (S6) | "Consultas al banco": la llamada, sus argumentos y la respuesta del banco |
| Aprobación humana (S8) | la tarjeta con **Aprobar solicitud** y **Rechazar** (`/chat/actions`) |
| Guardrails con decision-1 (S12) | "Revisión del mensaje" y "Revisión de la respuesta"; el turno bloqueado se marca en rojo |
| Costo del turno | modelo, llamadas, tokens y latencia (`usage`) |

## Levantarlo

```bash
az login                      # el token para el agente sale de aquí
cp .env.example .env.local    # AGENT_URL y AGENT_SCOPE del equipo 02
npm install
npm run dev                   # http://localhost:3000
```

Para el agente local (`uv run uvicorn ...` en el puerto 8000), deja `AGENT_URL=http://127.0.0.1:8000` y borra `AGENT_SCOPE`.

## Cómo llega al agente

El navegador no llama al agente: llama a `/api/*` de esta app, que reenvía el pedido con un token de Entra. El token se obtiene
en el servidor y nunca llega al navegador, y el backend no necesita CORS.

| Ruta de la app | Reenvía a |
|---|---|
| `GET /api/health` | `GET /health` |
| `POST /api/chat/stream` | `POST /chat/stream` (los eventos SSE pasan tal cual) |
| `POST /api/chat/actions` | `POST /chat/actions` |

El token se pide con `AzureCliCredential` (tu `az login`) y, si no hay sesión, con `DefaultAzureCredential` (identidad
administrada si la app se despliega en Azure). Se reutiliza hasta 5 minutos antes de vencer.

## Notas para la demo

- La primera llamada después de un rato sin uso puede tardar o devolver "El servicio del banco no responde": es el arranque en
  frío del MCP. Repite el mensaje.
- Para una solicitud de aumento, el agente suele consultar primero la línea y pedir confirmación. La tarjeta de aprobación
  aparece cuando el cliente confirma, o cuando el agente llama a `request_credit_line_increase`.
- **Aprobar solicitud** registra de verdad la solicitud en el banco de prueba del workshop. **Rechazar** no ejecuta nada.
