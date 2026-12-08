import { connection } from "next/server";

import { agentFetch, agentHost, proxyFailure, upstreamError } from "@/lib/agent-server";

export async function GET() {
  await connection(); // siempre en el momento del pedido: no se prerenderiza
  try {
    const response = await agentFetch("/health", { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return upstreamError(response);
    return Response.json({ ...(await response.json()), host: agentHost });
  } catch (error) {
    return proxyFailure(error);
  }
}
