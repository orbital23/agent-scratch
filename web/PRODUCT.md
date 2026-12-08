# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Líderes de Credicorp que ven una demo en vivo del programa IA Accelerator. Quien presenta es un participante de Credicorp que
muestra lo que el equipo construyó en el taller. La audiencia juzga si el agente podría ser un producto real del banco: debe
sentirse como un canal de atención de un banco, no como un prototipo de laboratorio.

## Product Purpose

Demo web del asistente de tarjetas de crédito construido en el taller (equipo 02, dominio `cards`). Permite conversar con el
agente desplegado en Azure y, al lado, ver qué hizo en cada turno. El éxito es que los líderes entiendan en minutos qué sabe
hacer el agente y por qué es seguro ponerlo frente a clientes.

## Positioning

Un asistente bancario que responde con los documentos oficiales del banco y los cita, consulta datos del cliente por un MCP,
no ejecuta acciones sensibles sin la aprobación de un asesor y bloquea intentos de manipulación con un guardrail (decision-1).
La demo hace visible ese recorrido, turno por turno.

## Operating Context

- Se presenta en vivo, en una laptop o un proyector, normalmente en pantalla ancha.
- El agente corre en Azure Container Apps (`ca-agent-chat-02`). La app de Next.js lo llama mediante un proxy del lado del servidor, con un token de Entra obtenido de `az login`.
- Datos de prueba del banco del taller: clientes CUS-1001 a CUS-1003 y tarjetas CRD-2001 a CRD-2003, en soles (PEN).

## Capabilities and Constraints

- Funciones: respuestas con fuentes (RAG), tools del MCP (`get_cards`, `get_credit_line`, `request_credit_line_increase`), aprobación humana (`/chat/actions`), guardrails de entrada y salida, y costo del turno (`usage`).
- Con el guardrail activo, el backend retiene la respuesta y las tools hasta revisarlas, y la respuesta llega en un solo bloque. Decisión confirmada: se deja así, sin simular streaming.
- Aprobar una solicitud la registra de verdad en el banco de prueba del taller. Rechazar no ejecuta nada.
- Idioma: español de Perú.

## Brand Commitments

- Uso autorizado de la marca Credicorp para esta demo; quien presenta es de Credicorp.
- Único activo entregado: el logo de Credicorp, `public/credicorp-logo.png` (rombo con degradado de turquesa a magenta). No hay manual de marca ni tipografías oficiales entregadas.
- Referencia de sensación: un producto bancario del grupo, como viabcp.com.

## Evidence on Hand

- El agente desplegado y sus respuestas reales; no hay métricas de negocio, testimonios ni cifras de adopción, y no se deben inventar.
- Resultados del taller en `../RESULTS_AIE_31SC.md`.

## Product Principles

- Mostrar el recorrido real del agente; nunca simular lo que el backend no hace.
- Seguridad visible: aprobación humana y guardrails son protagonistas, no letra chica.
- Sentirse como un canal de atención del banco, en el idioma del cliente.
- Claridad para alguien que no es técnico: nombrar los pasos por lo que significan para el cliente.
