import { agentFetch, proxyFailure, upstreamError } from "@/lib/agent-server";

/** Reenvía el turno al agente y devuelve sus Server-Sent Events tal como llegan. */
export async function POST(request: Request) {
  try {
    const response = await agentFetch("/chat/stream", {
      method: "POST",
      body: await request.text(),
      signal: request.signal, // si el navegador corta, se corta también el pedido al agente
    });
    if (!response.ok || !response.body) return upstreamError(response);
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    return proxyFailure(error);
  }
}
